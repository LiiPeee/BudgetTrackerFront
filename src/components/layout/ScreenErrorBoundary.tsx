import { Button } from "@/components/ui/button";
import i18n from "@/i18n";
import { TriangleAlert } from "lucide-react";
import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode; reload?: () => void };
type State = { failed: boolean };

/**
 * Sem isto, um erro ao baixar ou desenhar uma tela deixa o app inteiro em branco. Recarregar busca
 * o código de novo (e a versão nova, depois de um deploy).
 */
export class ScreenErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;

    const reload = this.props.reload ?? (() => window.location.reload());
    return (
      <main role="alert" className="page-shell flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <TriangleAlert className="h-12 w-12 text-destructive" />
        <h1 className="text-2xl font-bold text-foreground">{i18n.t("screenErrorTitle")}</h1>
        <p className="max-w-sm text-muted-foreground">{i18n.t("screenErrorDescription")}</p>
        <Button className="rounded-lg" onClick={reload}>
          {i18n.t("retry")}
        </Button>
      </main>
    );
  }
}
