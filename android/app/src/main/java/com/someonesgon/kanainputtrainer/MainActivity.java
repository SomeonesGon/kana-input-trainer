package com.someonesgon.kanainputtrainer;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private boolean keyboardVisible = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(AppUpdaterPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        hideSystemBars();
        getWindow().getDecorView().getViewTreeObserver()
                .addOnGlobalLayoutListener(this::updateSystemBarsForKeyboard);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            updateSystemBarsForKeyboard();
        }
    }

    private void updateSystemBarsForKeyboard() {
        WindowInsetsCompat insets = ViewCompat.getRootWindowInsets(getWindow().getDecorView());
        if (insets == null) {
            return;
        }

        boolean isKeyboardVisible = insets.isVisible(WindowInsetsCompat.Type.ime());
        if (isKeyboardVisible == keyboardVisible) {
            return;
        }

        keyboardVisible = isKeyboardVisible;
        if (keyboardVisible) {
            showSystemBars();
        } else {
            hideSystemBars();
        }
        dispatchImeVisibility(keyboardVisible);
    }

    private void dispatchImeVisibility(boolean isVisible) {
        if (getBridge() == null || getBridge().getWebView() == null) {
            return;
        }

        String script = "window.dispatchEvent(new CustomEvent('android-ime-visibility', { detail: { visible: "
                + isVisible
                + " } }));";
        getBridge().getWebView().evaluateJavascript(script, null);
    }

    private void hideSystemBars() {
        WindowInsetsControllerCompat controller =
                new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
        controller.setSystemBarsBehavior(
                WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        controller.hide(WindowInsetsCompat.Type.systemBars());
    }

    private void showSystemBars() {
        WindowInsetsControllerCompat controller =
                new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
        controller.show(WindowInsetsCompat.Type.systemBars());
    }
}
