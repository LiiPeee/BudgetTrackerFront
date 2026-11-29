package app.budgettracker.mobile;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Antes do super: é lá que a ponte registra os plugins.
        registerPlugin(WindowBackgroundPlugin.class);
        super.onCreate(savedInstanceState);
        // O Android 15 já desenha o app de borda a borda; antes dele, o sistema afastava o app das
        // barras e, com o WebView atual, o CSS afastava de novo (faixas vazias). Assim todo aparelho
        // se comporta igual e o espaço é reservado uma vez só.
        EdgeToEdge.enable(this);
    }
}
