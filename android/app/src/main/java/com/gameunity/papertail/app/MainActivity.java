package com.gameunity.papertail.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Google Play Billing for Etude Sync (PapertailStorePlugin.kt), registered before the bridge starts.
        registerPlugin(PapertailStorePlugin.class);
        // Sign in with ChatGPT: native HTTP to OpenAI, Keystore-backed credentials, the 127.0.0.1
        // listener and the Custom Tab (PapertailAuthPlugin.kt).
        registerPlugin(PapertailAuthPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
