# react-native-cliqit

React Native bridge for **CliqIt** deferred deep linking.

- **iOS:** ships `CliqIt.xcframework` (closed-source native SDK)
- **Android:** Kotlin SDK + RN bridge included
- **No npm publish required** — install from Git

**Version:** `2.0.2`

## Install (Git)

```bash
npm install git+https://github.com/mindrootstech/react-native-cliqit.git#v2.0.2
# or yarn / pnpm equivalent

cd ios && pod install && cd ..
```

`package.json`:

```json
"dependencies": {
  "react-native-cliqit": "git+https://github.com/mindrootstech/react-native-cliqit.git#v2.0.2"
}
```

## Usage

```js
import { useEffect } from 'react';
import { Linking } from 'react-native';
import CliqIt from 'react-native-cliqit';

useEffect(() => {
  CliqIt.configure('pk_live_…');

  const offDeepLink = CliqIt.onDeepLink((payload) => {
    console.log('deep link', payload.path, payload.isDeferred);
  });

  const offMatch = CliqIt.onDeferredMatch((result) => {
    if (result.status === 'matched') {
      console.log('deferred', result.destinationPath);
    }
  });

  const offVerify = CliqIt.onVerify((result) => {
    console.log('verify', result.status);
  });

  Linking.getInitialURL().then((url) => {
    if (url) CliqIt.handleUrl(url);
  });
  const linkSub = Linking.addEventListener('url', ({ url }) => {
    CliqIt.handleUrl(url);
  });

  return () => {
    offDeepLink();
    offMatch();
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
