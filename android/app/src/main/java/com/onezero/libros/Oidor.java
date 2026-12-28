package com.onezero.libros;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import java.util.ArrayList;
import org.json.JSONException;
import org.json.JSONObject;

/** El dictado: escucha con el reconocedor del celular y le cuenta a la página lo que oyó. No guarda audio. */
final class Oidor implements RecognitionListener {
    static final int PIDE_MICRO = 3;
    /** Sin oír nada por este rato, se calla solo: cuida la batería. */
    private static final long SILENCIO = 2 * 60 * 1000L;
    private final Activity a; private final Handler mano = new Handler(Looper.getMainLooper()); private final Runnable otra = this::escuchar;
    private SpeechRecognizer r; private String lengua = "es-CO"; private boolean si, aqui; private long oyo; private int ocupado;

    Oidor(Activity a) { this.a = a; aqui = Build.VERSION.SDK_INT >= 31; }

    void empezar(String l) {
        if (l.matches("[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*")) lengua = l; si = true; ocupado = 0; oyo = SystemClock.elapsedRealtime();
        if (a.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) { a.requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, PIDE_MICRO); return; } escuchar();
    }
    void permiso(boolean dado) { if (!si) return; if (dado) escuchar(); else fallo("permiso"); }
    void parar() { si = false; mano.removeCallbacks(otra); soltar(); }

    private void soltar() { SpeechRecognizer v = r; r = null; if (v != null) try { v.cancel(); v.destroy(); } catch (RuntimeException e) { /* el servicio ya se había ido */ } }
    private void escuchar() {
        if (!si) return; if (SystemClock.elapsedRealtime() - oyo > SILENCIO) { contar("quieto", ""); parar(); return; }
        if (r == null) {
            aqui = aqui && Build.VERSION.SDK_INT >= 31 && SpeechRecognizer.isOnDeviceRecognitionAvailable(a);
            if (aqui && Build.VERSION.SDK_INT >= 31) r = SpeechRecognizer.createOnDeviceSpeechRecognizer(a); else if (SpeechRecognizer.isRecognitionAvailable(a)) r = SpeechRecognizer.createSpeechRecognizer(a); else { fallo("nada"); return; }
            r.setRecognitionListener(this);
        }
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM).putExtra(RecognizerIntent.EXTRA_LANGUAGE, lengua).putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true).putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1).putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, a.getPackageName());
        if (Build.VERSION.SDK_INT >= 33) i.putExtra(RecognizerIntent.EXTRA_SEGMENTED_SESSION, RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS).putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 2500);
        try { r.startListening(i); } catch (RuntimeException e) { fallo("nada"); }
    }
    private void seguir(long espera) { mano.removeCallbacks(otra); if (si) mano.postDelayed(otra, espera); }
    private void fallo(String t) { contar("fallo", t); parar(); }
    private void contar(String que, String t) { try { MainActivity.emitir("dictado", new JSONObject().put("que", que).put("t", t)); } catch (JSONException e) { throw new IllegalStateException(e); } }
    private void decir(String que, Bundle b) { ArrayList<String> l = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION); if (l == null || l.isEmpty() || l.get(0).trim().isEmpty()) return; oyo = SystemClock.elapsedRealtime(); ocupado = 0; contar(que, l.get(0)); }

    @Override public void onPartialResults(Bundle b) { if (si) decir("parcial", b); }
    @Override public void onResults(Bundle b) { if (!si) return; decir("texto", b); seguir(60); }
    @Override public void onSegmentResults(Bundle b) { if (si) decir("texto", b); }
    @Override public void onEndOfSegmentedSession() { seguir(60); }
    @Override public void onError(int e) {
        if (!si) return;
        switch (e) {
            case SpeechRecognizer.ERROR_NO_MATCH: case SpeechRecognizer.ERROR_SPEECH_TIMEOUT: seguir(150); return;
            case SpeechRecognizer.ERROR_RECOGNIZER_BUSY: case SpeechRecognizer.ERROR_CLIENT: case 11: if (++ocupado > 5) { fallo("nada"); return; } soltar(); seguir(500); return; // 11: el servicio se cayó
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS: fallo("permiso"); return;
            case 12: case 13: if (aqui) { aqui = false; soltar(); seguir(80); } else fallo("lengua"); return; // la lengua no está en el equipo: prueba con el otro
            case SpeechRecognizer.ERROR_NETWORK: case SpeechRecognizer.ERROR_NETWORK_TIMEOUT: fallo("red"); return;
            default: fallo("nada");
        }
    }
    @Override public void onReadyForSpeech(Bundle b) { } @Override public void onBeginningOfSpeech() { } @Override public void onRmsChanged(float v) { } @Override public void onBufferReceived(byte[] b) { } @Override public void onEndOfSpeech() { } @Override public void onEvent(int t, Bundle b) { }
}
