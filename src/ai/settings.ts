export const PROVIDERS = ['anthropic', 'openai'] as const;
export type Provider = (typeof PROVIDERS)[number];

export interface Settings {
  provider: Provider;
  /** Stays in this browser. Never exported with the texts. */
  apiKey: string;
  model: string;
  /** OpenAI-compatible endpoint. Ignored for Anthropic. */
  baseUrl: string;
}

export const PROVIDER_INFO: Record<Provider, { label: string; keysUrl: string; models: string[]; keyHint: string }> = {
  anthropic: {
    label: 'Anthropic (Claude)',
    keysUrl: 'https://platform.claude.com/settings/keys',
    models: ['claude-opus-5-6', 'claude-sonnet-5-6', 'claude-haiku-5-5'],
    keyHint: 'sk-ant-…',
  },
  openai: {
    label: 'OpenAI ou compatible',
    keysUrl: 'https://platform.openai.com/api-keys',
    models: [],
    keyHint: 'sk-…',
  },
};

export const OPENAI_BASE_URL = 'https://api.openai.com/v1';

export const DEFAULT_SETTINGS: Settings = {
  provider: 'anthropic',
  apiKey: '',
  model: PROVIDER_INFO.anthropic.models[0],
  baseUrl: OPENAI_BASE_URL,
};

/**
 * The Chat Completions URL for an OpenAI-compatible service, or `null` when the address is not acceptable.
 * A relative or scheme-less address would send the key to the site hosting this app, so only absolute
 * `https:` URLs are accepted, plus plain `http:` for a server on this machine.
 */
export function chatCompletionsUrl(baseUrl: string): string | null {
  let url: URL;
  try {
    url = new URL(baseUrl.trim());
  } catch {
    return null;
  }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && local)) return null;
  return `${url.origin}${url.pathname.replace(/\/+$/, '')}/chat/completions`;
}

export const isConfigured = (s: Settings) => Boolean(s.apiKey.trim() && s.model.trim());

export function parseSettings(raw: unknown): Settings {
  if (typeof raw !== 'object' || raw === null) return DEFAULT_SETTINGS;
  const r = raw as Record<string, unknown>;
  const provider = PROVIDERS.find((p) => p === r.provider) ?? DEFAULT_SETTINGS.provider;
  const str = (x: unknown, fallback: string) => (typeof x === 'string' ? x : fallback);
  return {
    provider,
    apiKey: str(r.apiKey, ''),
    model: str(r.model, PROVIDER_INFO[provider].models[0] ?? ''),
    baseUrl: str(r.baseUrl, OPENAI_BASE_URL) || OPENAI_BASE_URL,
  };
}
