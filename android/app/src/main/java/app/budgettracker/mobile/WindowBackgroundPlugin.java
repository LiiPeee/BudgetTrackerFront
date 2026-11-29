package app.budgettracker.mobile;

import android.graphics.Color;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Cor da janela atrás da WebView. Em algumas versões de WebView o Capacitor afasta o conteúdo das
 * barras do sistema, e o que aparece sob o relógio é a janela: ela precisa seguir o tema do app.
 */
@CapacitorPlugin(name = "WindowBackground")
public class WindowBackgroundPlugin extends Plugin {

    @PluginMethod
    public void set(PluginCall call) {
        String color = call.getString("color");
        if (color == null) {
            call.reject("color is required");
            return;
        }

        getActivity().runOnUiThread(() -> {
            try {
                getActivity().getWindow().getDecorView().setBackgroundColor(Color.parseColor(color));
                call.resolve();
            } catch (IllegalArgumentException error) {
                call.reject("invalid color");
            }
        });
    }
}
