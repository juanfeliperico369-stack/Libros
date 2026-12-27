package com.onezero.libros;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** El narrador: dice la cola de frases y sigue con la pantalla apagada, con sus botones en el aviso, en los audífonos y en el reloj. */
public final class Narrador extends Service {
    private static final int AVISO = 7; private static final int ADELANTE = 3;
    private static final String CANAL = "narrador";
    private static TextToSpeech tts; private static boolean lista, pidioVoces; private static Narrador vivo;
    private static JSONObject pendiente;

    private final Handler mano = new Handler(Looper.getMainLooper());
    private final List<JSONObject> cola = new ArrayList<>();
    private int va, puesto, turno; private boolean suena, enPrimer, compania; private String titulo = "", autor = "";
    private MediaSession sesion; private AudioManager audio; private AudioFocusRequest foco; private PowerManager.WakeLock despierto; private boolean vuelve;
    private final BroadcastReceiver audifonos = new BroadcastReceiver() { @Override public void onReceive(Context c, Intent x) { if (suena) pausar(true); } };

    private static void contar(String que, JSONObject o) { try { MainActivity.emitir("voz", (o == null ? new JSONObject() : o).put("que", que)); } catch (JSONException e) { throw new IllegalStateException(e); } }
    private static JSONObject obj(String k, Object v) { try { return new JSONObject().put(k, v); } catch (JSONException e) { throw new IllegalStateException(e); } }

