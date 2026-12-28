package com.onezero.libros;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.UiModeManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.database.Cursor;
import android.graphics.Color;
import android.graphics.Insets;
import android.media.AudioDeviceCallback;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.view.inputmethod.InputMethodManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.lang.ref.WeakReference;
import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** La pantalla: muestra la web empacada en la app y le presta lo que un navegador no puede hacer. */
public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final int PIDE_ARCHIVO = 1, PIDE_AVISOS = 2, PIDE_ECO = 4, PIDE_FOTO = 8;
    private static final long PANTALLA = 10 * 60 * 1000L;
    private static WeakReference<MainActivity> visible = new WeakReference<>(null);

    /** Solo la página propia conoce esta clave: el puente no le sirve a nadie más. */
    private final String clave = UUID.randomUUID().toString();
    private final Handler mano = new Handler(Looper.getMainLooper());
    private WebView web; private FrameLayout marco; private boolean lista, leyendo, teclas, preguntoAvisos, tele; private Recibidor recibidor; private Oidor oidor; private Vecinos vecinos; private Vecinos.Vecino destino; private String numero = "";
    private ValueCallback<Uri[]> eleccion;
    /** Un archivo que llegó de otro equipo por la red de la casa. */
    private static final class Recibido { final File f; final String n; Recibido(File f, String n) { this.f = f; this.n = n; } }
    /** Lo que otra app mandó abrir: { uri, texto o Recibido }. La página lo pide por /entrada/<n>. */
    private final List<Object> entradas = new ArrayList<>(); private int entregadas;
    private FileOutputStream escribe; private File escrito; private String tipoEscrito;

    static void emitir(String que, JSONObject datos) {
        MainActivity a = visible.get(); if (a == null) return;
        try { String j = (datos == null ? new JSONObject() : datos).put("k", que).toString(); a.runOnUiThread(() -> { if (a.lista && a.web != null) a.web.evaluateJavascript("window.LBEvento&&LBEvento(" + j + ")", null); }); } catch (JSONException e) { throw new IllegalStateException(e); }
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); visible = new WeakReference<>(this); tele = getPackageManager().hasSystemFeature(PackageManager.FEATURE_LEANBACK) || ((UiModeManager) getSystemService(UI_MODE_SERVICE)).getCurrentModeType() == Configuration.UI_MODE_TYPE_TELEVISION;
        vecinos = new Vecinos(this); File[] viejos = recibidos().listFiles(); if (viejos != null) for (File f : viejos) f.delete();
        marco = new FrameLayout(this); marco.setBackgroundColor(getColor(R.color.fondo)); web = new WebView(this); web.setBackgroundColor(Color.TRANSPARENT); marco.addView(web); setContentView(marco);
        marco.setOnApplyWindowInsetsListener((v, x) -> {
            if (Build.VERSION.SDK_INT >= 30) { Insets s = x.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()); v.setPadding(s.left, s.top, s.right, s.bottom); return WindowInsets.CONSUMED; }
            v.setPadding(x.getSystemWindowInsetLeft(), x.getSystemWindowInsetTop(), x.getSystemWindowInsetRight(), x.getSystemWindowInsetBottom()); return x.consumeSystemWindowInsets();
        });
        WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100);
        web.addJavascriptInterface(new Puente(), "LBNativo"); web.setWebViewClient(new Cliente()); web.setWebChromeClient(new Cromo()); web.loadUrl("https://" + HOST + "/index.html");
        if (b == null) recibir(getIntent());
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::atras);
    }
    // ---- Por dónde suena ----
    private AudioDeviceCallback aparatos;
    private void escucharAparatos() {
        if (aparatos == null) { aparatos = new AudioDeviceCallback() { @Override public void onAudioDevicesAdded(AudioDeviceInfo[] a) { decirAparato(); } @Override public void onAudioDevicesRemoved(AudioDeviceInfo[] a) { decirAparato(); } }; ((AudioManager) getSystemService(AUDIO_SERVICE)).registerAudioDeviceCallback(aparatos, mano); } decirAparato();
    }
    private void decirAparato() { try { emitir("aparato", new JSONObject().put("t", porDonde())); } catch (JSONException e) { throw new IllegalStateException(e); } }
    /** Lo que está conectado manda sobre el parlante. El nombre solo se mira aquí, para distinguir un carro o un parlante de unos audífonos; no se guarda. */
    private String porDonde() {
        if (((UiModeManager) getSystemService(UI_MODE_SERVICE)).getCurrentModeType() == Configuration.UI_MODE_TYPE_CAR) return "carro"; if (tele) return "grande"; String r = "parlante";
        for (AudioDeviceInfo d : ((AudioManager) getSystemService(AUDIO_SERVICE)).getDevices(AudioManager.GET_DEVICES_OUTPUTS)) switch (d.getType()) {
            case AudioDeviceInfo.TYPE_WIRED_HEADPHONES: case AudioDeviceInfo.TYPE_WIRED_HEADSET: case 22: case 23: case 26: return "audifonos"; // 22, USB; 23, para la audición; 26, Bluetooth de bajo consumo
            case AudioDeviceInfo.TYPE_BLUETOOTH_A2DP: String n = String.valueOf(d.getProductName()).toLowerCase(Locale.ROOT); return n.matches(".*(\\bcar\\b|carro|auto|hands.?free|uconnect|toyota|mazda|renault|chevrolet|nissan|kia|hyundai|honda|ford|suzuki|volkswagen|bmw|audi\\b).*") ? "carro" : n.matches(".*(speaker|parlante|altavoz|boom|flip|charge|soundbar|barra|\\btv\\b|echo|xtreme|soundlink|soundcore [23]).*") ? "grande" : "audifonos";
            case AudioDeviceInfo.TYPE_HDMI: case AudioDeviceInfo.TYPE_LINE_ANALOG: case AudioDeviceInfo.TYPE_USB_DEVICE: case 27: r = "grande"; break;
            default: }
        return r;
    }
    @Override protected void onNewIntent(Intent x) { super.onNewIntent(x); setIntent(x); recibir(x); }
    @SuppressWarnings("deprecation")
    private void recibir(Intent x) {
        if (x == null || (x.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return; Object o = null;
        // Desde Like Music: un libro que se siente como la canción, o volver al que se estaba leyendo. No se acepta nada más.
        if (Intent.ACTION_VIEW.equals(x.getAction()) && x.getData() != null && "likebook".equals(x.getData().getScheme())) { String a = x.getDataString().substring("likebook://".length()); if (a.matches("taller|(leer|libro|asi)(/[\\w-]{1,80}){1,2}")) { destinoH = a; entregar(); } return; }
        if (Intent.ACTION_SEND_MULTIPLE.equals(x.getAction())) { List<Uri> l = x.getParcelableArrayListExtra(Intent.EXTRA_STREAM); if (l != null) synchronized (entradas) { for (Uri u : l) if (u != null && "content".equals(u.getScheme()) && entradas.size() < 600) entradas.add(u); } entregar(); return; }
        if (Intent.ACTION_VIEW.equals(x.getAction())) o = x.getData();
        else if (Intent.ACTION_SEND.equals(x.getAction())) { o = x.getParcelableExtra(Intent.EXTRA_STREAM); if (o == null && x.getCharSequenceExtra(Intent.EXTRA_TEXT) != null) o = x.getCharSequenceExtra(Intent.EXTRA_TEXT).toString(); }
        if (o == null || o instanceof Uri && !"content".equals(((Uri) o).getScheme())) return; synchronized (entradas) { entradas.add(o); } entregar();
    }
    private String destinoH;
    private void entregar() {
        if (!lista) return; if (destinoH != null) try { emitir("ir", new JSONObject().put("a", destinoH)); destinoH = null; } catch (JSONException e) { throw new IllegalStateException(e); }
        for (; entregadas < entradas.size(); entregadas++) { Object o = entradas.get(entregadas); try { emitir("entrada", new JSONObject().put("id", entregadas).put("n", o instanceof Uri ? nombre((Uri) o) : o instanceof Recibido ? ((Recibido) o).n : "Nota.txt")); } catch (JSONException e) { throw new IllegalStateException(e); } }
    }
    private String nombre(Uri u) {
        try (Cursor k = getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) { if (k != null && k.moveToFirst() && k.getString(0) != null) return k.getString(0); } catch (RuntimeException e) { /* algunas apps no dicen el nombre: la página mira el contenido */ }
        return "Libro";
    }

    private long seFue; private boolean otraSuena;
    /** ¿Suena música de otra app? Se mira al llegar, antes de que suene lo propio. Android no dice cuál. */
    private void mirarFuera() { if (Narrador.suena() || SystemClock.elapsedRealtime() - seFue < 4000) return; otraSuena = ((AudioManager) getSystemService(AUDIO_SERVICE)).isMusicActive(); decirFuera(); }
    private void decirFuera() { if (lista) try { emitir("fuera", new JSONObject().put("si", otraSuena)); } catch (JSONException e) { throw new IllegalStateException(e); } }
    @Override protected void onResume() { super.onResume(); visible = new WeakReference<>(this); mirarFuera(); web.onResume(); if (lista) Narrador.voces(this); encender(); }
    @Override protected void onStop() { super.onStop(); seFue = SystemClock.elapsedRealtime(); cerrarPuerta(); vecinos.parar(); if (oidor != null) oidor.parar(); }
    @Override public void onRequestPermissionsResult(int q, String[] p, int[] r) { super.onRequestPermissionsResult(q, p, r); if (q == PIDE_ECO && microfono != null) { PermissionRequest m = microfono; microfono = null; if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) m.grant(m.getResources()); else m.deny(); } if (q == Oidor.PIDE_MICRO && oidor != null) oidor.permiso(r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED); }
    @Override protected void onDestroy() { cerrarPuerta(); if (aparatos != null) ((AudioManager) getSystemService(AUDIO_SERVICE)).unregisterAudioDeviceCallback(aparatos); if (visible.get() == this) visible.clear(); marco.removeView(web); web.destroy(); web = null; super.onDestroy(); }
    /** Desde Android 16 el botón atrás ya no pasa por onBackPressed: llega por el despachador (API 33 en adelante). */
    @SuppressWarnings("deprecation") @Override public void onBackPressed() { atras(); }
    private void atras() { if (lista) emitir("atras", null); else moveTaskToBack(true); }

    // ---- Una página que la persona pidió ----
    /** Baja una sola página, la que la persona compartió o escribió, como lo haría su navegador: sin cookies, sin seguir enlaces y sin tocar la red de la casa. */
    private void traerPagina(String u0) {
        new Thread(() -> {
            HttpURLConnection c = null; try {
                String u = u0; for (int i = 0; ; i++) {
                    URL x = new URL(u); if (!"https".equals(x.getProtocol()) || i > 5) throw new IOException("direccion"); for (InetAddress a : InetAddress.getAllByName(x.getHost())) if (a.isSiteLocalAddress() || a.isLoopbackAddress() || a.isLinkLocalAddress() || a.isAnyLocalAddress() || (a.getAddress()[0] & 0xfe) == 0xfc) throw new IOException("red propia");
                    c = (HttpURLConnection) x.openConnection(); c.setInstanceFollowRedirects(false); c.setConnectTimeout(15000); c.setReadTimeout(20000); c.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android) LikeBook (reader app)"); c.setRequestProperty("Accept", "text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.5"); c.setRequestProperty("Accept-Language", Locale.getDefault().toLanguageTag());
                    int r = c.getResponseCode(); if (r >= 300 && r < 400 && c.getHeaderField("Location") != null) { u = new URL(x, c.getHeaderField("Location")).toString(); c.disconnect(); continue; } if (r != 200) throw new IOException("respuesta " + r); break;
                }
                String t = String.valueOf(c.getContentType()).toLowerCase(Locale.ROOT); boolean pdf = t.contains("pdf"); if (!pdf && !t.contains("html") && !t.contains("text/")) throw new IOException("tipo"); File d = recibidos(); if (!d.isDirectory() && !d.mkdirs()) throw new IOException("carpeta"); File f = File.createTempFile("pagina", pdf ? ".pdf" : ".html", d);
                try (InputStream in = c.getInputStream(); FileOutputStream s = new FileOutputStream(f)) {
                    if (pdf) { byte[] b = new byte[65536]; long total = 0; for (int n; (n = in.read(b)) > 0; ) { if ((total += n) > 60_000_000) throw new IOException("grande"); s.write(b, 0, n); } }
                    else { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[65536]; for (int n; (n = in.read(b)) > 0; ) { if (o.size() + n > 8_000_000) throw new IOException("grande"); o.write(b, 0, n); } java.util.regex.Matcher m = java.util.regex.Pattern.compile("charset\\s*=\\s*[\"']?([\\w-]+)").matcher(t + " " + new String(o.toByteArray(), 0, Math.min(o.size(), 2048), StandardCharsets.ISO_8859_1)); java.nio.charset.Charset ju = StandardCharsets.UTF_8; if (m.find()) try { ju = java.nio.charset.Charset.forName(m.group(1)); } catch (IllegalArgumentException e) { /* un nombre raro: casi siempre es UTF-8 */ } s.write(("<!--likebook " + u.replaceAll("[\\s>]", "") + "-->" + new String(o.toByteArray(), ju)).getBytes(StandardCharsets.UTF_8)); }
                }
                String n = pdf ? new URL(u).getPath().replaceAll(".*/", "") : "Pagina.html"; synchronized (entradas) { entradas.add(new Recibido(f, n.isEmpty() ? "Pagina.pdf" : n)); } runOnUiThread(this::entregar);
            } catch (IOException | SecurityException e) { try { emitir("pagina-no", new JSONObject().put("u", u0)); } catch (JSONException y) { throw new IllegalStateException(y); } }
            finally { if (c != null) c.disconnect(); }
        }).start();
    }

    // ---- Recibir de otro equipo ----
    private File recibidos() { return new File(getCacheDir(), "recibidos"); }
    /** Abre la puerta en la red de la casa y le cuenta a la página la dirección; sin red, le cuenta que no hay. */
    private void abrirPuerta() {
        cerrarPuerta(); new Thread(() -> {
            String u = "", x = ""; try (InputStream in = getAssets().open("recibir.html")) { Recibidor r = new Recibidor(recibidos(), new String(todo(in), StandardCharsets.UTF_8), (f, n) -> { synchronized (entradas) { entradas.add(new Recibido(f, n)); } runOnUiThread(this::entregar); }); runOnUiThread(() -> { cerrarPuerta(); if (web == null) { r.cerrar(); return; } recibidor = r; vecinos.anunciar((tele ? "Tele " : "") + Build.MODEL, r.puerto()); }); u = r.direccion(); x = r.numero; } catch (IOException e) { /* sin wifi ni cable: la página lo explica */ }
            try { emitir("puerta", new JSONObject().put("u", u).put("x", x)); } catch (JSONException e) { throw new IllegalStateException(e); }
        }).start();
    }
    /** Al salir del código la puerta espera un minuto: si mandaron varios libros, alcanzan a llegar todos. */
    private final Runnable cierre = this::cerrarPuerta;
    private void cerrarPuerta() { vecinos.callar(); if (recibidor != null) { recibidor.cerrar(); recibidor = null; } }

    /** En la TV: el botón OK llega a la página como Enter, y los de reproducir y saltar manejan al narrador. */
    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        if (!tele) return super.dispatchKeyEvent(e); int k = e.getKeyCode();
        if (k == KeyEvent.KEYCODE_DPAD_CENTER || k == KeyEvent.KEYCODE_BUTTON_A) return super.dispatchKeyEvent(new KeyEvent(e.getDownTime(), e.getEventTime(), e.getAction(), KeyEvent.KEYCODE_ENTER, e.getRepeatCount()));
        String t = k == KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE || k == KeyEvent.KEYCODE_HEADSETHOOK ? "cambia" : k == KeyEvent.KEYCODE_MEDIA_PLAY ? "suena" : k == KeyEvent.KEYCODE_MEDIA_PAUSE || k == KeyEvent.KEYCODE_MEDIA_STOP ? "calla" : k == KeyEvent.KEYCODE_MEDIA_NEXT || k == KeyEvent.KEYCODE_MEDIA_FAST_FORWARD ? "sigue" : k == KeyEvent.KEYCODE_MEDIA_PREVIOUS || k == KeyEvent.KEYCODE_MEDIA_REWIND ? "antes" : null;
        if (t == null || !leyendo) return super.dispatchKeyEvent(e);
        if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0) try { encender(); emitir("medio", new JSONObject().put("t", t)); } catch (JSONException x) { throw new IllegalStateException(x); } return true;
    }

    /** Leyendo, las teclas de volumen pasan la hoja; si el narrador está hablando, vuelven a ser volumen. */
    @Override public boolean onKeyDown(int k, KeyEvent e) {
        if ((k == KeyEvent.KEYCODE_VOLUME_DOWN || k == KeyEvent.KEYCODE_VOLUME_UP) && leyendo && teclas && !Narrador.suena()) { if (e.getRepeatCount() == 0) try { encender(); emitir("tecla", new JSONObject().put("d", k == KeyEvent.KEYCODE_VOLUME_DOWN ? 1 : -1)); } catch (JSONException x) { throw new IllegalStateException(x); } return true; }
        return super.onKeyDown(k, e);
    }
    @Override public boolean onKeyUp(int k, KeyEvent e) { return (k == KeyEvent.KEYCODE_VOLUME_DOWN || k == KeyEvent.KEYCODE_VOLUME_UP) && leyendo && teclas && !Narrador.suena() || super.onKeyUp(k, e); }

    /** Leyendo, la pantalla no se apaga; si nadie toca nada en diez minutos, sí. */
    private final Runnable apagar = this::apagar;
    /** En la TV, mientras el narrador habla, la pantalla sigue: se está siguiendo la historia desde el sofá. */
    private void apagar() { if (tele && leyendo && Narrador.suena()) mano.postDelayed(apagar, PANTALLA); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }
    private void encender() { mano.removeCallbacks(apagar); if (leyendo) { getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); mano.postDelayed(apagar, PANTALLA); } else apagar.run(); }
    @Override public void onUserInteraction() { super.onUserInteraction(); if (leyendo) encender(); }

    @SuppressWarnings("deprecation")
    private void tema(JSONObject o) {
        int c; try { c = Color.parseColor(o.optString("c")); } catch (IllegalArgumentException e) { return; } marco.setBackgroundColor(c); boolean oscuro = o.optBoolean("oscuro"); int luz = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | (Build.VERSION.SDK_INT >= 26 ? View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0); getWindow().getDecorView().setSystemUiVisibility(oscuro ? 0 : luz);
        if (Build.VERSION.SDK_INT < 35) { getWindow().setStatusBarColor(Build.VERSION.SDK_INT >= 23 || oscuro ? c : Color.BLACK); getWindow().setNavigationBarColor(Build.VERSION.SDK_INT >= 26 || oscuro ? c : Color.BLACK); }
    }
    private void vibrar(JSONArray p) {
        Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE); if (p == null || v == null || !v.hasVibrator()) return; long[] l = new long[Math.min(8, p.length())]; for (int i = 0; i < l.length; i++) l[i] = Math.max(0, Math.min(400, p.optLong(i)));
        if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(l, -1)); else viejo(v, l);
    }
    @SuppressWarnings("deprecation") private static void viejo(Vibrator v, long[] l) { v.vibrate(l, -1); }
    private boolean abrir(Intent x) { try { startActivity(x.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return true; } catch (ActivityNotFoundException | SecurityException e) { return false; } }

    // ---- La página ----
    private final class Cliente extends WebViewClient {
        /** Si al sistema le falta memoria y cierra la página, se abre otra vez en vez de cerrarse la app. El lugar del libro ya está guardado. */
        @android.annotation.TargetApi(26) @Override public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) { if (v != web) return true; lista = false; ((android.view.ViewGroup) v.getParent()).removeView(v); v.destroy(); recreate(); return true; }
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl(); if (!HOST.equals(u.getHost())) return null; String p = String.valueOf(u.getPath());
            if (p.startsWith("/entrada/")) return entrada(p.substring(9));
            if (!p.equals("/index.html") && !p.equals("/")) return nada();
            try (InputStream in = getAssets().open("index.html")) {
                String puente = "<script>(()=>{const n=window.LBNativo,k='" + clave + "';window.LB_TV=" + tele + ";window.LB_LECTOR=" + conLector() + ";window.LB_ESCALA=" + String.format(Locale.US, "%.2f", getResources().getConfiguration().fontScale) + ";window.LBAndroid={orden:(j)=>n.orden(k,j),pedazo:(b)=>n.pedazo(k,b)}})()</script>";
                String h = new String(todo(in), StandardCharsets.UTF_8).replaceFirst("<head>", "<head>" + java.util.regex.Matcher.quoteReplacement(puente)); return new WebResourceResponse("text/html", "utf-8", new ByteArrayInputStream(h.getBytes(StandardCharsets.UTF_8)));
            } catch (IOException e) { throw new IllegalStateException(e); }
        }
        /** ¿Hay un lector de pantalla prendido, como TalkBack? Solo se usa para acomodar la app. */
        private boolean conLector() { android.view.accessibility.AccessibilityManager m = (android.view.accessibility.AccessibilityManager) getSystemService(ACCESSIBILITY_SERVICE); return m != null && m.isEnabled() && m.isTouchExplorationEnabled(); }
        private WebResourceResponse nada() { return new WebResourceResponse("text/plain", "utf-8", 404, "No existe", Collections.emptyMap(), new ByteArrayInputStream(new byte[0])); }
        private WebResourceResponse entrada(String id) {
            Object o; try { synchronized (entradas) { o = entradas.get(Integer.parseInt(id)); } } catch (NumberFormatException | IndexOutOfBoundsException e) { return nada(); }
            try { InputStream in = o instanceof Uri ? getContentResolver().openInputStream((Uri) o) : o instanceof Recibido ? new FileInputStream(((Recibido) o).f) : new ByteArrayInputStream(((String) o).getBytes(StandardCharsets.UTF_8)); return in == null ? nada() : new WebResourceResponse("application/octet-stream", null, in); } catch (IOException | SecurityException e) { return nada(); }
        }
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { if (HOST.equals(r.getUrl().getHost()) || !r.isForMainFrame()) return false; if ("https".equals(r.getUrl().getScheme())) abrir(new Intent(Intent.ACTION_VIEW, r.getUrl())); return true; }
    }
    private static byte[] todo(InputStream in) throws IOException { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[65536]; for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n); return o.toByteArray(); }
    private PermissionRequest microfono; private File foto;
    private final class Cromo extends WebChromeClient {
        /** Solo el micrófono y solo para la propia app: es para oírse al aprender a pronunciar. */
        @Override public void onPermissionRequest(PermissionRequest r) {
            String[] q = r.getResources(); if (!HOST.equals(r.getOrigin().getHost()) || q.length != 1 || !PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(q[0])) { r.deny(); return; }
            if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { r.grant(q); return; }
            if (microfono != null) microfono.deny(); microfono = r; requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, PIDE_ECO);
        }
        @Override public void onPermissionRequestCanceled(PermissionRequest r) { if (microfono == r) microfono = null; }
        @SuppressWarnings("deprecation") @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
            if (eleccion != null) eleccion.onReceiveValue(null); eleccion = c;
            // La cámara del celular toma la foto y la deja en un archivo nuestro: así no hay que pedir permiso de cámara ni de ver las fotos.
            if (p.isCaptureEnabled()) try { foto = Compartidos.nuevaFoto(MainActivity.this); Uri u = Compartidos.de(MainActivity.this, foto); Intent y = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, u).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION); y.setClipData(ClipData.newRawUri(null, u)); startActivityForResult(y, PIDE_FOTO); return true; } catch (ActivityNotFoundException | SecurityException | IOException e) { foto = null; }
            Intent x = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
            try { startActivityForResult(x, PIDE_ARCHIVO); return true; } catch (ActivityNotFoundException e) { eleccion = null; return false; }
        }
    }
    @SuppressWarnings("deprecation")
    @Override protected void onActivityResult(int q, int r, Intent d) {
        if ((q != PIDE_ARCHIVO && q != PIDE_FOTO) || eleccion == null) return; List<Uri> l = new ArrayList<>();
        if (q == PIDE_FOTO) { if (r == RESULT_OK && foto != null && foto.length() > 0) l.add(Compartidos.de(this, foto)); foto = null; } else
        if (r == RESULT_OK && d != null) { ClipData c = d.getClipData(); if (c != null) for (int j = 0; j < c.getItemCount(); j++) l.add(c.getItemAt(j).getUri()); else if (d.getData() != null) l.add(d.getData()); }
        eleccion.onReceiveValue(l.isEmpty() ? null : l.toArray(new Uri[0])); eleccion = null;
    }

    /** Lo que la página puede pedir. Corre en un hilo aparte: lo visual pasa por runOnUiThread. */
    private final class Puente {
        private void revisar(String k) { if (!clave.equals(k)) throw new SecurityException("puente"); }
        @JavascriptInterface public void orden(String k, String j) throws JSONException {
            revisar(k); JSONObject o = new JSONObject(j); String q = o.optString("o"); if (q.equals("archivo-ini")) { empezar(o.optString("n"), o.optString("t")); return; } if (q.equals("archivo-fin")) { terminar(); return; }
            runOnUiThread(() -> {
                switch (q) {
                    case "listo": lista = true; Narrador.voces(MainActivity.this); escucharAparatos(); decirFuera(); entregar(); return;
                    case "tema": tema(o); return;
                    case "leyendo": leyendo = o.optBoolean("si"); teclas = o.optBoolean("teclas"); encender(); return;
                    case "idioma": Idioma.poner(MainActivity.this, o.optString("v")); return;
                    case "voces": Narrador.voces(MainActivity.this); return;
                    case "hablar": case "acompanar": case "callar": Narrador.orden(MainActivity.this, o); return;
                    case "avisos": if (Build.VERSION.SDK_INT >= 33 && !preguntoAvisos && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) { preguntoAvisos = true; requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, PIDE_AVISOS); } return;
                    case "recibir": mano.removeCallbacks(cierre); if (o.optBoolean("si")) abrirPuerta(); else mano.postDelayed(cierre, 60000); return;
                    case "vecinos": if (!o.optBoolean("si")) { vecinos.parar(); return; } vecinos.buscar((l) -> { JSONArray a = new JSONArray(); for (Vecinos.Vecino v : l) a.put(v.nombre); try { emitir("vecinos", new JSONObject().put("l", a)); } catch (JSONException e) { throw new IllegalStateException(e); } }); return;
                    case "destino": destino = vecinos.cual(o.optString("n")); numero = o.optString("x").replaceAll("\\D", ""); return;
                    case "dictar": if (!o.optBoolean("si")) { if (oidor != null) oidor.parar(); return; } if (oidor == null) oidor = new Oidor(MainActivity.this); oidor.empezar(o.optString("l")); return;
                    case "pagina": traerPagina(o.optString("u")); return;
                    case "teclado": ((InputMethodManager) getSystemService(INPUT_METHOD_SERVICE)).showSoftInput(web, 0); return;
                    case "vibra": vibrar(o.optJSONArray("p")); return;
                    case "mandar": abrir(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, o.optString("x")), null)); return;
                    case "hermana": { String a = o.optString("a"); if (!a.matches("[\\w/-]{0,60200}")) return; if (!abrir(new Intent(Intent.ACTION_VIEW, Uri.parse("likemusic://" + a)).setPackage("com.likemusic.app"))) abrir(new Intent(Intent.ACTION_VIEW, Uri.parse("https://juanfeliperico369-stack.github.io/Like-Music/" + (a.isEmpty() ? "" : "#/" + a)))); return; }
                    case "afuera": moveTaskToBack(true); return;
                    case "ajustes-voz": if (!abrir(new Intent("com.android.settings.TTS_SETTINGS"))) abrir(new Intent(android.provider.Settings.ACTION_SETTINGS)); return;
                    default:
                }
            });
        }
        /** Un pedazo del archivo que se va a compartir. */
        @JavascriptInterface public void pedazo(String k, String b) { revisar(k); try { if (escribe != null) escribe.write(Base64.decode(b, Base64.DEFAULT)); } catch (IOException e) { soltar(); } }
        private void empezar(String n, String t) { soltar(); try { File d = Compartidos.carpeta(MainActivity.this); File[] viejos = d.listFiles(); if (viejos != null) for (File f : viejos) f.delete(); escrito = new File(d, n.replaceAll("[^\\w.-]", "_")); escribe = new FileOutputStream(escrito); tipoEscrito = t; } catch (IOException e) { soltar(); } }
        private void terminar() {
            boolean bien = escribe != null; soltar(); File f = escrito; if (!bien || f == null) { try { emitir("aviso", new JSONObject().put("t", Idioma.texto(MainActivity.this, R.string.sin_espacio))); } catch (JSONException e) { throw new IllegalStateException(e); } return; } Uri u = Compartidos.de(MainActivity.this, f);
            Intent x = new Intent(Intent.ACTION_SEND).setType(tipoEscrito).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); x.setClipData(ClipData.newRawUri(null, u)); runOnUiThread(() -> { Vecinos.Vecino v = destino; destino = null; if (v == null) { abrir(Intent.createChooser(x, null).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)); return; } String num = numero; new Thread(() -> { int r = Recibidor.mandar(v.donde, v.puerto, num, f, f.getName()); try { emitir("mandado", new JSONObject().put("r", r).put("n", v.nombre)); } catch (JSONException e) { throw new IllegalStateException(e); } }).start(); });
        }
        private void soltar() { try { if (escribe != null) escribe.close(); } catch (IOException e) { /* ya estaba cerrado */ } escribe = null; }
    }
}
