package com.onezero.libros;

import android.content.Context;
import android.content.res.Configuration;
import java.util.Locale;

/** El idioma escogido en la app, para la notificación y los nombres de las voces. Vacío es el del sistema. */
final class Idioma {
    private Idioma() { }
    private static final String TODOS = "es|en|pt|fr|it|de|nl|ca|id";
    static void poner(Context c, String v) { c.getSharedPreferences("idioma", Context.MODE_PRIVATE).edit().putString("v", v.matches(TODOS) ? v : "").apply(); }
    private static String escogido(Context c) { return c.getSharedPreferences("idioma", Context.MODE_PRIVATE).getString("v", ""); }
    static Locale local(Context c) { String v = escogido(c); if (v.isEmpty()) v = new Locale(Locale.getDefault().getLanguage()).toLanguageTag(); return Locale.forLanguageTag(v.matches(TODOS) ? v : "en"); }
    static String texto(Context c, int id) {
        String v = escogido(c); if (v.isEmpty()) return c.getString(id);
        Configuration f = new Configuration(c.getResources().getConfiguration()); f.setLocale(Locale.forLanguageTag(v)); return c.createConfigurationContext(f).getString(id);
    }
}
