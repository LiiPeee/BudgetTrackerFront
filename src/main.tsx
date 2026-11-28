import { GoogleOAuthProvider } from "@react-oauth/google";
import { createRoot } from "react-dom/client";
import { loadSession } from "@/lib/token-store";
import { registerNativeAdapters } from "@/platform/native/register";
import App from "./App.tsx";
import "./i18n";
import "./index.css";

const googleClientId = import.meta.env.VITE_CLIENT_ID as string | undefined;

const app = <App />;

registerNativeAdapters();

// A sessão guardada precisa estar lida antes da primeira tela decidir se há login.
void loadSession().finally(() => {
  createRoot(document.getElementById("root")!).render(
    googleClientId ? <GoogleOAuthProvider clientId={googleClientId}>{app}</GoogleOAuthProvider> : app,
  );
});
