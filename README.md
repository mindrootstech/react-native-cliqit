# react-native-cliqit

React Native bridge for **CliqIt** deferred deep linking.

- **iOS:** ships `CliqIt.xcframework` (closed-source native SDK)
- **Android:** Kotlin SDK + RN bridge included
- **No npm publish required** — install from Git

**Version:** `2.0.6`

## Install (Git)

```bash
npm install git+https://github.com/mindrootstech/react-native-cliqit.git#v2.0.6
# or yarn / pnpm equivalent

cd ios && pod install && cd ..
```

`package.json`:

```json
"dependencies": {
  "react-native-cliqit": "git+https://github.com/mindrootstech/react-native-cliqit.git#v2.0.6"
}
```

## Usage

All APIs use a `{ result, error }` callback object.

Register listeners **before** `configure` — deferred match can finish very fast.

```js
import { useEffect } from 'react';
import { Linking } from 'react-native';
import CliqIt from 'react-native-cliqit';

useEffect(() => {
  // onDeepLink — runs when the app should navigate:
  //   • Direct: user opens a SmartLink / App Link while app is installed (isDeferred: false)
  //   • Deferred: after a successful first-open match, SDK delivers the path (isDeferred: true)
  const offDeepLink = CliqIt.onDeepLink(({ result, error }) => {
    if (error) return;
    console.log('deep link', result.path, result.isDeferred);
  });

  // onDeferredMatch — runs once on cold start / configure (first install attribution):
  //   Server fingerprint match result (matched / notMatched / alreadyReported + score/slug/path).
  //   Does NOT mean "navigate by itself" — if matched, onDeepLink usually fires next.
  const offMatch = CliqIt.onDeferredMatch(({ result, error }) => {
    if (error) return;
    if (result?.status === 'matched') {
      console.log('deferred', result.destinationPath);
    }
  });

  // onLinkLookup — runs on direct SmartLink open when SDK resolves slug → destination via API.
  //   Not used for pure deferred-only first open (unless a URL was also handled).
  const offLookup = CliqIt.onLinkLookup(({ result, error }) => {
    if (error) return;
    console.log('link lookup', result?.resolvedPath ?? result?.slug);
  });

  // onVerify — runs after configure (background): API key + package/bundle (/ SHA) identity check.
  const offVerify = CliqIt.onVerify(({ result, error }) => {
    console.log('verify', error || result?.status);
  });

  // configure — call once at startup (after listeners). Starts verify + deferred match.
  CliqIt.configure({ apiKey: 'pk_live_…' }, ({ result, error }) => {
    console.log('configured', result, error);
  });

  // handleUrl — pass Universal Links / App Links / custom-scheme URLs into the SDK.
  //   Cold start: Linking.getInitialURL(). Warm: Linking 'url' event.
  Linking.getInitialURL().then((url) => {
    if (url) CliqIt.handleUrl({ url }, ({ error }) => {});
  });
  const linkSub = Linking.addEventListener('url', ({ url }) => {
    CliqIt.handleUrl({ url });
  });

  return () => {
    offDeepLink();
    offMatch();
    offLookup();
    offVerify();
    linkSub.remove();
  };
}, []);
```


## Callback results

Every listener / action callback receives:

```ts
{ result: object | null, error: string | null }
```

- On success: `error` is `null`, use `result`
- On failure: `result` is `null`, use `error`

### `configure({ apiKey }, cb)`

| Field | Type | Notes |
|-------|------|--------|
| `result.ok` | `boolean` | `true` when configure was accepted locally |
| `error` | `string` | Missing `apiKey`, or native throw |

Starts background **verify** + **deferred match** (listeners should be registered first).

### `handleUrl({ url }, cb)`

| Field | Type | Notes |
|-------|------|--------|
| `result.ok` | `boolean` | URL was passed into the native SDK |
| `result.url` | `string` | Same URL you passed |
| `error` | `string` | Missing / invalid `url` |

