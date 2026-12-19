// Escribir la bóveda directo en una carpeta (File System Access: Chrome y Edge de escritorio).
type Dir = FileSystemDirectoryHandle & {
  queryPermission(o: { mode: 'readwrite' }): Promise<PermissionState>;
  requestPermission(o: { mode: 'readwrite' }): Promise<PermissionState>;
};
declare global { interface Window { showDirectoryPicker?: (o?: { mode: 'readwrite' }) => Promise<Dir> } }

export const canPickFolder = () => typeof window !== 'undefined' && 'showDirectoryPicker' in window;

const MANIFEST = '.metodologia.json'; // qué archivos escribió la página, para borrar solo esos

// La carpeta elegida se recuerda en IndexedDB (un handle no cabe en localStorage).
function idb<T>(fn: (s: IDBObjectStore) => IDBRequest<T>, mode: IDBTransactionMode): Promise<T> {
  return new Promise((ok, fail) => {
    const open = indexedDB.open('metodologia', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('kv');
    open.onerror = () => fail(open.error);
    open.onsuccess = () => {
      const r = fn(open.result.transaction('kv', mode).objectStore('kv'));
      r.onsuccess = () => ok(r.result);
      r.onerror = () => fail(r.error);
    };
  });
}
export const savedFolder = () => idb<Dir | undefined>((s) => s.get('vault'), 'readonly').catch(() => undefined);

export async function pickFolder(): Promise<Dir> {
  const dir = await window.showDirectoryPicker!({ mode: 'readwrite' });
  await idb((s) => s.put(dir, 'vault'), 'readwrite');
  return dir;
}

async function walk(dir: FileSystemDirectoryHandle, parts: string[], create: boolean) {
  let d = dir;
  for (const p of parts) d = await d.getDirectoryHandle(p, { create });
  return d;
}

/** Escribe los archivos (rutas con «/») y borra los que la página escribió antes y ya no existen. */
export async function writeVault(dir: Dir, files: Map<string, string>): Promise<{ written: number; removed: number }> {
  if ((await dir.queryPermission({ mode: 'readwrite' })) !== 'granted' && (await dir.requestPermission({ mode: 'readwrite' })) !== 'granted') {
    throw new Error('Sin permiso para escribir en la carpeta.');
  }
  let old: string[] = [];
  try {
    old = JSON.parse(await (await (await dir.getFileHandle(MANIFEST)).getFile()).text());
  } catch { /* primera vez */ }
  for (const [path, text] of files) {
    const parts = path.split('/');
    const file = await (await walk(dir, parts.slice(0, -1), true)).getFileHandle(parts.at(-1)!, { create: true });
    const w = await file.createWritable();
    await w.write(text);
    await w.close();
  }
  let removed = 0;
  for (const path of old.filter((p) => !files.has(p))) {
    const parts = path.split('/');
    try {
      await (await walk(dir, parts.slice(0, -1), false)).removeEntry(parts.at(-1)!);
      removed++;
    } catch { /* ya no estaba */ }
  }
  const m = await (await dir.getFileHandle(MANIFEST, { create: true })).createWritable();
  await m.write(JSON.stringify([...files.keys()]));
  await m.close();
  return { written: files.size, removed };
}
