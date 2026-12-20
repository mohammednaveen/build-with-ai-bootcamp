import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { rankOpinions } from './server/ml/sentenceAnalyzer.ts';
import { computeConsensus, getXGBClassifier } from './server/ml/xgbClassifier.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const app = express();
app.use(express.json({ limit: '100kb' }));

// Warm up the XGBoost classifier once at server boot
const xgbModel = getXGBClassifier();

interface ImdbPosterResult {
  imdbId?: string;
  imdbUrl?: string;
  posterUrl?: string;
  title?: string;
  year?: string;
  cast?: string;
}

interface WikiReceptionResult {
  wikiTitle?: string;
  wikiUrl?: string;
  intro?: string;
  receptionText?: string;
}

const posterCache = new Map<string, ImdbPosterResult>();

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY || process.env.MY_GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function normalizeImdbPosterUrl(rawUrl: string): string | undefined {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'm.media-amazon.com') {
      return undefined;
    }
    return parsed.toString().replace(/\._V1_.*\.jpg$/i, '._V1_UX600_.jpg');
  } catch {
    return undefined;
  }
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 5000): Promise<T | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'CinemoodApp/1.0',
      },
    });
    clearTimeout(timeout);
    if (!resp.ok) return null;
    return (await resp.json()) as T;
  } catch {
    return null;
  }
}

async function fetchImdbPoster(title: string, year?: string): Promise<ImdbPosterResult> {
  const cleanTitle = title.trim();
  const cacheKey = `${cleanTitle.toLowerCase()}::${(year ?? '').trim()}`;
  const cached = posterCache.get(cacheKey);
  if (cached) return cached;

  const slug = cleanTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!slug) return {};

  const firstChar = slug[0];
  if (!/^[a-z0-9]$/.test(firstChar)) return {};

  const endpoint = `https://v3.sg.media-imdb.com/suggestion/${firstChar}/${encodeURIComponent(slug)}.json`;
  const data = await fetchJsonWithTimeout<{
    d?: Array<{
      id?: string;
      l?: string;
      qid?: string;
      y?: number;
      s?: string;
      i?: { imageUrl?: string };
    }>;
  }>(endpoint);

  if (!data) return {};

  const items = Array.isArray(data.d) ? data.d : [];
  const targetYear = year && /^\d{4}$/.test(year) ? Number(year) : null;
  const moviesOnly = items.filter((item) => item.qid === 'movie' || item.qid === 'tvMovie');

  const exactTitleAndYear = targetYear
    ? moviesOnly.find(
        (item) =>
          item.y === targetYear && item.l?.toLowerCase() === cleanTitle.toLowerCase()
      )
    : undefined;

  const yearMatch = targetYear ? moviesOnly.find((item) => item.y === targetYear) : undefined;
  const exactTitle = moviesOnly.find(
    (item) => item.l?.toLowerCase() === cleanTitle.toLowerCase()
  );

  const best = exactTitleAndYear || yearMatch || exactTitle || moviesOnly[0];
  if (!best || !best.id) return {};

  const imdbId = /^tt\d+$/.test(best.id) ? best.id : undefined;
  const rawPoster = best.i?.imageUrl;
  const posterUrl = typeof rawPoster === 'string' ? normalizeImdbPosterUrl(rawPoster) : undefined;

  const result: ImdbPosterResult = {
    imdbId,
    imdbUrl: imdbId ? `https://www.imdb.com/title/${imdbId}/` : undefined,
    posterUrl,
    title: typeof best.l === 'string' ? best.l : undefined,
    year: typeof best.y === 'number' ? String(best.y) : undefined,
    cast: typeof best.s === 'string' ? best.s : undefined,
  };

  posterCache.set(cacheKey, result);
  if (posterCache.size > 200) {
    const firstKey = posterCache.keys().next().value;
    if (firstKey) posterCache.delete(firstKey);
  }
  return result;
}

