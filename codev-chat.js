(() => {
  "use strict";

  const SCOPE = "codev";
  const FOUNDER_EMAIL = "thehamzagamal@gmail.com";
  const ACCEPTED_KEY = "codev_support_auth_accepted_uid";
  const DECLINED_KEY = "codev_support_auth_declined_uid";
  const api = () => window.CodevApi;

  let ticketsCb = null;
  let msgsCb = null;
  let activeTicketId = null;
  let prefsCb = null;
  let banCb = null;
  let currentBan = false;
  let lastPhoneNumber = "";

  const isFounder = u => Boolean(u && (u.isFounder || String(u.email || "").trim().toLowerCase() === FOUNDER_EMAIL));
  const isTeamResponder = u => Boolean(u && (isFounder(u) || u.isTeam));

  function hydrateMessageShape(m) {
    const atts = Array.isArray(m.attachments) ? m.attachments : [];
    const resolve = u => (u ? api().resolveMediaUrl(u) : "");
    const images = [];
    const videos = [];
    const audioFiles = [];
    const audios = [];
    const files = [];
    atts.forEach(a => {
      const url = resolve(a.url || (a.mediaId ? `/api/media/${a.mediaId}` : ""));
      const k = a.kind || "";
      if (k === "image" || String(a.type || "").startsWith("image/")) images.push(url);
      else if (k === "video" || String(a.type || "").startsWith("video/")) videos.push({ name: a.name || "video.mp4", data: url, mediaId: a.mediaId });
      else if (k === "voice") audios.push(url);
      else if (k === "audioFile" || String(a.type || "").startsWith("audio/")) audioFiles.push({ name: a.name || "audio", data: url, mediaId: a.mediaId });
      else files.push({ name: a.name || "file", data: url, mediaId: a.mediaId });
    });
    return { ...m, images, videos, audioFiles, audios, files };
  }

  function getPendingSsoUser() {
    const raw = api()?.getUser?.();
    if (!raw) return null;
    if (localStorage.getItem(ACCEPTED_KEY) === raw.uid || localStorage.getItem(DECLINED_KEY) === raw.uid) return null;
    return raw;
  }

  function getActiveUser() {
    const raw = api()?.getUser?.();
    if (!raw) return null;
    return localStorage.getItem(ACCEPTED_KEY) === raw.uid ? raw : null;
  }

  function emitAuth() {
    const u = getActiveUser();
    window.dispatchEvent(new CustomEvent("codev:chat-auth", {
      detail: { user: u, pendingSsoUser: getPendingSsoUser(), isFounder: isFounder(u), isTeam: isTeamResponder(u) }
    }));
  }

  async function fetchTickets() {
    if (!ticketsCb) return;
    const u = getActiveUser();
    if (!u) { ticketsCb([]); return; }
    try {
      const data = await api().request(`/api/support/${SCOPE}/tickets`);
      ticketsCb((data.tickets || []).map(t => ({ ...t, title: t.customTitle || t.title || t.subject || "" })));
    } catch {
      ticketsCb([]);
    }
  }

  async function fetchMsgs() {
    if (!msgsCb || !activeTicketId) return;
    const u = getActiveUser();
    if (!u) { msgsCb([]); return; }
    try {
      const data = await api().request(`/api/support/${SCOPE}/tickets/${encodeURIComponent(activeTicketId)}/messages`);
      msgsCb((data.messages || []).map(hydrateMessageShape));
    } catch {
      msgsCb([]);
    }
  }

  async function fetchPrefs() {
    if (!prefsCb) return;
    const u = getActiveUser();
    if (!u) { prefsCb(null); return; }
    try {
      const data = await api().request(`/api/prefs/${SCOPE}`);
      prefsCb(data.prefs || {});
    } catch {
      prefsCb(null);
    }
  }

  async function fetchBan() {
    if (!banCb) return;
    const u = getActiveUser();
    if (!u || isTeamResponder(u)) {
      currentBan = false;
      banCb(false);
      return;
    }
    try {
      const data = await api().request(`/api/support/${SCOPE}/ban?uid=${encodeURIComponent(u.uid)}`);
      currentBan = Boolean(data.banned);
      banCb(currentBan);
    } catch {
      currentBan = false;
      banCb(false);
    }
  }

  if (api()) {
    api().onAuthChange(() => {
      emitAuth();
      fetchTickets();
      fetchMsgs();
      fetchPrefs();
      fetchBan();
    });
    api().onEvent("support_updated", data => {
      if (data?.scope && data.scope !== SCOPE) return;
      fetchTickets();
      if (!data?.ticketId || data.ticketId === activeTicketId) fetchMsgs();
    });
    api().onEvent("prefs_updated", data => {
      if (data?.scope === SCOPE && prefsCb) prefsCb(data.prefs || {});
    });
    api().onEvent("support_ban_updated", data => {
      if (data?.scope && data.scope !== SCOPE) return;
      fetchBan();
    });
    api().onEvent("staff_updated", () => {
      emitAuth();
    });
  }

  window.CodevTeamChat = {
    getUser: getActiveUser,
    getPendingSsoUser,
    getSavedAccounts: () => api()?.getSavedAccounts?.() || [],
    isFounder: () => isFounder(getActiveUser()),
    isTeam: () => isTeamResponder(getActiveUser()),
    acceptSso() {
      const raw = api()?.getUser?.();
      if (!raw) return;
      localStorage.setItem(ACCEPTED_KEY, raw.uid);
      localStorage.removeItem(DECLINED_KEY);
      emitAuth();
      fetchTickets();
      fetchMsgs();
      fetchPrefs();
      fetchBan();
    },
    declineSso() {
      const raw = api()?.getUser?.();
      if (raw) localStorage.setItem(DECLINED_KEY, raw.uid);
      localStorage.removeItem(ACCEPTED_KEY);
      emitAuth();
    },
    async switchAccount(uid) {
      const u = await api().switchAccount(uid);
      if (u) {
        localStorage.setItem(ACCEPTED_KEY, u.uid);
        localStorage.removeItem(DECLINED_KEY);
        emitAuth();
        fetchTickets();
        fetchMsgs();
        fetchPrefs();
        fetchBan();
      }
      return u;
    },
    async signInGoogle(loginHint = "") {
      const u = await api().signInGooglePopup(loginHint);
      if (u) {
        localStorage.setItem(ACCEPTED_KEY, u.uid);
        localStorage.removeItem(DECLINED_KEY);
        emitAuth();
      }
      return u;
    },
    async signInEmail(email, pwd) {
      const u = await api().loginEmail(email, pwd);
      if (u) {
        localStorage.setItem(ACCEPTED_KEY, u.uid);
        localStorage.removeItem(DECLINED_KEY);
        emitAuth();
      }
      return u;
    },
    async createEmailAccount(email, pwd, name) {
      const u = await api().registerEmail(email, pwd, name);
      if (u) {
        localStorage.setItem(ACCEPTED_KEY, u.uid);
        localStorage.removeItem(DECLINED_KEY);
        emitAuth();
      }
      return u;
    },
    async signOut() {
      const cur = api()?.getUser?.();
      localStorage.removeItem(ACCEPTED_KEY);
      if (cur) localStorage.setItem(DECLINED_KEY, cur.uid);
      await api().signOut();
      ticketsCb?.([]);
      msgsCb?.([]);
      prefsCb?.(null);
      banCb?.(false);
      emitAuth();
    },
    async updateDisplayName(nextName) {
      return await api().updateProfile({ displayName: String(nextName || "").trim() });
    },
    async updateProfilePhoto(photoData) {
      return await api().updateProfile({ photoURL: String(photoData || "") });
    },
    async sendPhoneCode(phoneNumber) {
      lastPhoneNumber = String(phoneNumber || "").trim();
      await api().requestPhoneOtp(lastPhoneNumber, false);
      return true;
    },
    async verifyPhoneCode(code, phoneNumber) {
      const u = await api().verifyPhoneOtp(phoneNumber || lastPhoneNumber, code);
      lastPhoneNumber = "";
      if (u) {
        localStorage.setItem(ACCEPTED_KEY, u.uid);
        localStorage.removeItem(DECLINED_KEY);
        emitAuth();
      }
      return u;
    },
    watchTickets(cb) { ticketsCb = cb; fetchTickets(); },
    stopTickets() { ticketsCb = null; },
    watchMessages(ticketId, cb) { activeTicketId = ticketId; msgsCb = cb; fetchMsgs(); },
    stopMsgs() { activeTicketId = null; msgsCb = null; },
    watchPrefs(cb) { prefsCb = cb; fetchPrefs(); },
    stopPrefs() { prefsCb = null; },
    async savePrefs(patch) {
      if (!getActiveUser()) return;
      await api().request(`/api/prefs/${SCOPE}`, { method: "PUT", body: JSON.stringify(patch || {}) });
    },
    watchBan(cb) { banCb = cb; fetchBan(); },
    stopBan() { banCb = null; currentBan = false; },
    isBanned: () => Boolean(currentBan),
    async listStaffMembers() {
      if (!isTeamResponder(getActiveUser())) return [];
      const data = await api().request(`/api/support/${SCOPE}/staff`);
      return data.staff || [];
    },
    async addStaffMember(email) {
      if (!isFounder(getActiveUser())) throw new Error("founder-only");
      await api().request(`/api/support/${SCOPE}/staff`, { method: "POST", body: JSON.stringify({ email, role: "staff" }) });
    },
    async removeStaffMember(email) {
      if (!isFounder(getActiveUser())) throw new Error("founder-only");
      await api().request(`/api/support/${SCOPE}/staff/${encodeURIComponent(email)}`, { method: "DELETE" });
    },
    async getEmailRelayUrl() {
      if (!isFounder(getActiveUser())) return "";
      const data = await api().request(`/api/support/${SCOPE}/admin-config`);
      return data.relayUrl || "";
    },
    async saveEmailRelayUrl(url) {
      if (!isFounder(getActiveUser())) throw new Error("founder-only");
      await api().request(`/api/support/${SCOPE}/admin-config`, { method: "PUT", body: JSON.stringify({ relayUrl: String(url || "").trim() }) });
    },
    async setUserBanned(userId, banInfoOrBool, maybeBanned) {
      if (!isTeamResponder(getActiveUser())) throw new Error("team-only");
      const banned = typeof banInfoOrBool === "boolean" ? banInfoOrBool : Boolean(maybeBanned);
      const email = typeof banInfoOrBool === "object" && banInfoOrBool ? (banInfoOrBool.email || "") : "";
      await api().request(`/api/support/${SCOPE}/ban`, { method: "POST", body: JSON.stringify({ uid: userId, email, banned }) });
      await fetchTickets();
    },
    async setPinned(ticketId, pinned) {
      if (!isTeamResponder(getActiveUser())) return;
      await api().request(`/api/support/${SCOPE}/tickets/${encodeURIComponent(ticketId)}`, { method: "PATCH", body: JSON.stringify({ pinned: Boolean(pinned) }) });
      await fetchTickets();
    },
    async renameTicket(ticketId, nextTitle) {
      if (!isTeamResponder(getActiveUser())) return;
      await api().request(`/api/support/${SCOPE}/tickets/${encodeURIComponent(ticketId)}`, { method: "PATCH", body: JSON.stringify({ customTitle: String(nextTitle || "").trim().slice(0, 120) }) });
      await fetchTickets();
    },
    async markTicketSeen(ticketId) {
      if (!isTeamResponder(getActiveUser())) return;
      await api().request(`/api/support/${SCOPE}/tickets/${encodeURIComponent(ticketId)}`, { method: "PATCH", body: JSON.stringify({ seenByAdmin: true, unreadByAdmin: false }) }).catch(() => {});
    },
    async createTicket(payload) {
      const u = getActiveUser();
      if (!u) throw new Error("auth-required");
      if (currentBan && !isTeamResponder(u)) throw new Error("visitor-banned");
      const res = await api().request(`/api/support/${SCOPE}/tickets`, { method: "POST", body: JSON.stringify(payload || {}) });
      await fetchTickets();
      return { ...(res.ticket || {}), id: res.id };
    },
    async sendMessage(ticketId, payload) {
      const u = getActiveUser();
      if (!u) throw new Error("auth-required");
      if (currentBan && !isTeamResponder(u)) throw new Error("visitor-banned");
      await api().request(`/api/support/${SCOPE}/tickets/${encodeURIComponent(ticketId)}/messages`, { method: "POST", body: JSON.stringify(payload || {}) });
      await fetchMsgs();
      await fetchTickets();
    },
    async editMessage(ticketId, messageId, newText) {
      const u = getActiveUser();
      if (!u) throw new Error("auth-required");
      if (currentBan && !isTeamResponder(u)) throw new Error("visitor-banned");
      await api().request(`/api/support/${SCOPE}/tickets/${encodeURIComponent(ticketId)}/messages/${encodeURIComponent(messageId)}`, { method: "PATCH", body: JSON.stringify({ text: newText }) });
      await fetchMsgs();
      await fetchTickets();
    },
    async deleteMessage(ticketId, messageId) {
      const u = getActiveUser();
      if (!u) throw new Error("auth-required");
      if (currentBan && !isTeamResponder(u)) throw new Error("visitor-banned");
      await api().request(`/api/support/${SCOPE}/tickets/${encodeURIComponent(ticketId)}/messages/${encodeURIComponent(messageId)}`, { method: "DELETE" });
      await fetchMsgs();
      await fetchTickets();
    },
    async loadChunkedMedia(arg1, arg2) {
      if (typeof arg1 === "object" && arg1) {
        if (arg1.dataUrl || arg1.data) return arg1.dataUrl || arg1.data;
        if (arg1.url) return api().resolveMediaUrl(arg1.url);
        if (arg1.mediaId) return api().resolveMediaUrl(`/api/media/${arg1.mediaId}`);
      }
      if (arg2) return api().resolveMediaUrl(`/api/media/${arg2}`);
      return null;
    }
  };
})();
