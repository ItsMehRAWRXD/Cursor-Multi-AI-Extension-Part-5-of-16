/* walkerCache.js  ––  persistent walker results + offline-first preload */
(function(global){
  const DB_NAME    = 'q_walker_cache';
  const STORE_NAME = 'results';
  const VERSION    = 1;
  const MAX_CACHE  = 3; // keep last N scans

  function openDB(){
    return new Promise((resolve,reject)=>{
      try{
        const req = indexedDB.open(DB_NAME, VERSION);
        req.onupgradeneeded = () => { req.result.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true }); };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }catch(e){ reject(e); }
    });
  }

  async function saveCache(files, meta = {}){
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const data = { files, meta, savedAt: Date.now() };
    await store.add(data);
    // evict oldest if > MAX_CACHE
    const all = await store.getAll();
    if(all.length > MAX_CACHE){
      const sorted = all.sort((a,b)=>a.savedAt - b.savedAt);
      const toDelete = sorted.slice(0, all.length - MAX_CACHE);
      for(const entry of toDelete){
        const cur = await store.openCursor();
        // find by savedAt and delete first match
        while(cur){
          if(cur.value && cur.value.savedAt === entry.savedAt){ cur.delete(); break; }
          cur = await cur.continue();
        }
      }
    }
    return new Promise((res)=>{ tx.oncomplete = () => res(true); tx.onerror = () => res(false); });
  }

  async function loadCache(){
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const all = await store.getAll();
    if(!all || !all.length) return null;
    const latest = all.sort((a,b)=>b.savedAt - a.savedAt)[0];
    return latest;
  }

  async function clearCache(){
    const db = await openDB();
    return db.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME).clear();
  }

  global.walkerCache = { saveCache, loadCache, clearCache };
})(typeof window !== 'undefined' ? window : global);