async function fetchWikiReception(title: string, year?: string): Promise<WikiReceptionResult> {
  const searchQuery = year ? `${title} ${year} film` : `${title} film`;
  const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    searchQuery
  )}&format=json&srlimit=4`;

  const searchData = await fetchJsonWithTimeout<{
    query?: { search?: Array<{ title?: string; snippet?: string }> };
  }>(searchUrl);

  const candidates = searchData?.query?.search ?? [];
  if (candidates.length === 0) return {};

  // Prefer articles with "(film)" or exact title match
  const normalizedTarget = title.trim().toLowerCase();
  const bestCandidate =
    candidates.find((c) => {
      const ct = (c.title ?? '').toLowerCase();
      return ct.includes(normalizedTarget) && ct.includes('film');
    }) ||
    candidates.find((c) => (c.title ?? '').toLowerCase() === normalizedTarget) ||
    candidates[0];

  const wikiTitle = bestCandidate?.title;
  if (!wikiTitle) return {};

  const extractUrl = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&titles=${encodeURIComponent(
    wikiTitle
  )}&format=json`;

  const extractData = await fetchJsonWithTimeout<{
    query?: { pages?: Record<string, { extract?: string }> };
  }>(extractUrl);

  const pages = Object.values(extractData?.query?.pages ?? {});
  const fullText = pages[0]?.extract ?? '';
  if (!fullText) return {};

  const intro = fullText.slice(0, 1200).trim();

  // Extract Reception / Critical response / Audience response section if available
  const criticalIdx = fullText.search(/===\s*(Critical response|Critical reception|Audience response)\s*===/i);
  const receptionIdx = fullText.search(/==\s*Reception\s*==/i);
  let receptionText = '';
  if (criticalIdx >= 0) {
    receptionText = fullText.slice(criticalIdx, criticalIdx + 3500).trim();
  } else if (receptionIdx >= 0) {
    receptionText = fullText.slice(receptionIdx, receptionIdx + 3500).trim();
  }

  return {
    wikiTitle,
    wikiUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(wikiTitle.replace(/\s+/g, '_'))}`,
    intro,
    receptionText,
  };
}

function extractJsonObject(text: string): Record<string, unknown> | null {
  const trimmed = text.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    return null;
  }
  try {
    const parsed = JSON.parse(candidate.slice(start, end + 1));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function clampPercent(val: unknown, fallback: number): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function normalizeStringArray(val: unknown, maxItems = 6): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean)
    .slice(0, maxItems);
}

function formatMonthYear(): string {
  const now = new Date();
  const month = now.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  return `UPDATED ${month} ${now.getFullYear()}`;
}

app.get('/api/poster', async (req: Request, res: Response) => {
  const rawTitle = typeof req.query.title === 'string' ? req.query.title.trim() : '';
  const rawYear = typeof req.query.year === 'string' ? req.query.year.trim() : undefined;

  if (!rawTitle || rawTitle.length > 120) {
    res.status(400).json({ error: 'Invalid title parameter.' });
    return;
  }

  const safeYear = rawYear && /^\d{4}$/.test(rawYear) ? rawYear : undefined;
  const result = await fetchImdbPoster(rawTitle, safeYear);
  res.json(result);
});

app.post('/api/analyze', async (req: Request, res: Response) => {
  const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';

  if (!rawQuery || rawQuery.length > 120) {
    res.status(400).json({
      status: 'error',
      reason: 'bad_request',
      message: 'Please enter a valid movie title (up to 120 characters).',
    });
    return;
  }

  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      status: 'error',
      reason: 'api_error',
      message:
        'Live web movie analysis requires a configured Gemini API key (GEMINI_API_KEY or MY_GEMINI_API_KEY) in Settings > Secrets.',
    });
    return;
  }

  // Extract optional year hint e.g. "Dune 2021" or "Dune (2021)"
  const yearMatch = rawQuery.match(/\b(19\d{2}|20\d{2})\b/);
  const yearHint = yearMatch ? yearMatch[1] : undefined;
  const titleQuery = rawQuery.replace(/\(?(19\d{2}|20\d{2})\)?/g, '').trim() || rawQuery;

  // Fetch live IMDb metadata/poster and Wikipedia reception in parallel
  const [imdbInfo, wikiInfo] = await Promise.all([
    fetchImdbPoster(titleQuery, yearHint),
    fetchWikiReception(titleQuery, yearHint),
  ]);

  const contextLines: string[] = [];
  if (imdbInfo.title) {
    contextLines.push(
      `IMDb Match: "${imdbInfo.title}" (${imdbInfo.year ?? 'unknown year'})${
        imdbInfo.imdbId ? `, ID ${imdbInfo.imdbId}` : ''
      }${imdbInfo.cast ? `, Cast: ${imdbInfo.cast}` : ''}`
    );
  }
  if (wikiInfo.intro) {
    contextLines.push(`Wikipedia Overview:\n${wikiInfo.intro}`);
  }
  if (wikiInfo.receptionText) {
    contextLines.push(`Wikipedia Reception:\n${wikiInfo.receptionText}`);
  }

  const systemInstruction = `You are a movie review data analyst for Cinemood.
