import { NativeEventEmitter, NativeModules } from 'react-native';

const LINKING_ERROR =
  `CliqIt native module not found. Make sure the native module is linked (iOS pod / Android cliqit-native).`;

const NativeCliqIt = NativeModules.CliqItModule
  ? NativeModules.CliqItModule
  : new Proxy(
      {},
      {
        get() {
          throw new Error(LINKING_ERROR);
        },
      },
    );

const emitter = new NativeEventEmitter(NativeCliqIt);

/** Mirrors native `CliqItLinkField` — use `details[LinkField.resolvedPath]`. */
export const LinkField = NativeCliqIt.LinkField ?? {
  destination: 'destination',
  iosDestination: 'iosDestination',
  androidDestination: 'androidDestination',
  ogTitle: 'ogTitle',
  ogDescription: 'ogDescription',
  ogImage: 'ogImage',
  ogUrl: 'ogUrl',
  slug: 'slug',
  webFallback: 'webFallback',
  showInterstitial: 'showInterstitial',
  isDeepLink: 'isDeepLink',
  appleTeamId: 'appleTeamId',
  iosBundleId: 'iosBundleId',
  androidPackageName: 'androidPackageName',
  resolvedPath: 'resolvedPath',
};

const CliqIt = {
  LinkField,

  configure(apiKey) {
    NativeCliqIt.configure(apiKey);
  },

  handleUrl(url) {
    NativeCliqIt.handleUrl(url);
  },

  onDeepLink(listener) {
    const sub = emitter.addListener('CliqItDeepLink', listener);
    return () => sub.remove();
  },

  onDeferredMatch(listener) {
    const sub = emitter.addListener('CliqItDeferredMatch', listener);
    return () => sub.remove();
  },

  onLinkLookup(listener) {
    const sub = emitter.addListener('CliqItLinkLookup', listener);
    return () => sub.remove();
  },

  onVerify(listener) {
    const sub = emitter.addListener('CliqItVerify', listener);
    return () => sub.remove();
  },
};

export default CliqIt;