Use for Universal Links / App Links / custom schemes (cold start + warm).

### `onDeepLink(({ result, error }) => …)`

Navigation payload — **direct** opens and **deferred delivery**.

| Field | Type | Notes |
|-------|------|--------|
| `result.url` | `string` | Original or synthetic URL |
| `result.path` | `string` | In-app path (usually starts with `/`) |
| `result.pathComponents` | `string[]` | Path segments |
| `result.query` | `object` | Query key → value |
| `result.source` | `string` | e.g. `deferred`, `universalLink`, `customScheme` |
| `result.isDeferred` | `boolean` | `true` if from deferred match delivery |
| `error` | `string` | Rare bridge/payload issues |

### `onDeferredMatch(({ result, error }) => …)`

First-open **attribution** only (not navigation by itself).

| Field | Type | When |
|-------|------|------|
| `result.status` | `string` | `matched` \| `notMatched` \| `alreadyReported` |
| `result.destinationPath` | `string?` | Matched in-app destination (may omit leading `/`) |
| `result.slug` | `string?` | SmartLink slug |
| `result.score` | `number?` | Match score |
| `result.tier` | `string?` | e.g. `probabilistic` |
| `result.confidence` | `string?` | e.g. `medium` |
| `result.note` | `string?` | Present when `alreadyReported` |
| `error` | `string` | Match request / decode failure (`status: failed`) |

If `status === 'matched'`, `onDeepLink` usually fires next with `isDeferred: true`.

### `onLinkLookup(({ result, error }) => …)`

Direct SmartLink **slug → destination** API resolve.

| Field | Type | Notes |
|-------|------|--------|
| `result.status` | `string` | `resolved` on success |
| `result.resolvedPath` | `string?` | Platform path (`iosDestination` / `androidDestination` / `destination`) |
| `result.slug` | `string?` | Link slug |
| `result.destination` | `string?` | Default destination |
| `result.iosDestination` | `string?` | iOS-specific path |
| `result.androidDestination` | `string?` | Android-specific path |
| `result.ogTitle` / `ogDescription` / `ogImage` / `ogUrl` | `string?` | Open Graph fields |
| `result.webFallback` | `string?` | Web fallback URL |
| `result.showInterstitial` | `string?` | `"true"` / `"false"` when present |
| `result.isDeepLink` | `string?` | `"true"` / `"false"` when present |
| `result.appleTeamId` | `string?` | iOS team id |
| `result.iosBundleId` | `string?` | Expected iOS bundle |
| `result.androidPackageName` | `string?` | Expected Android package |
| `error` | `string` | Lookup failed |

Prefer `CliqIt.LinkField.resolvedPath` (and other `LinkField` keys) instead of raw strings.

### `onVerify(({ result, error }) => …)`

Runs after `configure` — API key / app identity check.

| Field | Type | Notes |
|-------|------|--------|
| `result.status` | `string` | `ok` \| `mismatch` |
| `result.ok` | `boolean` | Same as server `ok` |
| `result.appId` | `string?` | App id from admin |
| `result.appName` | `string?` | App display name |
| `result.message` | `string?` | Human-readable summary |
| `result.checks` | `object?` | Per-field `{ actual, expected, match }` (bundle / package / SHA) |
| `result.raw` | `string?` | Raw JSON body (if provided by native) |
| `error` | `string` | Network / decode / failed verify transport |

`mismatch` stays in `result` (identity problem, not a dropped callback). Transport failures use `error`.

## App setup

### iOS
- Associated Domains: `applinks:<your-smartlink-domain>`
- iOS 15+

### Android
- App Links intent-filter for your SmartLink host
- Autolinking registers `CliqItPackage` (RN 0.60+)

## Notes

- This repo is **SDK only** — no demo app code.
- Native iOS binary alone (without RN): https://github.com/mindrootstech/CliqIt