Using the verified IMDb and Wikipedia reception context below (and your factual knowledge of the film's real public reception only if the Wikipedia reception section is brief), extract structured audience sentiment data so downstream ML models can score and classify it.

Rules:
- If the query does not match a real movie, set status to "not_found".
- If the movie exists but has fewer than 25 documented public reviews/ratings, set status to "insufficient".
- Otherwise set status to "complete" with:
  - title, year, director, runtime (e.g. "180 min"), genre (e.g. "Biography · Drama"), studio
  - summary: ONE crisp editorial sentence capturing how viewers/audiences felt and any notable caveat.
  - pos, neu, neg: integer percentages summing to 100 matching the documented Rotten Tomatoes / Metacritic / CinemaScore / PostTrak / IMDb reception signals.
  - sampleCountNumber: integer count of documented reviews/ratings cited (or conservative documented sample size, >= 25 for complete).
  - sources: 2-3 source names represented in the data (e.g. ["Rotten Tomatoes", "Metacritic", "IMDb User"]).
  - loved: 2-3 concise positive sentences describing what viewers/critics praised.
  - disliked: 2-3 concise negative sentences describing what viewers/critics criticized (or balanced caveats if acclaimed).
- Note: The final Good/Average/Bad verdict is classified downstream by our XGBoost GBDT model and sentence scoring by our lexicon analyzer.
- Return ONLY valid JSON (no markdown commentary).`;

  const prompt = `Requested movie: "${rawQuery}"

${contextLines.length > 0 ? contextLines.join('\n\n') : 'No Wikipedia/IMDb extract was returned; verify whether this is a real released film.'}`;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-3.5-flash-lite',
      input: prompt,
      system_instruction: systemInstruction,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            status: { type: 'string', enum: ['complete', 'insufficient', 'not_found'] },
            title: { type: 'string' },
            year: { type: 'string' },
            director: { type: 'string' },
            runtime: { type: 'string' },
            genre: { type: 'string' },
            studio: { type: 'string' },
            summary: { type: 'string' },
            pos: { type: 'integer' },
            neu: { type: 'integer' },
            neg: { type: 'integer' },
            sampleCountNumber: { type: 'integer' },
            sources: { type: 'array', items: { type: 'string' } },
            loved: { type: 'array', items: { type: 'string' } },
            disliked: { type: 'array', items: { type: 'string' } },
          },
          required: ['status'],
        },
      },
      store: false,
    });

    const outputText = interaction.output_text ?? '';
    const parsed = extractJsonObject(outputText);

    if (!parsed) {
      res.status(502).json({
        status: 'error',
        reason: 'api_error',
        message: 'Could not parse the movie review analysis. Please try searching again.',
      });
      return;
    }

    const statusVal = typeof parsed.status === 'string' ? parsed.status : '';
    if (statusVal === 'not_found') {
      res.json({ status: 'not_found', query: rawQuery });
      return;
    }

    const title =
      (typeof parsed.title === 'string' && parsed.title.trim()) ||
      imdbInfo.title ||
      rawQuery;
    const year =
      (typeof parsed.year === 'string' && parsed.year.trim()) ||
      imdbInfo.year ||
      'Unknown';
    const director =
      typeof parsed.director === 'string' && parsed.director.trim()
        ? parsed.director.trim()
        : 'Unknown Director';
    const runtime =
      typeof parsed.runtime === 'string' && parsed.runtime.trim()
        ? parsed.runtime.trim()
        : 'Feature';
    const genre =
      typeof parsed.genre === 'string' && parsed.genre.trim() ? parsed.genre.trim() : 'Film';
    const studio =
      typeof parsed.studio === 'string' && parsed.studio.trim() ? parsed.studio.trim() : undefined;
    const rawCount =
      typeof parsed.sampleCountNumber === 'number'
        ? Math.max(0, Math.round(parsed.sampleCountNumber))
        : Number.parseInt(String(parsed.sampleCountNumber ?? '0'), 10) || 0;
    const sources = normalizeStringArray(parsed.sources, 4);

    // If IMDb match was missing initially or title differed, refine poster lookup
    const finalImdb =
      imdbInfo.posterUrl && imdbInfo.title?.toLowerCase() === title.toLowerCase()
        ? imdbInfo
        : await fetchImdbPoster(title, /^\d{4}$/.test(year) ? year : undefined);

    const groundedLinks: Array<{ url: string; title?: string }> = [];
    if (finalImdb.imdbUrl) {
      groundedLinks.push({ url: finalImdb.imdbUrl, title: `IMDb · ${title}` });
    }
    if (wikiInfo.wikiUrl) {
      groundedLinks.push({ url: wikiInfo.wikiUrl, title: `Wikipedia · ${wikiInfo.wikiTitle || title}` });
    }

    const id = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64);

    if (statusVal === 'insufficient' || rawCount < 25) {
      res.json({
        status: 'insufficient',
        movie: {
          id: id || 'unknown-film',
          title,
          year,
          director,
          runtime,
          genre,
          studio,
          poster: finalImdb.posterUrl,
          imdbId: finalImdb.imdbId,
          imdbUrl: finalImdb.imdbUrl,
          status: 'insufficient',
          sampleCount: rawCount.toLocaleString('en-US'),
          sampleCountNumber: rawCount,
          updatedLabel: formatMonthYear(),
          sources: sources.length > 0 ? sources : ['Public review index'],
          groundedLinks,
          origin: 'live',
        },
      });
      return;
    }

    let pos = clampPercent(parsed.pos, 50);
    let neu = clampPercent(parsed.neu, 25);
    let neg = clampPercent(parsed.neg, 100 - pos - neu);
    const total = pos + neu + neg;
    if (total !== 100 && total > 0) {
      pos = Math.round((pos / total) * 100);
      neu = Math.round((neu / total) * 100);
      neg = Math.max(0, 100 - pos - neu);
    }

    const rawLoved = normalizeStringArray(parsed.loved, 4);
    const rawDisliked = normalizeStringArray(parsed.disliked, 4);

    // 1) Score & rank viewer opinion sentences with lexicon + negation/intensifier analyzer
    const sentenceAnalysis = rankOpinions(rawLoved, rawDisliked);

    // 2) Classify final Good / Average / Bad verdict with the XGBoost-style GBDT model
    const posRatio = pos / 100;
    const negRatio = neg / 100;
    const totalStatements = Math.max(rawLoved.length + rawDisliked.length, 1);
    const praiseCriticismBalance = (rawLoved.length - rawDisliked.length) / totalStatements;

    const xgbResult = xgbModel.predict({
      posRatio,
      negRatio,
      netSentiment: Number((posRatio - negRatio).toFixed(4)),
      sentencePolarityMean: sentenceAnalysis.meanCompound,
      praiseCriticismBalance: Number(praiseCriticismBalance.toFixed(4)),
      ratingConsensus: computeConsensus(pos, neu, neg),
    });

    const summary =
      typeof parsed.summary === 'string' && parsed.summary.trim()
        ? parsed.summary.trim()
        : `Public audience response to ${title} leans ${xgbResult.verdict.toLowerCase()} across the sampled reviews.`;

    res.json({
      status: 'complete',
      movie: {
        id: id || 'analyzed-film',
        title,
        year,
        director,
        runtime,
        genre,
        studio,
        poster: finalImdb.posterUrl,
        imdbId: finalImdb.imdbId,
        imdbUrl: finalImdb.imdbUrl,
        status: 'complete',
        verdict: xgbResult.verdict,
        summary,
        pos,
        neu,
        neg,
        sampleCount: rawCount.toLocaleString('en-US'),
        sampleCountNumber: rawCount,
        updatedLabel: formatMonthYear(),
        sources:
          sources.length > 0 ? sources : ['Rotten Tomatoes', 'Metacritic', 'IMDb User'],
        groundedLinks,
        loved:
          sentenceAnalysis.loved.length > 0
            ? sentenceAnalysis.loved
            : rawLoved.length > 0
              ? rawLoved
              : ['Viewers responded positively to key performances and atmosphere.'],
        disliked:
          sentenceAnalysis.disliked.length > 0
            ? sentenceAnalysis.disliked
            : rawDisliked.length > 0
              ? rawDisliked
              : ['Some viewers expressed mixed feelings about pacing or tonal shifts.'],
        analysisMeta: {
          classifierModel: xgbResult.modelName,
          confidence: xgbResult.confidence,
          probabilities: xgbResult.probabilities,
          sentencePolarity: sentenceAnalysis.meanCompound,
        },
        origin: 'live',
      },
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'Unexpected server error';
    console.error('Error in /api/analyze:', errMsg);
    if (
      errMsg.includes('API_KEY_INVALID') ||
      errMsg.includes('PERMISSION_DENIED') ||
      errMsg.includes('403')
    ) {
      res.status(403).json({
        status: 'error',
        reason: 'api_error',
        message: 'The Gemini API key could not be verified. Please check your key in Settings > Secrets.',
      });
      return;
    }
    if (errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('429')) {
      res.status(429).json({
        status: 'error',
        reason: 'api_error',
        message: 'Live analysis quota is temporarily reached. Please try again in a moment.',
      });
      return;
    }
    res.status(502).json({
      status: 'error',
      reason: 'api_error',
      message: 'Unable to reach audience review sources right now. Please try again shortly.',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cinemood server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