    /** El motor de voz se comparte: lo usan la lista de voces y el servicio. */
    private static void motor(Context c) {
        if (tts != null) return;
        tts = new TextToSpeech(c.getApplicationContext(), estado -> new Handler(Looper.getMainLooper()).post(() -> {
            lista = estado == TextToSpeech.SUCCESS;
            if (!lista) { tts = null; contar("fallo", null); return; }
            if (pidioVoces) voces(c);
            if (vivo != null) vivo.alEstarLista();
        }));
    }
    static boolean suena() { return vivo != null && vivo.suena; }
    static void voces(Context c) {
        pidioVoces = true; motor(c); if (!lista) return; JSONArray l = new JSONArray(); Locale mio = Idioma.local(c);
        try {
            Set<Voice> v = tts.getVoices();
            if (v != null) for (Voice x : v) {
                if (x == null || x.getLocale() == null || (x.getFeatures() != null && x.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED))) continue;
                Locale q = x.getLocale(); String pais = q.getDisplayCountry(mio); boolean cerca = "CO".equals(q.getCountry()) || "US".equals(q.getCountry()) && "es".equals(q.getLanguage()) || "419".equals(q.getCountry()) || "MX".equals(q.getCountry());
                l.put(new JSONObject().put("id", x.getName()).put("n", (pais.isEmpty() ? q.getDisplayLanguage(mio) : pais) + " · " + x.getName().replaceFirst("^[a-z]{2,3}[-_][A-Za-z]{2,3}[-_]x[-_]", "").replaceFirst("[-_](local|network)$", "")).put("l", q.getLanguage()).put("red", x.isNetworkConnectionRequired()).put("co", cerca ? 1 : 0));
            }
        } catch (JSONException | RuntimeException e) { /* algunos motores fallan al listar: queda la voz de fábrica */ }
        contar("voces", obj("l", l));
    }

    /** Órdenes de la página: hablar y callar. */
    static void orden(Context c, JSONObject o) {
        if ("callar".equals(o.optString("o"))) { pendiente = null; if (vivo != null) { if (o.optInt("deja") == 1) vivo.pausar(false); else vivo.cerrar(); } return; }
        if (vivo != null) { vivo.recibir(o); return; }
        pendiente = o; Intent x = new Intent(c, Narrador.class); if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(x); else c.startService(x);
    }

    @Override public IBinder onBind(Intent x) { return null; }
    @Override public void onCreate() {
        super.onCreate(); vivo = this; audio = (AudioManager) getSystemService(AUDIO_SERVICE);
        despierto = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "likelibros:narrador"); despierto.setReferenceCounted(false);
        if (Build.VERSION.SDK_INT >= 26) { NotificationChannel n = new NotificationChannel(CANAL, Idioma.texto(this, R.string.canal), NotificationManager.IMPORTANCE_LOW); n.setShowBadge(false); getSystemService(NotificationManager.class).createNotificationChannel(n); }
        sesion = new MediaSession(this, getString(R.string.app)); sesion.setCallback(new MediaSession.Callback() {
            @Override public void onPlay() { seguir(); } @Override public void onPause() { pausar(true); } @Override public void onStop() { pausar(true); }
            @Override public void onSkipToNext() { contar("salta", obj("n", 1)); } @Override public void onSkipToPrevious() { contar("salta", obj("n", -1)); }
        });
        sesion.setActive(true); registerReceiver(audifonos, new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY));
    }
    @Override public int onStartCommand(Intent x, int f, int id) {
        String a = x == null ? null : x.getAction(); primerPlano();
        if (a != null) switch (a) { case "pausar": pausar(true); break; case "seguir": seguir(); break; case "antes": contar("salta", obj("n", -1)); break; case "otra": contar("salta", obj("n", 1)); break; case "cerrar": cerrar(); contar("pausa", null); break; default: }
        else if (pendiente != null) { JSONObject o = pendiente; pendiente = null; recibir(o); } else if (cola.isEmpty() && !compania) cerrar();
        return START_NOT_STICKY;
    }
    @Override public void onTaskRemoved(Intent x) { cerrar(); }
    @Override public void onDestroy() { suena = false; turno++; if (tts != null && lista) tts.stop(); unregisterReceiver(audifonos); soltarFoco(); if (despierto.isHeld()) despierto.release(); sesion.release(); if (vivo == this) vivo = null; super.onDestroy(); }

    /** Con una voz de la casa habla la página: el servicio pone el aviso, el turno del sonido y el permiso de seguir con la pantalla apagada. */
    private void acompanar(JSONObject o) { con = o.optBoolean("con"); compania = true; cola.clear(); turno++; if (tts != null && lista) tts.stop(); titulo = o.optString("titulo"); autor = o.optString("autor"); seguir(); }
    private void recibir(JSONObject o) {
        if ("acompanar".equals(o.optString("o"))) { acompanar(o); return; } if (o.optBoolean("nueva")) { compania = false; con = o.optBoolean("con"); }
        JSONArray p = o.optJSONArray("p"); if (p == null) return; titulo = o.optString("titulo"); autor = o.optString("autor");
        if (o.optBoolean("nueva")) { cola.clear(); va = 0; for (int i = 0; i < p.length(); i++) cola.add(p.optJSONObject(i)); seguir(); }
        else { for (int i = 0; i < p.length(); i++) cola.add(p.optJSONObject(i)); if (suena) llenar(); }
    }
    private void alEstarLista() {
        oye = true;
        tts.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { mano.post(() -> empieza(id)); }
            @Override public void onDone(String id) { mano.post(() -> acaba(id)); }
            @SuppressWarnings("deprecation") @Override public void onError(String id) { mano.post(() -> fallo(id)); }
            @Override public void onError(String id, int e) { mano.post(() -> fallo(id)); }
            @Override public void onRangeStart(String id, int a, int z, int cuadro) { mano.post(() -> { int i = cual(id); if (i < 0 || !suena) return; try { contar("palabra", new JSONObject().put("i", cola.get(i).optInt("i")).put("a", a).put("z", z)); } catch (JSONException e) { throw new IllegalStateException(e); } }); }
        });
        if (suena) hablar();
    }
    /** El índice de una frase dicha en este turno; -1 si es de una cola vieja o es la pausa. */
    private int cual(String id) { String[] x = id.split("/"); if (x.length != 2 || Integer.parseInt(x[0]) != turno) return -1; int i = Integer.parseInt(x[1]); return i < cola.size() ? i : -1; }
    private void hablar() { turno++; tts.stop(); puesto = va; llenar(); }
    /** Deja unas pocas frases adelantadas en el motor: así no hay huecos y los cambios de voz se oyen pronto. */
    private void llenar() {
        while (lista && suena && puesto < cola.size() && puesto < va + ADELANTE) {
            JSONObject p = cola.get(puesto); String l = p.optString("l", "es"); String voz = p.optString("v"); boolean puesta = false;
            try { if (!voz.isEmpty() && (tts.getVoice() == null || !voz.equals(tts.getVoice().getName()))) { for (Voice x : tts.getVoices()) if (voz.equals(x.getName())) { puesta = tts.setVoice(x) == TextToSpeech.SUCCESS; break; } } else puesta = !voz.isEmpty(); } catch (RuntimeException e) { puesta = false; }
            if (!puesta && tts.setLanguage(new Locale(l)) < TextToSpeech.LANG_AVAILABLE) { suena = false; contar("fallo", null); pintar(); return; }
            tts.setSpeechRate((float) p.optDouble("ritmo", 1)); tts.setPitch((float) p.optDouble("tono", 1));
            if (tts.speak(p.optString("t"), TextToSpeech.QUEUE_ADD, new Bundle(), turno + "/" + puesto) != TextToSpeech.SUCCESS) { suena = false; contar("fallo", null); pintar(); return; }
            tts.playSilentUtterance(Math.max(30, p.optInt("pausa", 200)), TextToSpeech.QUEUE_ADD, turno + "/s/" + puesto); puesto++;
        }
    }
    private void empieza(String id) { int i = cual(id); if (i < 0 || !suena) return; va = i; contar("pedazo", obj("i", cola.get(i).optInt("i"))); llenar(); }
    private void acaba(String id) { int i = cual(id); if (i < 0) return; if (i >= cola.size() - 1) mano.postDelayed(() -> { if (suena && va >= cola.size() - 1 && cual(id) >= 0) { contar("fin", null); cerrar(); } }, 700); }
    private void fallo(String id) { if (cual(id) < 0) return; if (suena) { contar("fallo", null); suena = false; pintar(); } }

    private void seguir() { if (cola.isEmpty() && !compania) { cerrar(); return; } if (!pedirFoco()) { if (compania) contar("pausa", null); return; } boolean antes = suena; suena = true; vuelve = false; despierto.acquire(4 * 3600 * 1000L); primerPlano(); if (!antes) contar("suena", null); if (compania) return; if (tts == null || !lista) motor(this); else if (!oye) alEstarLista(); else hablar(); }
    private boolean oye;
    private void pausar(boolean avisa) { if (!suena && !avisa) { pintar(); return; } suena = false; turno++; if (tts != null && lista) tts.stop(); if (despierto.isHeld()) despierto.release(); if (!vuelve) soltarFoco(); if (avisa) contar("pausa", null); pintar(); if (enPrimer) { if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_DETACH); enPrimer = false; } }
    private void cerrar() { compania = false; suena = false; turno++; if (tts != null && lista) tts.stop(); cola.clear(); if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE); enPrimer = false; ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).cancel(AVISO); stopSelf(); }

    // ---- El turno del sonido ----
    private final AudioManager.OnAudioFocusChangeListener alCambiar = c -> { if (c == AudioManager.AUDIOFOCUS_GAIN) { if (vuelve) seguir(); } else if (suena) { vuelve = c != AudioManager.AUDIOFOCUS_LOSS; pausar(true); } };
    /** con: hay música puesta para leer. Entonces se le pide que baje, no que calle. */
    private boolean con, conF;
    @SuppressWarnings("deprecation") private boolean pedirFoco() {
        int cual = con ? AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK : AudioManager.AUDIOFOCUS_GAIN; if (con != conF) { soltarFoco(); foco = null; conF = con; }
        if (Build.VERSION.SDK_INT >= 26) { if (foco == null) foco = new AudioFocusRequest.Builder(cual).setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()).setWillPauseWhenDucked(true).setOnAudioFocusChangeListener(alCambiar, mano).build(); return audio.requestAudioFocus(foco) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED; }
        return audio.requestAudioFocus(alCambiar, AudioManager.STREAM_MUSIC, cual) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
    }
    @SuppressWarnings("deprecation") private void soltarFoco() { if (Build.VERSION.SDK_INT >= 26) { if (foco != null) audio.abandonAudioFocusRequest(foco); } else audio.abandonAudioFocus(alCambiar); }

    // ---- El aviso ----
    private PendingIntent boton(String a) { Intent x = new Intent(this, Narrador.class).setAction(a); return Build.VERSION.SDK_INT >= 26 && "seguir".equals(a) ? PendingIntent.getForegroundService(this, a.hashCode(), x, PendingIntent.FLAG_IMMUTABLE) : PendingIntent.getService(this, a.hashCode(), x, PendingIntent.FLAG_IMMUTABLE); }
    @SuppressWarnings("deprecation") private Notification aviso() {
        Notification.Builder n = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CANAL) : new Notification.Builder(this);
        return n.setSmallIcon(R.drawable.aviso).setContentTitle(titulo.isEmpty() ? getString(R.string.app) : titulo).setContentText(autor).setOngoing(suena).setVisibility(Notification.VISIBILITY_PUBLIC).setCategory(Notification.CATEGORY_TRANSPORT)
            .setContentIntent(PendingIntent.getActivity(this, 1, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE)).setDeleteIntent(boton("cerrar"))
            .addAction(new Notification.Action.Builder(Icon.createWithResource("android", android.R.drawable.ic_media_previous), Idioma.texto(this, R.string.antes), boton("antes")).build())
            .addAction(suena ? new Notification.Action.Builder(Icon.createWithResource("android", android.R.drawable.ic_media_pause), Idioma.texto(this, R.string.pausar), boton("pausar")).build() : new Notification.Action.Builder(Icon.createWithResource("android", android.R.drawable.ic_media_play), Idioma.texto(this, R.string.seguir), boton("seguir")).build())
            .addAction(new Notification.Action.Builder(Icon.createWithResource("android", android.R.drawable.ic_media_next), Idioma.texto(this, R.string.otra), boton("otra")).build())
            .setStyle(new Notification.MediaStyle().setMediaSession(sesion.getSessionToken()).setShowActionsInCompactView(0, 1, 2)).build();
    }
    private void estado() {
        sesion.setMetadata(new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, titulo).putString(MediaMetadata.METADATA_KEY_ARTIST, autor).build());
        sesion.setPlaybackState(new PlaybackState.Builder().setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_STOP | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS).setState(suena ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, PlaybackState.PLAYBACK_POSITION_UNKNOWN, 1).build());
    }
    private void pintar() { estado(); if (!cola.isEmpty() || compania) ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(AVISO, aviso()); }
    private void primerPlano() {
        estado();
        try { if (Build.VERSION.SDK_INT >= 29) startForeground(AVISO, aviso(), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK); else startForeground(AVISO, aviso()); enPrimer = true; }
        catch (IllegalStateException e) { enPrimer = false; /* Android 12 o más puede negarlo si la app lleva rato atrás: sigue hablando mientras pueda */ }
    }
}
