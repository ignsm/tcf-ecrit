import Anthropic from '@anthropic-ai/sdk';
import { chatCompletionsUrl, type Settings } from './settings.ts';

/** A failed model call, with a message that can be shown as is. */
export class ReviewRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ReviewRequestError';
  }
}

const MAX_TOKENS = 16_000;

/**
 * Sends the review request straight from the browser to the provider, with the user's own key.
 * Returns the raw answer text; parsing is left to `parseReviews`.
 */
export function requestReview(settings: Settings, prompt: string, signal: AbortSignal): Promise<string> {
  return settings.provider === 'anthropic' ? askAnthropic(settings, prompt, signal) : askOpenAi(settings, prompt, signal);
}

async function askAnthropic(settings: Settings, prompt: string, signal: AbortSignal): Promise<string> {
  // The key is the user's own and never leaves this browser except to api.anthropic.com.
  const client = new Anthropic({ apiKey: settings.apiKey.trim(), dangerouslyAllowBrowser: true });
  try {
    const stream = client.messages.stream(
      {
        model: settings.model.trim(),
        max_tokens: MAX_TOKENS,
        messages: [{ role: 'user', content: prompt }],
      },
      { signal },
    );
    const message = await stream.finalMessage();
    if (message.stop_reason === 'refusal') throw new ReviewRequestError('Le modèle a refusé de répondre à cette demande.');
    if (message.stop_reason === 'max_tokens') throw new ReviewRequestError('Réponse coupée : trop de textes à la fois. Corrige-les un par un.');
    return message.content.map((block) => (block.type === 'text' ? block.text : '')).join('');
  } catch (error) {
    if (error instanceof ReviewRequestError) throw error;
    if (error instanceof Anthropic.APIUserAbortError) throw new ReviewRequestError('Correction annulée.');
    if (error instanceof Anthropic.AuthenticationError) throw new ReviewRequestError(statusMessage(401));
    if (error instanceof Anthropic.PermissionDeniedError) throw new ReviewRequestError(statusMessage(403));
    if (error instanceof Anthropic.NotFoundError) throw new ReviewRequestError(statusMessage(404));
    if (error instanceof Anthropic.RateLimitError) throw new ReviewRequestError(statusMessage(429));
    if (error instanceof Anthropic.APIConnectionError) throw new ReviewRequestError(NETWORK_MESSAGE);
    if (error instanceof Anthropic.APIError) throw new ReviewRequestError(statusMessage(error.status ?? 0, error.message));
    throw error;
  }
}

interface ChatCompletion {
  choices?: { message?: { content?: string | null }; finish_reason?: string }[];
  error?: { message?: string };
}

async function askOpenAi(settings: Settings, prompt: string, signal: AbortSignal): Promise<string> {
  const url = chatCompletionsUrl(settings.baseUrl);
  if (!url) throw new ReviewRequestError('Adresse de l’API invalide : il faut une adresse complète en https:// (ou http://localhost).');
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${settings.apiKey.trim()}` },
      body: JSON.stringify({ model: settings.model.trim(), messages: [{ role: 'user', content: prompt }] }),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw new ReviewRequestError('Correction annulée.');
    throw new ReviewRequestError(NETWORK_MESSAGE);
  }
  const body = (await response.json().catch(() => ({}))) as ChatCompletion;
  if (!response.ok) throw new ReviewRequestError(statusMessage(response.status, body.error?.message));
  const choice = body.choices?.[0];
  if (choice?.finish_reason === 'length') throw new ReviewRequestError('Réponse coupée : trop de textes à la fois. Corrige-les un par un.');
  const content = choice?.message?.content;
  if (!content) throw new ReviewRequestError('Le modèle a renvoyé une réponse vide.');
  return content;
}

const NETWORK_MESSAGE = 'Le service ne répond pas. Vérifie la connexion et l’adresse de l’API.';

function statusMessage(status: number, detail?: string): string {
  switch (status) {
    case 401:
      return 'Clé API refusée. Vérifie-la dans les réglages.';
    case 403:
      return 'Cette clé n’a pas accès à ce modèle.';
    case 404:
      return 'Modèle ou adresse introuvable. Vérifie le nom du modèle dans les réglages.';
    case 429:
      return 'Limite de requêtes ou crédit épuisé chez le fournisseur. Réessaie plus tard.';
    default:
      return `Erreur ${status || 'inconnue'} du fournisseur${detail ? ` : ${detail}` : '.'}`;
  }
}
