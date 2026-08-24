# react-native-cliqit

React Native bridge for **CliqIt** deferred deep linking.

- **iOS:** ships `CliqIt.xcframework` (closed-source native SDK)
- **Android:** Kotlin SDK + RN bridge included
- **No npm publish required** — install from Git

**Version:** `2.0.5`

## Install (Git)

```bash
npm install git+https://github.com/mindrootstech/react-native-cliqit.git#v2.0.5
# or yarn / pnpm equivalent

cd ios && pod install && cd ..
```

`package.json`:

```json
"dependencies": {
  "react-native-cliqit": "git+https://github.com/mindrootstech/react-native-cliqit.git#v2.0.5"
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
