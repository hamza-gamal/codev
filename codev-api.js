(() => {
  "use strict";

  const PROD_FALLBACK_URL = "https://codev-backend.onrender.com";
  const URL_OVERRIDE_KEY = "codev_api_url_v1";
  const VAULT_ACCOUNTS_KEY = "codev_vault_accounts_v1";
  const ACTIVE_UID_KEY = "codev_vault_active_uid_v1";
  const DEVICE_ID_KEY = "codev_device_id_v1";

  function safeJsonParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function getDeviceId() {
    let id = "";
    try {
      id = localStorage.getItem(DEVICE_ID_KEY) || "";
      if (!id) {
        id = "dev_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
        localStorage.setItem(DEVICE_ID_KEY, id);
      }
    } catch {
      id = "dev_mem";
    }
    return id;
  }

  function getBaseUrl() {
    try {
      const qs = new URLSearchParams(window.location.search);
      const qApi = qs.get("api");
      if (qApi && /^https?:\/\//i.test(qApi)) {
        const clean = qApi.replace(/\/+$/, "");
        localStorage.setItem(URL_OVERRIDE_KEY, clean);
        return clean;
      }
    } catch {}
    if (window.CODEV_API_URL) return String(window.CODEV_API_URL).replace(/\/+$/, "");
    try {
      const saved = localStorage.getItem(URL_OVERRIDE_KEY);
      if (saved && /^https?:\/\//i.test(saved)) return saved.replace(/\/+$/, "");
    } catch {}
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return "http://127.0.0.1:4000";
    }
    return (window.CODEV_PROD_API_URL || PROD_FALLBACK_URL).replace(/\/+$/, "");
  }

  function readVaultMap() {
    try {
      const parsed = safeJsonParse(localStorage.getItem(VAULT_ACCOUNTS_KEY), {});
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function writeVaultMap(map) {
    try {
      localStorage.setItem(VAULT_ACCOUNTS_KEY, JSON.stringify(map || {}));
    } catch {}
  }

  function getActiveUid() {
    try {
      return localStorage.getItem(ACTIVE_UID_KEY) || "";
    } catch {
      return "";
    }
  }

  function setActiveUid(uid) {
    try {
      if (uid) localStorage.setItem(ACTIVE_UID_KEY, uid);
      else localStorage.removeItem(ACTIVE_UID_KEY);
    } catch {}
  }

  function getActiveToken() {
    const uid = getActiveUid();
    if (!uid) return "";
    const map = readVaultMap();
    return map[uid]?.sessionToken || "";
  }

  function getActiveUserCached() {
    const uid = getActiveUid();
    if (!uid) return null;
    const map = readVaultMap();
    const entry = map[uid];
    if (!entry) return null;
    const { sessionToken, ...user } = entry;
    return user;
  }

  function saveUserSession(user, sessionToken) {
    if (!user?.uid) return null;
    const map = readVaultMap();
    const prev = map[user.uid] || {};
    map[user.uid] = {
      uid: user.uid,
      email: user.email || "",
      phoneNumber: user.phoneNumber || "",
      displayName: user.displayName || user.email?.split("@")[0] || "User",
      photoURL: user.photoURL || "",
      provider: user.provider || prev.provider || "password",
      emailVerified: Boolean(user.emailVerified ?? true),
      isFounder: Boolean(user.isFounder),
      isAdmin: Boolean(user.isAdmin || user.isFounder),
      isTeam: Boolean(user.isTeam || user.isFounder),
      sessionToken: sessionToken || prev.sessionToken || "",
      lastActiveAt: Date.now()
    };
    writeVaultMap(map);
    setActiveUid(user.uid);
    return map[user.uid];
  }

  function getSavedAccounts() {
    const map = readVaultMap();
    return Object.values(map).sort((a, b) => (b.lastActiveAt || 0) - (a.lastActiveAt || 0));
  }

  let currentUser = getActiveUserCached();
  const authListeners = new Set();
  const sseListeners = new Map();
  let eventSource = null;
  let reconnectTimer = null;
  let sseUid = "";

  function emitAuth(user) {
    currentUser = user || null;
    authListeners.forEach(fn => {
      try {
        fn(currentUser);
      } catch (e) {
        console.warn("auth listener error", e);
      }
    });
    window.dispatchEvent(new CustomEvent("codev:auth-changed", { detail: currentUser }));
    reconnectSse();
  }

  function reconnectSse() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    const uid = currentUser?.uid || "";
    const tok = getActiveToken();
    if (!uid || !tok) {
      if (eventSource) {
        try { eventSource.close(); } catch {}
        eventSource = null;
      }
      sseUid = "";
      return;
    }
    if (eventSource && sseUid === uid && eventSource.readyState !== 2) return;
    if (eventSource) {
      try { eventSource.close(); } catch {}
      eventSource = null;
    }
    sseUid = uid;
    try {
      const es = new EventSource(`${getBaseUrl()}/api/events?token=${encodeURIComponent(tok)}`);
      eventSource = es;
      const forward = evName => ev => {
        let data = {};
        try { data = JSON.parse(ev.data || "{}"); } catch {}
        const set = sseListeners.get(evName);
        if (set) set.forEach(cb => { try { cb(data); } catch {} });
      };
      ["notes_updated", "table_updated", "quran_updated", "prefs_updated", "support_updated", "support_ban_updated", "staff_updated", "profile_updated"].forEach(evName => {
        es.addEventListener(evName, forward(evName));
      });
      es.onerror = () => {
        if (es !== eventSource) return;
        try { es.close(); } catch {}
        eventSource = null;
        sseUid = "";
        if (getActiveToken()) {
          reconnectTimer = setTimeout(reconnectSse, 3500);
        }
      };
    } catch {}
  }

  async function request(path, options = {}) {
    const url = path.startsWith("http") ? path : `${getBaseUrl()}${path}`;
    const headers = new Headers(options.headers || {});
    headers.set("X-Codev-Device", getDeviceId());
    const token = options.token !== undefined ? options.token : getActiveToken();
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    const resp = await fetch(url, {
      ...options,
      headers,
      credentials: "include"
    });
    const text = await resp.text();
    let payload = {};
    try { payload = text ? JSON.parse(text) : {}; } catch { payload = { raw: text }; }
    if (!resp.ok) {
      const err = new Error(payload.error || `Request failed (${resp.status})`);
      err.code = payload.code || `http/${resp.status}`;
      err.status = resp.status;
      throw err;
    }
    return payload;
  }

  async function refreshSession() {
    const tok = getActiveToken();
    try {
      const data = await request("/api/auth/session", { token: tok });
      if (data.user) {
        saveUserSession(data.user, tok);
        emitAuth(getActiveUserCached());
        return getActiveUserCached();
      }
      setActiveUid("");
      emitAuth(null);
      return null;
    } catch {
      emitAuth(getActiveUserCached());
      return getActiveUserCached();
    }
  }

  const readyPromise = refreshSession();

  window.addEventListener("storage", e => {
    if (e.key === ACTIVE_UID_KEY || e.key === VAULT_ACCOUNTS_KEY) {
      emitAuth(getActiveUserCached());
    }
  });

  window.CodevApi = {
    DEVICE_ID: getDeviceId(),
    getBaseUrl,
    setBaseUrl(url) {
      const clean = String(url || "").trim().replace(/\/+$/, "");
      try {
        if (clean) localStorage.setItem(URL_OVERRIDE_KEY, clean);
        else localStorage.removeItem(URL_OVERRIDE_KEY);
      } catch {}
    },
    ready: readyPromise,
    request,
    resolveMediaUrl(urlOrPath) {
      if (!urlOrPath) return "";
      if (/^(https?:|data:|blob:)/i.test(urlOrPath)) return urlOrPath;
      return `${getBaseUrl()}${urlOrPath.startsWith("/") ? "" : "/"}${urlOrPath}`;
    },
    getUser() {
      return currentUser;
    },
    getSavedAccounts,
    onAuthChange(cb) {
      authListeners.add(cb);
      return () => authListeners.delete(cb);
    },
    onEvent(eventName, cb) {
      if (!sseListeners.has(eventName)) sseListeners.set(eventName, new Set());
      sseListeners.get(eventName).add(cb);
      reconnectSse();
      return () => {
        sseListeners.get(eventName)?.delete(cb);
      };
    },
    async registerEmail(email, password, displayName) {
      const data = await request("/api/auth/register", {
        method: "POST",
        token: "",
        body: JSON.stringify({ email, password, displayName })
      });
      saveUserSession(data.user, data.sessionToken);
      emitAuth(getActiveUserCached());
      return getActiveUserCached();
    },
    async loginEmail(email, password) {
      const data = await request("/api/auth/login", {
        method: "POST",
        token: "",
        body: JSON.stringify({ email, password })
      });
      saveUserSession(data.user, data.sessionToken);
      emitAuth(getActiveUserCached());
      return getActiveUserCached();
    },
    async switchAccount(uid) {
      const map = readVaultMap();
      const target = map[uid];
      if (!target) {
        const err = new Error("Saved account not found");
        err.code = "auth/account-not-found";
        throw err;
      }
      const data = await request("/api/auth/switch", {
        method: "POST",
        body: JSON.stringify({ uid, sessionToken: target.sessionToken || "" })
      });
      saveUserSession(data.user, data.sessionToken || target.sessionToken);
      emitAuth(getActiveUserCached());
      return getActiveUserCached();
    },
    async removeSavedAccount(uid) {
      const map = readVaultMap();
      const target = map[uid];
      const activeUid = getActiveUid();
      delete map[uid];
      writeVaultMap(map);
      if (target?.sessionToken) {
        request("/api/auth/signout", {
          method: "POST",
          token: target.sessionToken,
          body: JSON.stringify({ uid })
        }).catch(() => {});
      }
      if (activeUid === uid) {
        setActiveUid("");
        emitAuth(null);
      } else {
        window.dispatchEvent(new CustomEvent("codev:vault-updated"));
      }
    },
    async signInGooglePopup(loginHint = "") {
      const base = getBaseUrl();
      const origin = window.location.origin;
      const startUrl = `${base}/api/auth/google/start?origin=${encodeURIComponent(origin)}${loginHint ? `&login_hint=${encodeURIComponent(loginHint)}` : ""}`;
      const w = 480;
      const h = 620;
      const left = Math.max(0, Math.round((window.screen.width - w) / 2));
      const top = Math.max(0, Math.round((window.screen.height - h) / 2));
      const popup = window.open(startUrl, "codevGoogleAuth", `width=${w},height=${h},left=${left},top=${top},noopener=no`);
      if (!popup) {
        const err = new Error("Popup blocked by browser.");
        err.code = "auth/popup-blocked";
        throw err;
      }
      return await new Promise((resolve, reject) => {
        let done = false;
        const cleanup = () => {
          window.removeEventListener("message", onMsg);
          clearInterval(poll);
        };
        const onMsg = ev => {
          const d = ev.data;
          if (!d || d.type !== "codev-google-auth") return;
          done = true;
          cleanup();
          if (d.error) {
            const err = new Error(d.error);
            err.code = "auth/google-error";
            reject(err);
            return;
          }
          saveUserSession(d.user, d.sessionToken);
          emitAuth(getActiveUserCached());
          resolve(getActiveUserCached());
        };
        const poll = setInterval(() => {
          if (popup.closed && !done) {
            done = true;
            cleanup();
            const err = new Error("Sign-in window closed.");
            err.code = "auth/popup-closed-by-user";
            reject(err);
          }
        }, 400);
        window.addEventListener("message", onMsg);
      });
    },
    async requestPhoneOtp(phone, link = false) {
      return await request("/api/auth/phone/request", {
        method: "POST",
        body: JSON.stringify({ phone, link })
      });
    },
    async verifyPhoneOtp(phone, code) {
      const data = await request("/api/auth/phone/verify", {
        method: "POST",
        body: JSON.stringify({ phone, code })
      });
      saveUserSession(data.user, data.sessionToken);
      emitAuth(getActiveUserCached());
      return getActiveUserCached();
    },
    async linkEmailPassword(email, password) {
      const data = await request("/api/auth/link-email", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      saveUserSession(data.user, getActiveToken());
      emitAuth(getActiveUserCached());
      return getActiveUserCached();
    },
    async updateProfile({ displayName, photoURL }) {
      const data = await request("/api/auth/profile", {
        method: "PATCH",
        body: JSON.stringify({ displayName, photoURL })
      });
      saveUserSession(data.user, getActiveToken());
      emitAuth(getActiveUserCached());
      return getActiveUserCached();
    },
    async signOut(options = {}) {
      const activeUid = getActiveUid();
      const map = readVaultMap();
      const tok = getActiveToken();
      if (options.forgetAccount && activeUid && map[activeUid]) {
        delete map[activeUid];
        writeVaultMap(map);
      }
      if (options.revokeRemote && tok) {
        try {
          await request("/api/auth/signout", { method: "POST", token: tok, body: JSON.stringify({ uid: activeUid }) });
        } catch {}
      }
      setActiveUid("");
      emitAuth(null);
    }
  };
})();
