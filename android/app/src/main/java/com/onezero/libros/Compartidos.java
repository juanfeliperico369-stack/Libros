package com.onezero.libros;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;
import java.io.IOException;

/** Presta a otra app una cita o una copia, y solo ese archivo. */
public final class Compartidos extends ContentProvider {
    static File carpeta(Context c) { File d = new File(c.getCacheDir(), "compartidos"); d.mkdirs(); return d; }
    static Uri de(Context c, File f) { return new Uri.Builder().scheme("content").authority(c.getPackageName() + ".compartidos").appendPath(f.getName()).build(); }
    /** Un archivo vacío donde la cámara deja la foto de una página. Es lo único que otra app puede escribir. */
    static File nuevaFoto(Context c) throws IOException { File f = new File(carpeta(c), "foto-" + System.currentTimeMillis() + ".jpg"); if (!f.createNewFile()) throw new IOException("foto"); return f; }
    private File archivo(Uri u) throws FileNotFoundException { String n = u.getLastPathSegment(); if (n == null || n.contains("/") || n.startsWith(".")) throw new FileNotFoundException(); File f = new File(carpeta(getContext()), n); if (!f.isFile()) throw new FileNotFoundException(); return f; }
    @Override public boolean onCreate() { return true; }
    @Override public ParcelFileDescriptor openFile(Uri u, String modo) throws FileNotFoundException { File f = archivo(u); return ParcelFileDescriptor.open(f, modo.contains("w") && f.getName().startsWith("foto-") ? ParcelFileDescriptor.MODE_READ_WRITE | ParcelFileDescriptor.MODE_TRUNCATE : ParcelFileDescriptor.MODE_READ_ONLY); }
    @Override public Cursor query(Uri u, String[] c, String s, String[] a, String o) { try { File f = archivo(u); MatrixCursor m = new MatrixCursor(new String[] { OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE }); m.addRow(new Object[] { f.getName(), f.length() }); return m; } catch (FileNotFoundException e) { return null; } }
    @Override public String getType(Uri u) { String n = String.valueOf(u.getLastPathSegment()); return n.endsWith(".png") ? "image/png" : n.endsWith(".jpg") ? "image/jpeg" : n.endsWith(".json") ? "application/json" : "application/octet-stream"; }
    @Override public Uri insert(Uri u, ContentValues v) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri u, String s, String[] a) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { throw new UnsupportedOperationException(); }
}
