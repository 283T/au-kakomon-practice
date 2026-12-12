const sdk = "https://www.gstatic.com/firebasejs/13.4.0/firebase-";

export function syncProgress(config, { button, status, onChange }) {
  let ref;
  let sdkStore;
  let remote = {};
  let stop;
  let pending = new Set();
  let running = false;
  let queueKey;
  let inFlight = new Set();

  function persistQueue() {
    try {
      if (queueKey) localStorage.setItem(queueKey, JSON.stringify([...new Set([...inFlight, ...pending])]));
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
    pending = new Set();
    running = true;
    status.textContent = "同期中";
    try {
      await sdkStore.setDoc(document, Object.fromEntries([...batch].map(key => [key, true])), { merge: true });
      if (ref === document) status.textContent = "同期済み";
    } catch {
      if (ref === document) {
        for (const key of batch) pending.add(key);
        status.textContent = "同期できませんでした。再接続時に再試行します";
      }
      return;
    } finally {
      inFlight = new Set();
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
        pending = new Set();
        queueKey = user ? `au-practice-sync:${user.uid}` : undefined;
        try {
          if (queueKey) pending = new Set(JSON.parse(localStorage.getItem(queueKey)) ?? []);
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
    has(key) { return remote[key] === true; },
    add(keys) {
      if (!ref) return;
      for (const key of keys) {
        if (!remote[key] && !inFlight.has(key)) pending.add(key);
      }
      if (pending.size) {
        persistQueue();
        schedule();
      }
    },
  };
}
