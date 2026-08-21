module.exports = {
  dependency: {
    platforms: {
      ios: {},
      android: {
        packageImportPath: 'import com.cliqit.CliqItPackage;',
        packageInstance: 'new CliqItPackage()',
      },
    },
  },
};
