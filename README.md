# react-native-cliqit

React Native bridge for **CliqIt** deferred deep linking (iOS + Android).

```bash
npm install github:mindrootstech/react-native-cliqit#unify-onDeepLink-2.0.7
cd ios && pod install && cd ..
```

## Usage

One listener for **direct + deferred** (same fields):

```js
import { useEffect } from 'react';
import { Linking } from 'react-native';
import CliqIt from 'react-native-cliqit';

useEffect(() => {
  const off = CliqIt.onDeepLink(({ result, error }) => {
    if (error) return;
    // status: opened | matched | notMatched | failed | alreadyReported
    if (result?.shouldNavigate) {
      // navigate to result.path
    }
  });

  CliqIt.configure({ apiKey: 'pk_live_…' });

  Linking.getInitialURL().then((url) => url && CliqIt.handleUrl({ url }));
  const sub = Linking.addEventListener('url', ({ url }) => CliqIt.handleUrl({ url }));

  return () => { off(); sub.remove(); };
}, []);
```

### `onDeepLink` result fields

| Field | Notes |
|-------|--------|
| `status` | `opened` \| `matched` \| `notMatched` \| `failed` \| `alreadyReported` |
| `path` / `destinationPath` | In-app path (empty when nothing to open) |
| `isDeferred` | `true` for deferred outcomes |
| `shouldNavigate` | `true` when you should route |
| `matched` / `slug` / `tier` / `score` / `confidence` | Deferred attribution |
| `url` / `source` / `query` / `pathComponents` | Common link fields |

`onDeferredMatch` is **deprecated** (alias of deferred events on `onDeepLink`).

Also: `onLinkLookup`, `onVerify`, `LinkField`.

## Notes

- iOS ships `CliqIt.xcframework` in this package.
- Rebuild the native app after upgrading.
