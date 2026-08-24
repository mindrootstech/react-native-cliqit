export type CliqItCallbackPayload<T = any> = {
  result: T | null;
  error: string | null;
};

export type CliqItCallback<T = any> = (
  payload: CliqItCallbackPayload<T>
) => void;

export type CliqItDeepLinkPayload = {
  url: string;
  path: string;
  pathComponents: string[];
  query: Record<string, string>;
  source: string;
  isDeferred: boolean;
};

export type CliqItDeferredMatchResult =
  | {
      status: 'matched';
      destinationPath?: string | null;
      slug?: string | null;
      tier?: string | null;
      score?: number | null;
      confidence?: string | null;
    }
  | {
      status: 'notMatched';
      tier?: string | null;
      score?: number | null;
      confidence?: string | null;
    }
  | {
      status: 'alreadyReported';
      note?: string;
    };

export type CliqItLinkLookupResult = {
  status: 'resolved';
  [key: string]: any;
};

export type CliqItVerifyResult = {
  status: 'ok' | 'mismatch';
  ok?: boolean;
  appId?: string | null;
  appName?: string | null;
  message?: string;
  checks?: Record<string, { actual?: string; expected?: string; match?: boolean }>;
  raw?: string;
};

export const LinkField: Record<string, string>;

export function configure(
  options: { apiKey: string },
  callback?: CliqItCallback<{ ok: true }>
): void;

export function handleUrl(
  options: { url: string },
  callback?: CliqItCallback<{ ok: true; url: string }>
): void;

export function onDeepLink(
  callback: CliqItCallback<CliqItDeepLinkPayload>
): () => void;

export function onDeferredMatch(
  callback: CliqItCallback<CliqItDeferredMatchResult>
): () => void;

export function onLinkLookup(
  callback: CliqItCallback<CliqItLinkLookupResult>
): () => void;

export function onVerify(
  callback: CliqItCallback<CliqItVerifyResult>
): () => void;

declare const _default: {
  LinkField: typeof LinkField;
  configure: typeof configure;
  handleUrl: typeof handleUrl;
  onDeepLink: typeof onDeepLink;
  onDeferredMatch: typeof onDeferredMatch;
  onLinkLookup: typeof onLinkLookup;
  onVerify: typeof onVerify;
};

export default _default;
