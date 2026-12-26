package com.onezero.libros;

import android.content.Context;
import android.net.nsd.NsdManager;
import android.net.nsd.NsdServiceInfo;
import android.os.Handler;
import android.os.Looper;
import java.net.InetAddress;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;

/**
 * Encuentra otros equipos con Like Libros en la misma red, para pasar un libro sin cuenta ni internet.
 * El que recibe se anuncia solo mientras tiene la puerta abierta; el que manda busca solo mientras su hoja está abierta. Todo corre en el hilo de la pantalla.
 */
final class Vecinos {
    interface Cambio { void lista(List<Vecino> l); }
    static final class Vecino { final String nombre; final InetAddress donde; final int puerto; Vecino(String n, InetAddress d, int p) { nombre = n; donde = d; puerto = p; } }
    private static final String TIPO = "_likelibros._tcp";
    private final NsdManager red; private final Handler mano = new Handler(Looper.getMainLooper()); private final List<Vecino> lista = new ArrayList<>(); private final ArrayDeque<NsdServiceInfo> cola = new ArrayDeque<>();
    private NsdManager.RegistrationListener anuncio; private NsdManager.DiscoveryListener busca; private Cambio cambio; private boolean ocupado; private int vuelta;

    Vecinos(Context c) { red = (NsdManager) c.getSystemService(Context.NSD_SERVICE); }

    void anunciar(String nombre, int puerto) {
        callar(); if (red == null) return; NsdServiceInfo s = new NsdServiceInfo(); s.setServiceName(nombre); s.setServiceType(TIPO); s.setPort(puerto);
        anuncio = new NsdManager.RegistrationListener() {
            @Override public void onRegistrationFailed(NsdServiceInfo x, int e) { } @Override public void onUnregistrationFailed(NsdServiceInfo x, int e) { } @Override public void onServiceRegistered(NsdServiceInfo x) { } @Override public void onServiceUnregistered(NsdServiceInfo x) { }
        };
        try { red.registerService(s, NsdManager.PROTOCOL_DNS_SD, anuncio); } catch (RuntimeException e) { anuncio = null; } // queda el código en la pantalla
    }
    void callar() { if (anuncio != null) try { red.unregisterService(anuncio); } catch (IllegalArgumentException e) { /* no alcanzó a anunciarse */ } anuncio = null; }

    void buscar(Cambio c) {
        parar(); cambio = c; if (red == null) return; final int yo = vuelta;
        busca = new NsdManager.DiscoveryListener() {
            @Override public void onStartDiscoveryFailed(String t, int e) { mano.post(() -> { if (yo == vuelta) busca = null; }); } @Override public void onStopDiscoveryFailed(String t, int e) { } @Override public void onDiscoveryStarted(String t) { } @Override public void onDiscoveryStopped(String t) { }
            @Override public void onServiceFound(NsdServiceInfo s) { mano.post(() -> { if (yo != vuelta) return; cola.add(s); siguiente(yo); }); }
            @Override public void onServiceLost(NsdServiceInfo s) { mano.post(() -> { if (yo != vuelta) return; if (lista.removeIf(v -> v.nombre.equals(s.getServiceName()))) avisar(); }); }
        };
        try { red.discoverServices(TIPO, NsdManager.PROTOCOL_DNS_SD, busca); } catch (RuntimeException e) { busca = null; }
    }
    void parar() { vuelta++; if (busca != null) try { red.stopServiceDiscovery(busca); } catch (IllegalArgumentException e) { /* no alcanzó a empezar */ } busca = null; cambio = null; lista.clear(); cola.clear(); ocupado = false; }
    Vecino cual(String n) { for (Vecino v : lista) if (v.nombre.equals(n)) return v; return null; }
    private void avisar() { if (cambio != null) cambio.lista(new ArrayList<>(lista)); }

    /** Android averigua la dirección de un equipo a la vez: los demás esperan en la cola. */
    @SuppressWarnings("deprecation")
    private void siguiente(int yo) {
        if (ocupado || cola.isEmpty()) return; ocupado = true;
        try { red.resolveService(cola.poll(), new NsdManager.ResolveListener() {
            @Override public void onResolveFailed(NsdServiceInfo s, int e) { mano.post(() -> { if (yo != vuelta) return; ocupado = false; siguiente(yo); }); }
            @Override public void onServiceResolved(NsdServiceInfo s) { InetAddress d = s.getHost(); mano.post(() -> { if (yo != vuelta) return; ocupado = false; if (d != null && !d.equals(Recibidor.casa())) { lista.removeIf(v -> v.nombre.equals(s.getServiceName())); lista.add(new Vecino(s.getServiceName(), d, s.getPort())); avisar(); } siguiente(yo); }); }
        }); } catch (RuntimeException e) { ocupado = false; }
    }
}
