const sdk = "https://www.gstatic.com/firebasejs/13.4.0/firebase-";

export function syncProgress(config, { button, status, onChange }) {
  let ref;
  let ready = false;
  let sdkStore;
  let remote = {};
  let stop;
  let pending = new Map();
  let running = false;
  let queueKey;
  let inFlight = new Map();

  function persistQueue() {
    try {
      if (queueKey) localStorage.setItem(queueKey, JSON.stringify([...new Map([...inFlight, ...pending])]));
    } catch {
      // The writes can still be submitted during this browser session.
    }
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(flush, 800);
  }

  let timer;
  async function flush() {
    if (!ref || running || !pending.size) return;
    const document = ref;
    const batch = pending;
    inFlight = batch;
    pending = new Map();
    running = true;
    status.textContent = "同期中";
    try {
      await sdkStore.setDoc(document, Object.fromEntries(batch), { merge: true });
      if (ref === document) status.textContent = "同期済み";
    } catch {
      if (ref === document) {
        for (const [key, value] of batch) if (!pending.has(key)) pending.set(key, value);
        status.textContent = "同期できませんでした。再接続時に再試行します";
      }
      return;
    } finally {
      inFlight = new Map();
      running = false;
      if (ref === document) persistQueue();
    }
    if (pending.size) schedule();
  }

  window.addEventListener("online", flush);
  button.disabled = true;
  Promise.all(["app", "auth", "firestore"].map(name => import(sdk + name + ".js")))
    .then(([{ initializeApp }, authSDK, store]) => {
      sdkStore = store;
      const app = initializeApp(config);
      const auth = authSDK.getAuth(app);
      const db = store.getFirestore(app);
      authSDK.onAuthStateChanged(auth, user => {
        stop?.();
        remote = {};
        ready = false;
        pending = new Map();
        queueKey = user ? `au-practice-sync:${user.uid}` : undefined;
        try {
          if (queueKey) {
            const entries = JSON.parse(localStorage.getItem(queueKey)) ?? [];
            pending = new Map(entries.map(entry => typeof entry === "string" ? [entry, true] : entry));
          }
        } catch {
          // Continue using the account's saved progress.
        }
        ref = user ? store.doc(db, "progress", user.uid) : null;
        button.disabled = false;
        button.textContent = user ? "ログアウト" : "Googleでログイン";
        status.textContent = user ? "履歴を読み込み中" : "このブラウザに保存";
        onChange();
        if (!ref) return;
        const document = ref;
        if (pending.size) schedule();
        stop = store.onSnapshot(document, { includeMetadataChanges: true }, snapshot => {
          if (ref !== document) return;
          remote = snapshot.data() ?? {};
          if (!snapshot.metadata.fromCache) ready = true;
          status.textContent = snapshot.metadata.hasPendingWrites ? "同期中" :
            snapshot.metadata.fromCache ? "端末に保存済みの同期履歴" : "同期済み";
          onChange();
        }, () => { status.textContent = "同期履歴を読み込めません"; });
      });
      button.onclick = async () => {
        button.disabled = true;
        try {
          if (auth.currentUser) {
            if (pending.size || running) {
              await flush();
              if (pending.size || running) {
                status.textContent = "同期が終わってからログアウトしてください";
                return;
              }
            }
            await authSDK.signOut(auth);
          } else {
            await authSDK.signInWithPopup(auth, new authSDK.GoogleAuthProvider());
          }
        } catch {
          status.textContent = "ログイン操作を完了できませんでした";
        } finally {
          button.disabled = false;
        }
      };
    }).catch(() => { status.textContent = "Googleログインを読み込めません"; });

  return {
    get active() { return Boolean(ref); },
    get ready() { return ready; },
    get(key) {
      return pending.get(key) ?? inFlight.get(key) ?? remote[key];
    },
    has(key) { return this.get(key) === true; },
    add(keys) {
      this.write(keys.map(key => [key, true]));
    },
    write(entries) {
      if (!ref) return;
      let changed = false;
      for (const [key, value] of entries) {
        if (this.get(key) === value) continue;
        pending.set(key, value);
        changed = true;
      }
      if (changed) {
        persistQueue();
        schedule();
      }
    },
  };
}
