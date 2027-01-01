/* CODEV Studio Live Team Chat & Auth Controller (Firebase table-hub-514616) */
(function () {
  const firebaseConfig = {
    apiKey: "AIzaSyBlXhmRckcbwsAc9uX432CEnEbDRc3k7HE",
    authDomain: "table-hub-514616.firebaseapp.com",
    projectId: "table-hub-514616",
    storageBucket: "table-hub-514616.firebasestorage.app",
    messagingSenderId: "592566520210",
    appId: "1:592566520210:web:57bf5c0c38aa05c9b5194b"
  };

  const FOUNDER_EMAILS = ["thehamzagamal@gmail.com"];
  const ACCEPTED_KEY = "hg_portfolio_auth_accepted_uid";
  const DECLINED_KEY = "hg_portfolio_sso_declined_uid";
  const SSO_PROFILE_KEY = "codev_sso_profile";
  const CHUNK_CHAR_LIMIT = 520 * 1024;
  const resolvedMediaCache = new Map();

  function writeSsoProfile(u) {
    if (!u || !u.uid) return;
    try {
      localStorage.setItem(SSO_PROFILE_KEY, JSON.stringify({
        uid: u.uid,
        email: u.email || "",
        displayName: u.displayName || "",
        photoURL: u.photoURL || "",
        updatedAt: Date.now()
      }));
    } catch {}
  }

  function readSsoProfile() {
    try {
      const raw = localStorage.getItem(SSO_PROFILE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  let app = null;
  let auth = null;
  let db = null;

  const SUPPORT_APP_NAME = "hg_support_hub";

  if (typeof firebase !== "undefined") {
    try {
      app = firebase.apps.find((a) => a.name === SUPPORT_APP_NAME) || firebase.initializeApp(firebaseConfig, SUPPORT_APP_NAME);
      auth = app.auth();
      db = app.firestore();
      try { db.settings({ experimentalAutoDetectLongPolling: true, merge: true }); } catch {}
      auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(() => {});
    } catch {}
  }

  let rawUser = null;
  let isStaffFlag = false;
  let staffDocs = [];
  let ticketsUnsub = null;
  let msgsUnsub = null;
  let prefsUnsub = null;
  let banUnsub = null;
  let currentBan = null;
  let phoneConfirmation = null;
  let phoneRecaptcha = null;

  function isFounder(user) {
    return Boolean(user?.email && FOUNDER_EMAILS.includes(String(user.email).trim().toLowerCase()));
  }

  function isTeamResponder(user) {
    return Boolean(isFounder(user) || isStaffFlag);
  }

  function getActiveUser() {
    if (!rawUser) return null;
    return localStorage.getItem(ACCEPTED_KEY) === rawUser.uid ? rawUser : null;
  }

  function getPendingSsoUser() {
    const candidate = rawUser || readSsoProfile();
    if (!candidate || !candidate.uid) return null;
    const acc = localStorage.getItem(ACCEPTED_KEY);
    const dec = localStorage.getItem(DECLINED_KEY);
    if (acc === candidate.uid || dec === candidate.uid) return null;
    return candidate;
  }

  async function refreshStaffRole(user) {
    isStaffFlag = false;
    if (!user || !db || isFounder(user)) return;
    const email = String(user.email || "").trim().toLowerCase();
    if (!email) return;
    try {
      const snap = await db.collection("codev_staff").doc(email).get();
      isStaffFlag = snap.exists;
    } catch { isStaffFlag = false; }
  }

  function emitAuth() {
    const u = getActiveUser();
    window.dispatchEvent(new CustomEvent("codev:chat-auth", {
      detail: { user: u, ssoUser: getPendingSsoUser(), isFounder: isFounder(u), isStaff: isTeamResponder(u) }
    }));
  }

  const ticketsRef = () => (db ? db.collection("codev_tickets") : null);

  function stopTickets() { if (ticketsUnsub) { try { ticketsUnsub(); } catch {} ticketsUnsub = null; } }
  function stopMsgs() { if (msgsUnsub) { try { msgsUnsub(); } catch {} msgsUnsub = null; } }
  function stopPrefs() { if (prefsUnsub) { try { prefsUnsub(); } catch {} prefsUnsub = null; } }
  function stopBan() { if (banUnsub) { try { banUnsub(); } catch {} banUnsub = null; } currentBan = null; }

  const prefsRef = (uid) => (db && uid ? db.collection("users").doc(uid).collection("portfolio").doc("prefs") : null);
  async function getEmailRelayUrl() {
    const u = getActiveUser();
    if (!u || !isTeamResponder(u) || !db) return "";
    try {
      const snap = await db.collection("portfolio_admin_config").doc("email_relay").get();
      return snap.exists ? String(snap.data()?.url || "") : "";
    } catch { return ""; }
  }
  async function saveEmailRelayUrl(url) {
    const u = getActiveUser();
    if (!u || !isFounder(u) || !db) throw new Error("founder-required");
    await db.collection("portfolio_admin_config").doc("email_relay").set({ url: String(url || "").trim(), updatedAt: Date.now() });
  }

  function watchPrefs(onPrefs) {
    stopPrefs();
    const u = getActiveUser();
    const ref = prefsRef(u?.uid);
    if (!u || !ref) return;
    prefsUnsub = ref.onSnapshot((snap) => {
      if (snap.exists) onPrefs?.(snap.data() || {});
    }, () => {});
  }
  async function savePrefs(patch) {
    const u = getActiveUser();
    const ref = prefsRef(u?.uid);
    if (!u || !ref || !patch) return;
    await ref.set({ ...patch, updatedAt: Date.now() }, { merge: true }).catch(() => {});
  }

  async function listStaffMembers() {
    const u = getActiveUser();
    if (!u || !isFounder(u) || !db) return [];
    const snap = await db.collection("codev_staff").get();
    staffDocs = snap.docs.map((d) => ({ email: d.id, ...(d.data() || {}) }));
    return staffDocs;
  }

  async function addStaffMember(email, roleTitle) {
    const u = getActiveUser();
    if (!u || !isFounder(u) || !db) throw new Error("founder-required");
    const clean = String(email || "").trim().toLowerCase();
    if (!clean || !clean.includes("@")) throw new Error("invalid-email");
    await db.collection("codev_staff").doc(clean).set({
      email: clean,
      role: String(roleTitle || "CODEV Team").trim().slice(0, 60),
      addedAt: Date.now()
    });
    return listStaffMembers();
  }

  async function removeStaffMember(email) {
    const u = getActiveUser();
    if (!u || !isFounder(u) || !db) throw new Error("founder-required");
    await db.collection("codev_staff").doc(String(email || "").trim().toLowerCase()).delete();
    return listStaffMembers();
  }

  function watchBan(cb) {
    stopBan();
    const u = getActiveUser();
    if (!u || !db || isTeamResponder(u)) { currentBan = null; cb?.(null); return; }
    banUnsub = db.collection("banned_users").doc(u.uid).onSnapshot((s) => {
      currentBan = s.exists ? (s.data() || { banned: true }) : null;
      cb?.(currentBan);
    }, () => {});
  }

  async function setUserBanned(uid, info = {}, shouldBan = true) {
    const u = getActiveUser();
    if (!u || !isTeamResponder(u) || !db || !uid) throw new Error("staff-required");
    if (isFounder(u)) {
      const banRef = db.collection("banned_users").doc(uid);
      if (shouldBan) await banRef.set({ banned: true, email: info.email || "", name: info.name || "", bannedAt: Date.now() });
      else await banRef.delete();
    }
    const ref = ticketsRef();
    if (ref) {
      const snap = await ref.where("ownerUid", "==", uid).get().catch(() => null);
      if (snap && !snap.empty) {
        const batch = db.batch();
        snap.docs.forEach((d) => batch.update(d.ref, { ownerBanned: Boolean(shouldBan) }));
        await batch.commit();
      }
    }
  }

  function watchTickets(onData, onErr) {
    stopTickets();
    const u = getActiveUser();
    const ref = ticketsRef();
    if (!u || !ref) { onData([]); return; }
    const q = isTeamResponder(u) ? ref.orderBy("updatedAt", "desc").limit(100) : ref.where("ownerUid", "==", u.uid);
    ticketsUnsub = q.onSnapshot((snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (Boolean(a.pinned) !== Boolean(b.pinned) ? (a.pinned ? -1 : 1) : Number(b.updatedAt || 0) - Number(a.updatedAt || 0)));
      onData(list);
    }, (e) => onErr?.(e));
  }

  function watchMessages(ticketId, onData) {
    stopMsgs();
    const ref = ticketsRef();
    if (!ref || !ticketId) return;
    msgsUnsub = ref.doc(ticketId).collection("messages").orderBy("createdAt", "asc").onSnapshot((snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    }, () => {});
  }

  async function markTicketSeen(ticketId) {
    const u = getActiveUser();
    const ref = ticketsRef();
    if (!u || !isTeamResponder(u) || !ref || !ticketId) return;
    await ref.doc(ticketId).update({ seenByAdmin: true, seenByAdminAt: Date.now() }).catch(() => {});
  }

  async function storeChunk(docRef, item, kind) {
    const data = String(item?.data || "");
    if (!data || data.length <= 280 * 1024) {
      return kind === "audio" ? { data } : { data, name: item?.name || kind, duration: Number(item?.duration || 0), mime: item?.mime || "" };
    }
    const mediaId = `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    const totalChunks = Math.ceil(data.length / CHUNK_CHAR_LIMIT);
    const col = docRef.collection("media");
    for (let i = 0; i < totalChunks; i += 1) {
      await col.doc(`${mediaId}_${i}`).set({ mediaId, index: i, data: data.slice(i * CHUNK_CHAR_LIMIT, (i + 1) * CHUNK_CHAR_LIMIT), createdAt: Date.now() });
    }
    return { chunked: true, mediaId, chunkCount: totalChunks, name: item?.name || kind, duration: Number(item?.duration || 0), mime: item?.mime || "" };
  }

  async function prepareMedia(docRef, p) {
    const images = Array.isArray(p.images) ? p.images.filter(Boolean) : [];
    const videos = [];
    for (const v of (p.videos || [])) videos.push(await storeChunk(docRef, v, "video"));
    const audioFiles = [];
    for (const af of (p.audioFiles || [])) audioFiles.push(await storeChunk(docRef, af, "audioFile"));
    const files = [];
    for (const f of (p.files || [])) files.push(await storeChunk(docRef, f, "file"));
    const audios = [];
    for (const a of (p.audios || [])) {
      const s = await storeChunk(docRef, { data: a }, "audio");
      audios.push(s.chunked ? s : s.data);
    }
    return { images, videos, audioFiles, files, audios };
  }

  async function loadChunkedMedia(ticketId, mediaId) {
    const key = `${ticketId}:${mediaId}`;
    if (resolvedMediaCache.has(key)) return resolvedMediaCache.get(key);
    const ref = ticketsRef();
    if (!ref) return "";
    const snap = await ref.doc(ticketId).collection("media").where("mediaId", "==", mediaId).get();
    const joined = snap.docs.map((d) => d.data()).sort((a, b) => Number(a.index || 0) - Number(b.index || 0)).map((d) => d.data || "").join("");
    if (joined) resolvedMediaCache.set(key, joined);
    return joined;
  }

  function buildPreview(text, p) {
    if (text) return text.slice(0, 140);
    if (p.videos?.length) return `[${p.videos.length} Video]`;
    if (p.audioFiles?.length) return `[Audio: ${p.audioFiles[0].name || "Audio"}]`;
    if (p.audios?.length) return "[Voice Message]";
    if (p.images?.length) return `[${p.images.length} Image]`;
    if (p.files?.length) return `[File: ${p.files[0].name || "File"}]`;
    return "";
  }

  function getSenderMeta(user, customPhoto) {
    if (isFounder(user)) {
      return { senderRole: "founder", senderName: "Hamza Gamal", senderPhoto: "./logos/hg.png" };
    }
    const ph = String(customPhoto || user.photoURL || "");
    if (isStaffFlag) {
      return { senderRole: "staff", senderName: user.displayName || user.email?.split("@")[0] || "CODEV Team", senderPhoto: ph };
    }
    return { senderRole: "visitor", senderName: user.displayName || user.email?.split("@")[0] || user.phoneNumber || "User", senderPhoto: ph };
  }

  async function createTicket(payload) {
    const u = getActiveUser();
    if (!u) throw new Error("auth-required");
    if (currentBan && !isTeamResponder(u)) throw new Error("visitor-banned");
    const ref = ticketsRef();
    const now = Date.now();
    const text = String(payload.text || "").trim();
    if (!text && !payload.images?.length && !payload.videos?.length && !payload.audioFiles?.length && !payload.files?.length && !payload.audios?.length) throw new Error("Empty");

    const docRef = ref.doc();
    const meta = getSenderMeta(u, payload.senderPhoto);
    const teamResponder = isTeamResponder(u);
    const summary = buildPreview(text, payload);

    const tkData = {
      ticketNumber: Math.floor(1000 + Math.random() * 9000),
      title: String(payload.title || "CODEV Support").trim().slice(0, 120),
      status: "opened",
      seenByAdmin: teamResponder,
      seenByAdminAt: teamResponder ? now : 0,
      ownerUid: u.uid,
      visitorName: meta.senderName,
      visitorEmail: u.email || u.phoneNumber || "",
      visitorPhoto: meta.senderPhoto,
      lastMessage: summary,
      lastSenderRole: meta.senderRole,
      createdAt: now,
      updatedAt: now
    };
    await docRef.set(tkData);
    const synced = await prepareMedia(docRef, payload);
    await docRef.collection("messages").doc().set({
      ...meta,
      senderUid: u.uid,
      text,
      ...synced,
      delivered: true,
      createdAt: now
    });
    const nextStatus = teamResponder ? "replied" : "reviewing";
    await docRef.update({ status: nextStatus, updatedAt: Date.now() });
    return { id: docRef.id, ...tkData, status: nextStatus };
  }

  async function sendMessage(ticketId, payload) {
    const u = getActiveUser();
    if (!u) throw new Error("auth-required");
    if (currentBan && !isTeamResponder(u)) throw new Error("visitor-banned");
    const ref = ticketsRef();
    const text = String(payload.text || "").trim();
    if (!text && !payload.images?.length && !payload.videos?.length && !payload.audioFiles?.length && !payload.files?.length && !payload.audios?.length) return;

    const now = Date.now();
    const meta = getSenderMeta(u, payload.senderPhoto);
    const teamResponder = isTeamResponder(u);
    const docRef = ref.doc(ticketId);
    const synced = await prepareMedia(docRef, payload);
    const batch = db.batch();
    batch.set(docRef.collection("messages").doc(), {
      ...meta,
      senderUid: u.uid,
      text,
      ...synced,
      delivered: true,
      createdAt: now
    });
    const patch = { lastMessage: buildPreview(text, payload), lastSenderRole: meta.senderRole, status: teamResponder ? "replied" : "reviewing", updatedAt: now };
    if (teamResponder) { patch.seenByAdmin = true; patch.seenByAdminAt = now; }
    else { patch.seenByAdmin = false; }
    batch.update(docRef, patch);
    await batch.commit();
  }

  async function setPinned(ticketId, pinned) {
    const u = getActiveUser();
    if (!u || !isTeamResponder(u)) return;
    await ticketsRef()?.doc(ticketId).update({ pinned: Boolean(pinned) });
  }

  async function renameTicket(ticketId, nextTitle) {
    const u = getActiveUser();
    if (!u || !isTeamResponder(u)) return;
    const clean = String(nextTitle || "").trim().slice(0, 120);
    if (!clean || !ticketId) return;
    await ticketsRef()?.doc(ticketId).update({ title: clean, updatedAt: Date.now() });
  }

  async function editMessage(ticketId, messageId, newText) {
    const u = getActiveUser();
    if (!u) throw new Error("auth-required");
    if (currentBan && !isTeamResponder(u)) throw new Error("visitor-banned");
    const clean = String(newText || "").trim();
    if (!clean) throw new Error("empty-message");
    const docRef = ticketsRef()?.doc(ticketId);
    if (!docRef || !messageId) return;
    await docRef.collection("messages").doc(messageId).update({ text: clean, editedAt: Date.now() });
    await docRef.update({ lastMessage: clean.slice(0, 140), updatedAt: Date.now() }).catch(() => {});
  }

  async function deleteMessage(ticketId, messageId) {
    const u = getActiveUser();
    if (!u) throw new Error("auth-required");
    if (currentBan && !isTeamResponder(u)) throw new Error("visitor-banned");
    const docRef = ticketsRef()?.doc(ticketId);
    if (!docRef || !messageId) return;
    await docRef.collection("messages").doc(messageId).delete();
  }

  if (auth) {
    auth.onAuthStateChanged(async (user) => {
      rawUser = user || null;
      if (rawUser && localStorage.getItem(ACCEPTED_KEY) === rawUser.uid) writeSsoProfile(rawUser);
      await refreshStaffRole(rawUser);
      emitAuth();
    });
  }

  window.CodevTeamChat = {
    getUser: getActiveUser,
    getPendingSsoUser,
    isFounder: () => isFounder(getActiveUser()),
    isTeam: () => isTeamResponder(getActiveUser()),
    acceptSso() {
      const sso = getPendingSsoUser();
      if (rawUser) {
        localStorage.setItem(ACCEPTED_KEY, rawUser.uid);
        localStorage.removeItem(DECLINED_KEY);
        writeSsoProfile(rawUser);
        emitAuth();
        return;
      }
      if (sso?.email && auth) this.signInGoogle(sso.email).catch(() => {});
    },
    declineSso() {
      const sso = getPendingSsoUser() || rawUser;
      if (sso?.uid) localStorage.setItem(DECLINED_KEY, sso.uid);
      localStorage.removeItem(ACCEPTED_KEY);
      emitAuth();
    },
    async signInGoogle(loginHint = "") {
      const p = new firebase.auth.GoogleAuthProvider();
      const params = { prompt: "select_account" };
      if (loginHint) params.login_hint = String(loginHint).trim();
      p.setCustomParameters(params);
      const res = await auth.signInWithPopup(p);
      if (res?.user) { localStorage.setItem(ACCEPTED_KEY, res.user.uid); localStorage.removeItem(DECLINED_KEY); await refreshStaffRole(res.user); emitAuth(); }
    },
    async signInEmail(email, pwd) {
      const res = await auth.signInWithEmailAndPassword(email, pwd);
      if (res?.user) { localStorage.setItem(ACCEPTED_KEY, res.user.uid); localStorage.removeItem(DECLINED_KEY); await refreshStaffRole(res.user); emitAuth(); }
    },
    async createEmailAccount(email, pwd, name) {
      const res = await auth.createUserWithEmailAndPassword(email, pwd);
      if (name) await res.user.updateProfile({ displayName: name });
      if (res?.user) { localStorage.setItem(ACCEPTED_KEY, res.user.uid); localStorage.removeItem(DECLINED_KEY); emitAuth(); }
    },
    signOut() {
      localStorage.removeItem(ACCEPTED_KEY);
      if (rawUser) localStorage.setItem(DECLINED_KEY, rawUser.uid);
      stopTickets(); stopMsgs(); stopPrefs(); stopBan(); isStaffFlag = false; emitAuth();
    },
    async updateDisplayName(nextName) {
      const u = getActiveUser();
      if (!u) throw new Error("auth-required");
      const clean = String(nextName || "").trim();
      await u.updateProfile({ displayName: clean });
      await savePrefs({ displayName: clean });
      emitAuth();
    },
    async updateProfilePhoto(photoData) {
      const u = getActiveUser();
      if (!u) throw new Error("auth-required");
      await savePrefs({ photoData: String(photoData || "") });
    },
    async sendPhoneCode(phoneNumber, containerId) {
      if (!auth) throw new Error("Firebase not loaded");
      if (phoneRecaptcha) { try { phoneRecaptcha.clear(); } catch {} phoneRecaptcha = null; }
      phoneRecaptcha = new firebase.auth.RecaptchaVerifier(containerId, { size: "normal" });
      phoneConfirmation = await auth.signInWithPhoneNumber(phoneNumber, phoneRecaptcha);
      return true;
    },
    async verifyPhoneCode(code) {
      if (!phoneConfirmation) throw new Error("no-phone-session");
      const res = await phoneConfirmation.confirm(code);
      if (phoneRecaptcha) { try { phoneRecaptcha.clear(); } catch {} phoneRecaptcha = null; }
      phoneConfirmation = null;
      if (res?.user) {
        localStorage.setItem(ACCEPTED_KEY, res.user.uid);
        localStorage.removeItem(DECLINED_KEY);
        await refreshStaffRole(res.user);
        emitAuth();
      }
      return res?.user;
    },
    watchTickets, stopTickets, watchMessages, stopMsgs, watchPrefs, stopPrefs, savePrefs, watchBan, stopBan,
    isBanned: () => Boolean(currentBan),
    listStaffMembers, addStaffMember, removeStaffMember,
    getEmailRelayUrl, saveEmailRelayUrl,
    setUserBanned, setPinned, renameTicket, markTicketSeen, createTicket, sendMessage, editMessage, deleteMessage, loadChunkedMedia
  };
})();
