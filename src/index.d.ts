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
    }
  | {
      status: 'failed';
      error: string;
    };

export type CliqItLinkLookupResult =
  | { status: 'resolved'; details: Record<string, string | null | undefined> }
  | { status: 'failed'; error: string };

export type CliqItVerifyResult =
  | { status: 'passed'; appId?: string | null; appName?: string | null }
  | { status: 'mismatched'; appId?: string | null; appName?: string | null; message?: string }
  | { status: 'error'; error: string };

export const LinkField: Record<string, string>;

export function configure(apiKey: string): void;
export function handleUrl(url: string): void;
export function onDeepLink(listener: (payload: CliqItDeepLinkPayload) => void): () => void;
export function onDeferredMatch(listener: (result: CliqItDeferredMatchResult) => void): () => void;
export function onLinkLookup(listener: (result: CliqItLinkLookupResult) => void): () => void;
export function onVerify(listener: (result: CliqItVerifyResult) => void): () => void;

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
