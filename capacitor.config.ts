import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  // Provisório: o identificador vira permanente na primeira publicação na Play Store.
  appId: "app.granaemdia.mobile",
  appName: "Grana em Dia",
  webDir: "dist",
  plugins: {
    // Só o Google vai para dentro do pacote.
    SocialLogin: { providers: { google: true, facebook: false, apple: false, twitter: false } },
  },
  android: {
    // Só HTTPS: o app não fala com servidores sem criptografia.
    allowMixedContent: false,
  },
};

export default config;
