// Todo se guarda en el equipo (IndexedDB). El libro no sale de aquí.
const NOMBRE = 'libros'; const VERSION = 1; let promesa = null;
function abrir() {
  return promesa ||= new Promise((ok, mal) => {
    const p = indexedDB.open(NOMBRE, VERSION); p.onupgradeneeded = () => { const d = p.result; d.createObjectStore('libros', { keyPath: 'id' }); d.createObjectStore('textos'); d.createObjectStore('imagenes'); d.createObjectStore('notas', { keyPath: 'id' }); d.createObjectStore('dias', { keyPath: 'id' }); d.createObjectStore('varios'); };
    p.onsuccess = () => { p.result.onversionchange = () => p.result.close(); ok(p.result); }; p.onerror = () => { promesa = null; mal(p.error); };
  });
}
async function tx(almacen, modo, fn) { const d = await abrir(); return new Promise((ok, mal) => { const t = d.transaction(almacen, modo); const r = fn(t.objectStore(almacen)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => mal(t.error); }); }
export const db = {
  todas: (a) => tx(a, 'readonly', (s) => s.getAll()), leer: (a, k) => tx(a, 'readonly', (s) => s.get(k)), claves: (a, r) => tx(a, 'readonly', (s) => s.getAllKeys(r)),
  guardar: (a, v, k) => tx(a, 'readwrite', (s) => (k === undefined ? s.put(v) : s.put(v, k))), guardarVarias: (a, vs) => tx(a, 'readwrite', (s) => { for (const v of vs) s.put(v); }), borrar: (a, k) => tx(a, 'readwrite', (s) => s.delete(k)), vaciar: (a) => tx(a, 'readwrite', (s) => s.clear()),
};
