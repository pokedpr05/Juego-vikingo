package ve.brumafjord.juego;

import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.hardware.input.InputManager;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.Display;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.view.inputmethod.InputMethodManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

/** Muestra el juego (assets/index.html) a pantalla completa y guarda las partidas en archivos. */
public class MainActivity extends Activity {
    private static final String SITIO = "juego.local";
    private WebView web;
    private final Red red = new Red();
    private final Mando mando = new Mando();
    private WifiManager.MulticastLock candado;
    private WifiManager.WifiLock despierto;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }

        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(21, 15, 18));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setLongClickable(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Puente(), "Nativo");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                String ruta = r.getUrl().getPath();
                if (SITIO.equals(r.getUrl().getHost()) && "/index.html".equals(ruta)) {
                    try {
                        return new WebResourceResponse("text/html", "UTF-8", getAssets().open("index.html"));
                    } catch (IOException e) {
                        return vacio();
                    }
                }
                return vacio();
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !SITIO.equals(r.getUrl().getHost());
            }
        });
        setContentView(web);
        pideHz(0);
        InputManager im = (InputManager) getSystemService(Context.INPUT_SERVICE);
        if (im != null) im.registerInputDeviceListener(mando, null);
        web.loadUrl("https://" + SITIO + "/index.html");
        ocultarBarras();
    }

    private static WebResourceResponse vacio() {
        return new WebResourceResponse("text/plain", "UTF-8", new ByteArrayInputStream(new byte[0]));
    }

    /** Pide la pantalla a su máxima velocidad (120 Hz en los Galaxy) o a 60 para ahorrar batería. */
    private void pideHz(int hz) {
        try {
            Display d = Build.VERSION.SDK_INT >= 30 ? getDisplay() : getWindowManager().getDefaultDisplay();
            WindowManager.LayoutParams p = getWindow().getAttributes();
            if (d != null) {
                Display.Mode ahora = d.getMode();
                Display.Mode elegido = null;
                for (Display.Mode m : d.getSupportedModes()) {
                    if (m.getPhysicalWidth() != ahora.getPhysicalWidth() || m.getPhysicalHeight() != ahora.getPhysicalHeight()) continue;
                    if (hz > 0 && m.getRefreshRate() > hz + 1) continue;
                    if (elegido == null || m.getRefreshRate() > elegido.getRefreshRate()) elegido = m;
                }
                if (elegido != null) {
                    p.preferredDisplayModeId = elegido.getModeId();
                    p.preferredRefreshRate = elegido.getRefreshRate();
                }
            }
            getWindow().setAttributes(p);
            if (Build.VERSION.SDK_INT >= 35) {
                web.setRequestedFrameRate(hz > 0 ? hz : View.REQUESTED_FRAME_RATE_CATEGORY_HIGH);
            }
        } catch (RuntimeException e) {
            // sin esto el juego sigue, solo que a la velocidad que decida el teléfono
        }
    }

    @SuppressWarnings("deprecation")
    private void ocultarBarras() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getDecorView().getWindowInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean foco) {
        super.onWindowFocusChanged(foco);
        if (foco) ocultarBarras();
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("window.brumaGuardar&&window.brumaGuardar()", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("window.brumaVuelve&&window.brumaVuelve()", null);
    }

    // ---------- Control (PS5, Xbox y otros) ----------
    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        return mando.tecla(e) || super.dispatchKeyEvent(e);
    }

    @Override
    public boolean dispatchGenericMotionEvent(MotionEvent e) {
        return mando.mueve(e) || Mando.panelTactil(e) || super.dispatchGenericMotionEvent(e);
    }

    @Override
    public boolean dispatchTouchEvent(MotionEvent e) {
        return Mando.panelTactil(e) || super.dispatchTouchEvent(e);
    }

    /** Sin esto el wifi duerme entre paquetes y la partida va a tirones; también deja oír la búsqueda. */
    @SuppressWarnings("deprecation")
    private synchronized void wifiDespierto(boolean si) {
        try {
            WifiManager w = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
            if (w == null) return;
            if (candado == null) {
                candado = w.createMulticastLock("brumafjord");
                candado.setReferenceCounted(false);
                despierto = w.createWifiLock(Build.VERSION.SDK_INT >= 29 ? WifiManager.WIFI_MODE_FULL_LOW_LATENCY : WifiManager.WIFI_MODE_FULL_HIGH_PERF, "brumafjord");
                despierto.setReferenceCounted(false);
            }
            if (si) {
                candado.acquire();
                despierto.acquire();
            } else {
                if (candado.isHeld()) candado.release();
                if (despierto.isHeld()) despierto.release();
            }
        } catch (RuntimeException e) {
            // algunos teléfonos lo niegan: la partida sigue, solo con más retraso
        }
    }

    @Override
    protected void onDestroy() {
        InputManager im = (InputManager) getSystemService(Context.INPUT_SERVICE);
        if (im != null) im.unregisterInputDeviceListener(mando);
        red.buscar(false);
        red.cerrar();
        wifiDespierto(false);
        web.destroy();
        super.onDestroy();
    }

    /** El botón Atrás cierra el panel abierto o abre la pausa; en la portada sale del juego. */
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("!!(window.brumaAtras&&window.brumaAtras())", r -> {
            if (!"true".equals(r)) finish();
        });
    }

    /** Funciones que el juego llama como window.Nativo. */
    private class Puente {
        private File archivo(String clave) {
            return new File(getFilesDir(), clave.replaceAll("[^A-Za-z0-9]", "_") + ".json");
        }

        @JavascriptInterface
        public synchronized void guardar(String clave, String texto) throws IOException {
            File destino = archivo(clave);
            File temporal = new File(getFilesDir(), destino.getName() + ".tmp");
            try (FileOutputStream o = new FileOutputStream(temporal)) {
                o.write(texto.getBytes(StandardCharsets.UTF_8));
                o.getFD().sync();
            }
            if (destino.exists()) destino.renameTo(copia(clave));
            if (!temporal.renameTo(destino)) throw new IOException("No se pudo guardar");
        }

        /** La versión anterior de una partida, por si la última quedó dañada. */
        private File copia(String clave) {
            return new File(getFilesDir(), archivo(clave).getName() + ".bak");
        }

        @JavascriptInterface
        public synchronized String leer(String clave) {
            File f = archivo(clave);
            return texto(f.exists() ? f : copia(clave));
        }

        @JavascriptInterface
        public synchronized String leerCopia(String clave) {
            return texto(copia(clave));
        }

        private String texto(File f) {
            if (!f.exists()) return "";
            try (InputStream i = new FileInputStream(f)) {
                ByteArrayOutputStream o = new ByteArrayOutputStream();
                byte[] b = new byte[16384];
                int n;
                while ((n = i.read(b)) > 0) o.write(b, 0, n);
                return new String(o.toByteArray(), StandardCharsets.UTF_8);
            } catch (IOException e) {
                return "";
            }
        }

        @JavascriptInterface
        public synchronized void borrar(String clave) {
            archivo(clave).delete();
            copia(clave).delete();
        }

        // ----- partida por wifi -----
        @JavascriptInterface
        public int redAbrir(String info, int invitados) {
            wifiDespierto(true);
            return red.abrir(info, invitados);
        }

        @JavascriptInterface
        public void redAnunciar(String info) {
            red.anunciar(info);
        }

        @JavascriptInterface
        public void redBuscar(boolean si) {
            if (si) wifiDespierto(true);
            red.buscar(si);
        }

        @JavascriptInterface
        public String redHalladas() {
            return red.halladas();
        }

        @JavascriptInterface
        public void redUnir(String dir) {
            wifiDespierto(true);
            red.unir(dir);
        }

        @JavascriptInterface
        public void redEnviar(int id, String texto) {
            red.enviar(id, texto);
        }

        @JavascriptInterface
        public String redLeer() {
            return red.leer();
        }

        @JavascriptInterface
        public void redEchar(int id) {
            red.echar(id);
        }

        @JavascriptInterface
        public void redCerrar() {
            red.buscar(false);
            red.cerrar();
            wifiDespierto(false);
        }

        @JavascriptInterface
        public String redDirecciones() {
            return red.direcciones();
        }

        // ----- control -----
        @JavascriptInterface
        public String mando() {
            return mando.lee();
        }

        /** Abre el teclado del teléfono en el campo que tiene el foco. */
        @JavascriptInterface
        public void teclado() {
            runOnUiThread(() -> {
                InputMethodManager t = (InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE);
                web.requestFocus();
                if (t != null) t.showSoftInput(web, InputMethodManager.SHOW_IMPLICIT);
            });
        }

        @JavascriptInterface
        @SuppressWarnings("deprecation")
        public void vibrar(int ms) {
            vibra((Vibrator) getSystemService(Context.VIBRATOR_SERVICE), ms);
        }

        /** 0: la pantalla a su máxima velocidad; 60: más despacio para ahorrar. */
        @JavascriptInterface
        public void hz(final int n) {
            runOnUiThread(() -> pideHz(n));
        }

        /** Vibra el control; devuelve false si ese control no puede. */
        @JavascriptInterface
        public boolean vibrarMando(int ms) {
            return vibra(mando.vibrador(), ms);
        }

        @SuppressWarnings("deprecation")
        private boolean vibra(Vibrator v, int ms) {
            if (v == null || !v.hasVibrator()) return false;
            int t = Math.max(1, Math.min(ms, 400));
            if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(t, VibrationEffect.DEFAULT_AMPLITUDE));
            else v.vibrate(t);
            return true;
        }
    }
}
