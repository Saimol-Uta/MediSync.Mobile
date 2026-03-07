import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
    appId: 'io.ionic.starter',
    appName: 'MediSync.Mobile',
    webDir: 'www',
    server: {
        androidScheme: 'http' // ← cambia de https a http
    }
};

export default config;
