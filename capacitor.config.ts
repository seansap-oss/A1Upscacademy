// Capacitor config for wrapping A1 Upsc Academy into native iOS & Android apps.
// Run when ready to package native binaries:
//   npm install @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android
//   npm run build && npx cap add ios && npx cap add android && npx cap sync

const config = {
  appId: 'in.a1upscacademy.app',
  appName: 'A1 Upsc Academy',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    iosScheme: 'https',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#0D0D0D',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0D0D0D',
    },
  },
};

export default config;
