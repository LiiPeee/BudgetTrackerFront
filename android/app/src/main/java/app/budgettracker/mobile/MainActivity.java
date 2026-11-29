package app.budgettracker.mobile;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Antes do super: é lá que a ponte registra os plugins.
        registerPlugin(WindowBackgroundPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
