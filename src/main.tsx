import { GoogleOAuthProvider } from "@react-oauth/google";
import { createRoot } from "react-dom/client";
import { queryClient } from "@/lib/query-client";
import { startReminderSync } from "@/lib/reminder-sync";
import { loadSession } from "@/lib/token-store";
import { platform } from "@/platform";
import { registerNativeAdapters } from "@/platform/native/register";
import App from "./App.tsx";
import "@fontsource/outfit/400.css";
import "@fontsource/outfit/500.css";
import "@fontsource/outfit/600.css";
import "@fontsource/outfit/700.css";
import "@fontsource/outfit/800.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import "./i18n";
import "./index.css";

const googleClientId = import.meta.env.VITE_CLIENT_ID as string | undefined;

const app = <App />;

registerNativeAdapters();
startReminderSync(queryClient);

// A sessão guardada precisa estar lida antes da primeira tela decidir se há login.
void loadSession().finally(() => {
  createRoot(document.getElementById("root")!).render(
    // No app com Google nativo, o script de login da web não precisa ser carregado.
    googleClientId && !platform.externalAuth.hasNativeGoogle() ? <GoogleOAuthProvider clientId={googleClientId}>{app}</GoogleOAuthProvider> : app,
  );
});
