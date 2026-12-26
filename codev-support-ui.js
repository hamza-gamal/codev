/* CODEV Team Support Hub UI + Audio Player + Bottom-Left Crimson Timer Toast + Staff Verification */
(function () {
  const chat = window.CodevTeamChat;
  if (!chat) return;

  const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const lang = () => (document.documentElement.lang === "ar" ? "ar" : "en");
  const isAr = () => lang() === "ar";
  const fmtDur = (sec) => {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  };
  const fmtTime = (ts) => {
    try { return new Date(Number(ts)).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); } catch { return ""; }
  };

  // Official Bottom-Left Toast + Crimson Progress Line + True Hover Pause
  const toastEl = document.getElementById("codevToast");
  const toastMsg = document.getElementById("codevToastMsg");
  const toastUndo = document.getElementById("codevToastUndoBtn");
  let toastT = null;
  let toastHovered = false;
  let toastRemain = 4000;
  let toastStartedAt = 0;
  let undoCb = null;

  function scheduleCdToastHide(delay) {
    clearTimeout(toastT);
    toastRemain = Math.max(400, delay);
    toastStartedAt = Date.now();
    toastT = setTimeout(() => {
      if (toastHovered || toastEl?.matches?.(":hover")) return;
      toastEl.hidden = true;
      undoCb = null;
    }, toastRemain);
  }
  const pauseCdToast = () => {
    if (!toastEl || toastEl.hidden || toastHovered) return;
    toastHovered = true;
    clearTimeout(toastT);
    toastRemain = Math.max(400, toastRemain - (Date.now() - toastStartedAt));
  };
  const resumeCdToast = () => {
    if (!toastHovered) return;
    toastHovered = false;
    if (toastEl && !toastEl.hidden) scheduleCdToastHide(toastRemain);
  };
  toastEl?.addEventListener("mouseenter", pauseCdToast);
  toastEl?.addEventListener("pointerenter", pauseCdToast);
  toastEl?.addEventListener("mouseleave", resumeCdToast);
  toastEl?.addEventListener("pointerleave", resumeCdToast);

  function showToast(msg, dur = 4000, onUndo = null) {
    if (!toastEl || !toastMsg) return;
    clearTimeout(toastT);
    toastHovered = false;
    undoCb = onUndo;
    toastMsg.textContent = msg;
    if (toastUndo) {
      toastUndo.hidden = !onUndo;
      const sp = toastUndo.querySelector("span");
      if (sp) sp.textContent = isAr() ? "تراجع" : "Undo";
    }
    toastEl.style.setProperty("--cd-dur", `${dur}ms`);
    toastEl.classList.remove("timing");
    toastEl.hidden = false;
    void toastEl.offsetWidth;
    toastEl.classList.add("timing");
    scheduleCdToastHide(dur);
  }
  toastUndo?.addEventListener("click", () => {
    clearTimeout(toastT);
    toastEl.hidden = true;
    const fn = undoCb;
    undoCb = null;
    fn?.();
  });

  // Hub Elements
  const hub = document.getElementById("cdSupportHub");
  const ticketsEl = document.getElementById("cdTicketsList");
  const msgsWrap = document.getElementById("cdMsgsWrap");
  const msgsEl = document.getElementById("cdMsgsList");
  const newWrap = document.getElementById("cdNewWrap");
  const stepper = document.getElementById("cdStepper");
  const staffBar = document.getElementById("cdStaffBar");
  const quickRow = document.getElementById("cdQuickRow");
  const topicIn = document.getElementById("cdTopicInput");
  const replyForm = document.getElementById("cdReplyForm");
  const authModal = document.getElementById("cdAuthModal");
  const accountModal = document.getElementById("cdAccountModal");
  const settingsModal = document.getElementById("cdSettingsModal");
  const staffModal = document.getElementById("cdStaffModal");
  const confirmModal = document.getElementById("cdConfirmModal");
  const navDrop = document.getElementById("cdNavProfileDropdown");
  const navAuthBtn = document.getElementById("codevNavAuthBtn");
  const searchIn = document.getElementById("cdSearchInput");
  const statusPill = document.getElementById("cdStatusPill");

  let tickets = [];
  let activeId = null;
  let filter = "all";
  let seenSent = new Set();
  let customAvatar = "";

  const CD_FAQS = {
    en: [
      { q: "Who responds on CODEV Live Support?", a: "Our approved CODEV team members (Green Verified badge) and Founder Hamza Gamal (HG logo + Red Verified badge)." },
      { q: "Can I use CODEV without signing in?", a: "Yes! Browsing products and using tools like Note or Grid works freely without sign-in. Sign in only when chatting with support or syncing across devices." },
      { q: "Are my files and voice messages synced?", a: "Yes, photos, documents, voice recordings, and videos (<5 min) sync reliably in real time across devices." }
    ],
    ar: [
      { q: "من يرد عليّ في دعم فريق CODEV؟", a: "يرد عليك أعضاء فريق CODEV المعتمدون (علامة خضراء موثقة) أو المؤسس حمزة جمال (لوجو HG + علامة حمراء موثقة)." },
      { q: "هل يلزم تسجيل الدخول لاستخدام مواقع CODEV؟", a: "لا، يمكنك استخدام كافة المنتجات بحرية كزائر. تسجيل الدخول مطلوب فقط لمراسلة فريق الدعم أو مزامنة حسابك." },
      { q: "هل الملفات والفيديوهات والرسائل الصوتية متزامنة؟", a: "نعم، يتم حفظ ومزامنة الصور والملفات والتسجيلات الصوتية والفيديوهات (أقل من 5 دقائق) تلقائيًا." }
    ]
  };

  function showConfirm({ title, msg, okLabel }) {
    return new Promise((res) => {
      if (!confirmModal) { res(true); return; }
      document.getElementById("cdConfirmTitle").textContent = title;
      document.getElementById("cdConfirmMsg").textContent = msg;
      const okBtn = document.getElementById("cdConfirmOkBtn");
      const cancelBtn = document.getElementById("cdConfirmCancelBtn");
      okBtn.textContent = okLabel || (isAr() ? "تأكيد" : "Confirm");
      cancelBtn.textContent = isAr() ? "إلغاء" : "Cancel";
      confirmModal.hidden = false;
      const close = (val) => {
        confirmModal.hidden = true;
        okBtn.onclick = null; cancelBtn.onclick = null;
        document.getElementById("cdConfirmBackdrop").onclick = null;
        res(val);
      };
      okBtn.onclick = () => close(true);
      cancelBtn.onclick = () => close(false);
      document.getElementById("cdConfirmBackdrop").onclick = () => close(false);
    });
  }

  function renderFaqs() {
    const el = document.getElementById("cdFaqList");
    if (!el) return;
    const list = CD_FAQS[lang()] || CD_FAQS.en;
    el.innerHTML = list.map((f) => `<div class="cd-faq-item"><button type="button" class="cd-faq-q"><span>${esc(f.q)}</span><i class="fa-solid fa-chevron-down" style="font-size:11px;"></i></button><div class="cd-faq-a">${esc(f.a)}</div></div>`).join("");
  }

  function applyTexts() {
    const ar = isAr();
    const map = {
      cdSupportHeading: ar ? "الدعم المباشر لفريق CODEV" : "CODEV Live Support",
      cdSupportSub: ar ? "تحدث مباشرة مع فريق CODEV — سيرد عليك أحد أعضاء الفريق أو حمزة قريبًا." : "Chat live with the CODEV team — a team member or Hamza will reply shortly.",
      cdConvListTitle: ar ? "المحادثات" : "Conversations",
      cdWelcomeTitle: ar ? "كيف يمكن لفريق CODEV مساعدتك؟" : "How can the CODEV team help you?",
      cdWelcomeDesc: ar ? "انتظر ردًا من أحد أعضاء فريق CODEV المعتمدين أو المؤسس حمزة جمال." : "Wait for a response from one of our official CODEV team members or Hamza Gamal.",
      cdRecentsLabel: ar ? "الأخيرة" : "Recents",
      cdRailRecentsLabel: ar ? "الأخيرة" : "Recents"
    };
    Object.entries(map).forEach(([id, txt]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    });
    if (!activeId) {
      const at = document.getElementById("cdActiveTitle"); if (at) at.textContent = ar ? "دعم فريق CODEV" : "CODEV Team Support";
      const am = document.getElementById("cdActiveMeta"); if (am) am.textContent = ar ? "سيرد عليك عضو من الفريق أو حمزة قريبًا" : "A CODEV team member or Hamza will reply soon";
    }
    const cdMap = ar ? {
      signInBtn: "تسجيل الدخول", menuAccount: "الملف الشخصي", menuSettings: "الإعدادات",
      teamRespondersMenu: "أعضاء فريق الدعم", menuSignOut: "تسجيل الخروج", newConvBtn: "محادثة جديدة",
      allFilter: "الكل", bannedFilter: "المحظورين",
      stepOpened: "اتفتحت", stepReviewing: "قيد المراجعة", stepReplied: "اترد عليك",
      topicWeb: "تطوير موقع/تطبيق", topicApps: "منتجات Codev", topicCollab: "تعاون معنا", topicIdea: "استفسار عام",
      cardEmailLabel: "البريد الإلكتروني", cardWaLabel: "واتساب", cardWaSub: "تواصل عبر واتساب",
      cardLocLabel: "الموقع", cardLocSub: "الجيزة، مصر",
      profileTitle: "الملف الشخصي", profileSub: "إدارة بيانات حسابك وصورتك.", emailLabel: "البريد / الحساب",
      nameInAppLabel: "الاسم في الموقع", cancelBtn: "إلغاء", saveNameBtn: "حفظ الاسم",
      settingsTitle: "الإعدادات", settingsDesc: "تفضيلات المظهر واللغة والحساب المتزامنة بين كل أجهزتك.",
      sectionAppearance: "المظهر", themeLabel: "الوضع", themeSub: "التبديل بين الوضع الداكن والفاتح.",
      sectionLanguage: "اللغة", langLabel: "اللغة", langSub: "تبديل الواجهة بين العربية والإنجليزية.",
      bossRelaySection: "إشعارات الإيميل التلقائية للعملاء (للمدير)",
      bossRelayDesc: "الصق رابط Google Apps Script مرة واحدة ليبعت إيميل تلقائي للعميل من جيميلك عند الرد (متزامن مع البورتفوليو).",
      saveBtn: "حفظ", copyScriptBtn: "نسخ كود Apps Script (8 سطور)",
      faqTitle: "أسئلة بتتكرر", continueGoogle: "المتابعة باستخدام Google", usePhoneOrEmail: "استخدام الهاتف أو البريد", backBtn: "رجوع",
      teamOverviewTitle: "لوحة إدارة دعم CODEV", teamOverviewDesc: "اختر محادثة من القائمة أو الأخيرة للرد باسم فريق CODEV أو المؤسس."
    } : {
      signInBtn: "Sign in", menuAccount: "Profile", menuSettings: "Settings",
      teamRespondersMenu: "Team Responders", menuSignOut: "Sign Out", newConvBtn: "New Chat",
      allFilter: "All", bannedFilter: "Banned",
      stepOpened: "Opened", stepReviewing: "Reviewing", stepReplied: "Replied",
      topicWeb: "Build Website", topicApps: "Codev Apps", topicCollab: "Collaborate", topicIdea: "Question",
      cardEmailLabel: "Email", cardWaLabel: "WhatsApp", cardWaSub: "Chat on WhatsApp",
      cardLocLabel: "Location", cardLocSub: "Giza , Egypt",
      profileTitle: "Profile", profileSub: "Manage your account details.", emailLabel: "Email / Account",
      nameInAppLabel: "Name in the site", cancelBtn: "Cancel", saveNameBtn: "Save name",
      settingsTitle: "Settings", settingsDesc: "Appearance, language, and account preferences synced across devices.",
      sectionAppearance: "APPEARANCE", themeLabel: "Theme", themeSub: "Switch between Obsidian Dark and Light mode.",
      sectionLanguage: "LANGUAGE", langLabel: "Language", langSub: "Choose English or Arabic interface.",
      bossRelaySection: "CLIENT REPLY EMAILS (BOSS)",
      bossRelayDesc: "Paste your Google Apps Script URL once so clients receive an email from your Gmail on every reply (synced with Portfolio).",
      saveBtn: "Save", copyScriptBtn: "Copy 8-line Apps Script Code",
      faqTitle: "FREQUENTLY ASKED QUESTIONS", continueGoogle: "Continue with Google", usePhoneOrEmail: "Use phone or email", backBtn: "Back",
      teamOverviewTitle: "CODEV Support Console", teamOverviewDesc: "Select a conversation from Recents or the menu to respond as CODEV Team or Founder."
    };
    const emTab = document.getElementById("cdEmailTabBtn");
    const phTab = document.getElementById("cdPhoneTabBtn");
    if (emTab) emTab.textContent = ar ? "البريد" : "Email";
    if (phTab) phTab.textContent = ar ? "الهاتف" : "Phone";
    const authT = document.getElementById("cdAuthTitle");
    const authS = document.getElementById("cdAuthSub");
    if (authT) authT.textContent = ar ? "تسجيل الدخول في CODEV" : "Sign in to CODEV Studio";
    if (authS) authS.textContent = ar ? "سجل الدخول للتحدث مباشرة مع فريق CODEV." : "Chat directly with our official team members.";
    document.querySelectorAll("[data-cd]").forEach((el) => {
      const k = el.getAttribute("data-cd");
      if (cdMap[k] !== undefined) el.textContent = cdMap[k];
    });
    if (topicIn) topicIn.placeholder = ar ? "الموضوع (مثلاً: دعم تطبيق، مشروع مخصص، استفسار)" : "Topic (e.g. App Support, Custom Work, Inquiry)";
    if (searchIn) searchIn.placeholder = ar ? "ابحث في المحادثات..." : "Search conversations...";
    const newIn = document.getElementById("cdNewTextIn");
    const repIn = document.getElementById("cdReplyTextIn");
    if (newIn) newIn.placeholder = ar ? "اكتب رسالتك لفريق CODEV..." : "Write your message to CODEV team...";
    if (repIn) repIn.placeholder = ar ? "اكتب ردك هنا..." : "Write a reply...";
    const darkBtn = document.querySelector('#cdSetThemeSeg [data-cd-theme="dark"]');
    const lightBtn = document.querySelector('#cdSetThemeSeg [data-cd-theme="light"]');
    if (darkBtn) darkBtn.textContent = ar ? "داكن" : "Dark";
    if (lightBtn) lightBtn.textContent = ar ? "فاتح" : "Light";
    document.getElementById("cdHeadNewBtn")?.setAttribute("data-tooltip", ar ? "محادثة جديدة" : "New Chat");
    document.getElementById("cdManageStaffBtn")?.setAttribute("data-tooltip", ar ? "أعضاء الفريق" : "Team Members");
    document.getElementById("cdQuickReplyBtn")?.setAttribute("data-tooltip", ar ? "رد سريع" : "Quick Reply");
    renderFaqs();
    renderLists();
    renderCdSavedAccounts();
  }

  function isVideo(f) { return String(f.type || "").startsWith("video/") || /\.(mp4|webm|mov|m4v|mkv|avi)$/i.test(f.name || ""); }
  function isAudio(f) { return String(f.type || "").startsWith("audio/") || /\.(mp3|wav|m4a|ogg|aac|flac|opus)$/i.test(f.name || ""); }
  function getDur(f, audio) {
    return new Promise((res) => {
      const url = URL.createObjectURL(f);
      const el = document.createElement(audio ? "audio" : "video");
      el.preload = "metadata";
      el.onloadedmetadata = () => { const d = el.duration; URL.revokeObjectURL(url); res(Number.isFinite(d) ? d : null); };
      el.onerror = () => { URL.revokeObjectURL(url); res(null); };
      el.src = url;
    });
  }
  function toUrl(f, max) {
    return new Promise((res) => {
      if (!f || f.size > max) { res(""); return; }
      const r = new FileReader();
      r.onload = () => res(typeof r.result === "string" ? r.result : "");
      r.onerror = () => res("");
      r.readAsDataURL(f);
    });
  }
  function compressImg(f) {
    return new Promise((res) => {
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          const max = 740; let w = img.width, h = img.height;
          if (w > max || h > max) { if (w > h) { h = Math.round(h * max / w); w = max; } else { w = Math.round(w * max / h); h = max; } }
          const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(img, 0, 0, w, h);
          res(c.toDataURL("image/jpeg", 0.68));
        };
        img.onerror = () => res("");
        img.src = r.result;
      };
      r.readAsDataURL(f);
    });
  }

  function createComposer(cfg) {
    const pill = document.getElementById(cfg.pill);
    const pending = document.getElementById(cfg.pending);
    const txtIn = document.getElementById(cfg.txtIn);
    const fileIn = document.getElementById(cfg.fileIn);
    const imgIn = document.getElementById(cfg.imgIn);
    const micBtn = document.getElementById(cfg.micBtn);
    const wBar = document.getElementById(cfg.wBar);
    const wBars = document.getElementById(cfg.wBars);
    const wTimer = document.getElementById(cfg.wTimer);
    const wCancel = document.getElementById(cfg.wCancel);
    const wStop = document.getElementById(cfg.wStop);
    const wSend = document.getElementById(cfg.wSend);

    const state = { images: [], videos: [], audioFiles: [], files: [], audios: [] };
    let spans = [], rec = null, stream = null, ctx = null, analyser = null, raf = null, iv = null, sec = 0, chunks = [], disc = false, autoS = false;
    if (wBars) {
      wBars.innerHTML = Array.from({ length: 58 }, () => "<span></span>").join("");
      spans = Array.from(wBars.querySelectorAll("span"));
    }

    const VOICE_SVG = '<svg viewBox="0 0 20 16" width="15" height="13"><rect x="1.5" y="5" width="2.2" height="6" rx="1.1" fill="currentColor"/><rect x="5.2" y="2" width="2.2" height="12" rx="1.1" fill="currentColor"/><rect x="8.9" y="4" width="2.2" height="8" rx="1.1" fill="currentColor"/><rect x="12.6" y="1.5" width="2.2" height="13" rx="1.1" fill="currentColor"/><rect x="16.3" y="4.5" width="2.2" height="7" rx="1.1" fill="currentColor"/></svg>';

    function syncContentClass() {
      const cnt = state.images.length + state.videos.length + state.audioFiles.length + state.files.length + state.audios.length;
      const hasTxt = Boolean((txtIn?.value || "").trim());
      pill?.classList.toggle("has-attachment", cnt > 0);
      pill?.classList.toggle("has-content", hasTxt || cnt > 0);
    }

    function render() {
      const cnt = state.images.length + state.videos.length + state.audioFiles.length + state.files.length + state.audios.length;
      pending.hidden = cnt === 0;
      syncContentClass();
      const lines = [];
      if (state.images.length || state.videos.length) {
        lines.push('<div class="cd-pending-sub">' +
          state.images.map((s, i) => `<div class="cd-thumb"><img src="${esc(s)}"/><button type="button" data-rm="image" data-i="${i}">×</button></div>`).join("") +
          state.videos.map((v, i) => `<div class="cd-thumb"><video src="${esc(v.preview)}" muted></video><button type="button" data-rm="video" data-i="${i}">×</button></div>`).join("") +
          "</div>");
      }
      if (state.audioFiles.length || state.files.length) {
        lines.push('<div class="cd-pending-sub">' +
          state.audioFiles.map((a, i) => `<div class="cd-pchip"><i class="fa-solid fa-file-audio"></i><span>${esc(a.name)}</span><button type="button" data-rm="audioFile" data-i="${i}">×</button></div>`).join("") +
          state.files.map((f, i) => `<div class="cd-pchip"><i class="fa-solid fa-file"></i><span>${esc(f.name)}</span><button type="button" data-rm="file" data-i="${i}">×</button></div>`).join("") +
          "</div>");
      }
      if (state.audios.length) {
        lines.push('<div class="cd-pending-sub">' +
          state.audios.map((_, i) => `<div class="cd-pchip voice">${VOICE_SVG}<span>${isAr() ? "رسالة صوتية" : "Voice"} (${i + 1})</span><button type="button" data-rm="audio" data-i="${i}">×</button></div>`).join("") +
          "</div>");
      }
      pending.innerHTML = lines.join("");
    }

    pending?.addEventListener("click", (e) => {
      const b = e.target.closest("[data-rm]");
      if (!b) return;
      const k = b.dataset.rm, i = Number(b.dataset.i);
      if (k === "image") state.images.splice(i, 1);
      else if (k === "video") { URL.revokeObjectURL(state.videos[i].preview); state.videos.splice(i, 1); }
      else if (k === "audioFile") state.audioFiles.splice(i, 1);
      else if (k === "file") state.files.splice(i, 1);
      else if (k === "audio") state.audios.splice(i, 1);
      render();
    });

    async function handleFiles(list) {
      for (const f of Array.from(list || [])) {
        if (String(f.type || "").startsWith("image/")) {
          if (state.images.length >= 10) { showToast(isAr() ? "الحد الأقصى 10 صور" : "Max 10 images"); break; }
          const c = await compressImg(f); if (c) state.images.push(c);
        } else if (isVideo(f)) {
          if (state.videos.length + state.audioFiles.length >= 3) { showToast(isAr() ? "الحد الأقصى 3 فيديوهات/صوتيات" : "Max 3 videos/audio files"); break; }
          const d = await getDur(f, false);
          if (d === null || d >= 300) { showToast(isAr() ? "يجب أن يكون الفيديو أقل من 5 دقائق" : "Video must be under 5 min"); continue; }
          const u = await toUrl(f, 25 * 1024 * 1024); if (u) state.videos.push({ data: u, name: f.name, duration: d, preview: URL.createObjectURL(f) });
        } else if (isAudio(f)) {
          if (state.videos.length + state.audioFiles.length >= 3) { showToast(isAr() ? "الحد الأقصى 3 فيديوهات/صوتيات" : "Max 3 videos/audio files"); break; }
          const d = await getDur(f, true);
          if (d === null || d >= 300) { showToast(isAr() ? "يجب أن يكون الملف الصوتي أقل من 5 دقائق" : "Audio must be under 5 min"); continue; }
          const u = await toUrl(f, 25 * 1024 * 1024); if (u) state.audioFiles.push({ data: u, name: f.name, duration: d });
        } else {
          if (state.files.length >= 5) { showToast(isAr() ? "الحد الأقصى 5 ملفات" : "Max 5 files"); break; }
          const u = await toUrl(f, 8 * 1024 * 1024); if (u) state.files.push({ data: u, name: f.name });
        }
      }
      render();
    }

    txtIn?.addEventListener("input", syncContentClass);
    imgIn?.addEventListener("change", async (e) => { await handleFiles(e.target.files); e.target.value = ""; });
    fileIn?.addEventListener("change", async (e) => { await handleFiles(e.target.files); e.target.value = ""; });

    function stopWave() {
      clearInterval(iv); cancelAnimationFrame(raf);
      spans.forEach((s) => { s.style.height = "3px"; s.classList.remove("hot"); });
      pill.classList.remove("is-recording"); wBar.hidden = true;
      stream?.getTracks?.().forEach((t) => t.stop()); stream = null;
      if (ctx) { ctx.close().catch(() => {}); ctx = null; } analyser = null;
    }

    micBtn?.addEventListener("click", async () => {
      if (state.audios.length >= 3) { showToast(isAr() ? "الحد الأقصى 3 تسجيلات صوتية" : "Max 3 voice messages"); return; }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        chunks = []; disc = false; autoS = false; sec = 0;
        const Ctx = window.AudioContext || window.webkitAudioContext;
        ctx = new Ctx(); analyser = ctx.createAnalyser(); analyser.fftSize = 64;
        ctx.createMediaStreamSource(stream).connect(analyser);
        rec = new MediaRecorder(stream);
        rec.ondataavailable = (ev) => { if (ev.data.size > 0) chunks.push(ev.data); };
        rec.onstop = async () => {
          stopWave();
          if (disc || !chunks.length) return;
          const b = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
          const u = await toUrl(b, 680 * 1024);
          if (u) { state.audios.push(u); render(); if (autoS) cfg.onSend?.(); }
        };
        rec.start();
        pill.classList.add("is-recording"); wBar.hidden = false; wTimer.textContent = "0:00";
        const data = new Uint8Array(analyser.frequencyBinCount);
        const loop = () => {
          if (!analyser) return;
          analyser.getByteFrequencyData(data);
          spans.forEach((s, i) => {
            const amp = data[Math.min(data.length - 1, Math.floor(i * data.length / spans.length))] || 0;
            const hot = amp > 10; s.classList.toggle("hot", hot);
            s.style.height = hot ? `${Math.max(4, Math.min(24, Math.round(amp / 10)))}px` : "3px";
          });
          raf = requestAnimationFrame(loop);
        };
        loop();
        iv = setInterval(() => { sec += 1; wTimer.textContent = fmtDur(sec); if (sec >= 60 && rec.state === "recording") rec.stop(); }, 1000);
      } catch { showToast(isAr() ? "يرجى السماح بالمايكروفون" : "Allow microphone"); }
    });
    wCancel?.addEventListener("click", () => { disc = true; if (rec?.state === "recording") rec.stop(); else stopWave(); });
    wStop?.addEventListener("click", () => { disc = false; autoS = false; if (rec?.state === "recording") rec.stop(); });
    wSend?.addEventListener("click", () => { disc = false; autoS = true; if (rec?.state === "recording") rec.stop(); });

    return {
      txtIn,
      payload: () => ({ text: (txtIn?.value || "").trim(), images: state.images.slice(), videos: state.videos.map((v) => ({ data: v.data, name: v.name, duration: v.duration })), audioFiles: state.audioFiles.slice(), files: state.files.slice(), audios: state.audios.slice() }),
      clear: () => { if (txtIn) txtIn.value = ""; state.images = []; state.videos = []; state.audioFiles = []; state.files = []; state.audios = []; render(); }
    };
  }

  const newC = createComposer({ pill: "cdNewPill", pending: "cdNewPending", txtIn: "cdNewTextIn", fileIn: "cdNewFileIn", imgIn: "cdNewImgIn", micBtn: "cdNewMicBtn", wBar: "cdNewWaveBar", wBars: "cdNewWaveBars", wTimer: "cdNewWaveTimer", wCancel: "cdNewWaveCancel", wStop: "cdNewWaveStop", wSend: "cdNewWaveSend", onSend: () => document.getElementById("cdNewSendBtn")?.click() });
  const repC = createComposer({ pill: "cdReplyPill", pending: "cdReplyPending", txtIn: "cdReplyTextIn", fileIn: "cdReplyFileIn", imgIn: "cdReplyImgIn", micBtn: "cdReplyMicBtn", wBar: "cdReplyWaveBar", wBars: "cdReplyWaveBars", wTimer: "cdReplyWaveTimer", wCancel: "cdReplyWaveCancel", wStop: "cdReplyWaveStop", wSend: "cdReplyWaveSend", onSend: () => replyForm?.requestSubmit?.() });

  const VERIFY_SVG = '<svg width="9" height="9" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 8.5 6.5 12 13 4.5"/></svg>';
  const TICK_1 = '<svg width="14" height="11" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><polyline points="2.5 6.5 6.2 10 13.5 2.5"/></svg>';
  const TICK_2 = '<svg width="17" height="11" viewBox="0 0 21 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><polyline points="1.8 6.5 5.4 10 12.2 2.5"/><polyline points="7.5 6.5 11.1 10 18.5 2.5"/></svg>';
  const BAR_H = [6, 10, 15, 8, 18, 12, 16, 7, 14, 19, 11, 15, 9, 17, 13, 8, 16, 12, 18, 9, 14, 11, 7, 10];
  const audioHtml = (src) => `<div class="cd-audio-player"><button type="button" class="cd-audio-play"><i class="fa-solid fa-play"></i></button><div class="cd-audio-bars">${BAR_H.map((h) => `<span style="height:${h}px"></span>`).join("")}</div><span class="cd-audio-time">0:00</span><audio preload="metadata" src="${esc(src)}" hidden></audio></div>`;

  let activeAudio = null;
  msgsEl?.addEventListener("click", (e) => {
    const p = e.target.closest(".cd-audio-player");
    if (!p) return;
    const a = p.querySelector("audio");
    if (e.target.closest(".cd-audio-bars") && a.duration > 0) {
      const r = p.querySelector(".cd-audio-bars").getBoundingClientRect();
      a.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * a.duration;
      return;
    }
    if (e.target.closest(".cd-audio-play")) {
      if (activeAudio && activeAudio !== a) activeAudio.pause();
      if (a.paused) { activeAudio = a; a.play().catch(() => {}); } else a.pause();
    }
  });

  let lastMsgs = [];
  function isVisitorMsgLocked(msgId) {
    if (chat.isTeam()) return false;
    const idx = lastMsgs.findIndex((x) => x.id === msgId);
    if (idx === -1) return false;
    return lastMsgs.slice(idx + 1).some((later) => later.senderRole === "founder" || later.senderRole === "admin" || later.senderRole === "staff");
  }

  const CD_GUEST_TK_KEY = "cd_guest_tickets_v1";
  const CD_GUEST_MSG_KEY = "cd_guest_msgs_v1";
  const loadCdGuestTks = () => { try { const a = JSON.parse(localStorage.getItem(CD_GUEST_TK_KEY) || "[]"); return Array.isArray(a) ? a : []; } catch { return []; } };
  const saveCdGuestTks = (a) => { try { localStorage.setItem(CD_GUEST_TK_KEY, JSON.stringify(a || [])); } catch {} };
  const loadCdGuestMsgs = () => { try { const o = JSON.parse(localStorage.getItem(CD_GUEST_MSG_KEY) || "{}"); return o && typeof o === "object" ? o : {}; } catch { return {}; } };
  const saveCdGuestMsgs = (o) => { try { localStorage.setItem(CD_GUEST_MSG_KEY, JSON.stringify(o || {})); } catch {} };
  const cdGuestBannerHtml = () => {
    const msg = isAr()
      ? "وضع الضيف: محادثتك مؤقتة ومحفوظة على هذا الجهاز فقط ولن تصل لفريق CODEV. سجّل الدخول للمزامنة والإرسال المباشر."
      : "Guest Mode: Temporary chat saved on this device only. Sign in to send live to CODEV Team.";
    const btn = isAr() ? "تسجيل الدخول" : "Sign in";
    return `<div class="guest-temp-banner"><span class="gtb-text"><i class="fa-solid fa-triangle-exclamation"></i><span>${esc(msg)}</span></span><button type="button" class="gtb-btn" data-cd-guest-signin="1">${esc(btn)}</button></div>`;
  };
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-cd-guest-signin]")) openAuth(false);
  });

  function renderMsgs(msgs) {
    if (!msgsEl) return;
    lastMsgs = Array.isArray(msgs) ? msgs : [];
    const user = chat.getUser();
    const isGuestTk = !user && String(activeId || "").startsWith("guest_");
    const topBanner = isGuestTk ? cdGuestBannerHtml() : "";
    const tkPool = user ? tickets : loadCdGuestTks();
    const tk = tkPool.find((x) => x.id === activeId);
    const seen = Boolean(tk?.seenByAdmin || tk?.status === "replied");
    const seenAt = Number(tk?.seenByAdminAt || 0);
    const meUid = user?.uid || "guest_local";
    const amTeam = Boolean(user && chat.isTeam());
    const amFounder = Boolean(user && chat.isFounder());
    msgsEl.innerHTML = topBanner + msgs.map((m, idx) => {
      const founderMsg = m.senderRole === "founder" || m.senderRole === "admin";
      const staffMsg = m.senderRole === "staff";
      const teamSide = founderMsg || staffMsg;
      const cls = teamSide ? "from-team" : "from-visitor";
      const rowCls = teamSide ? "row-team" : "row-visitor";
      let senderHtml = "";
      let outerAvHtml = "";
      if (founderMsg) {
        outerAvHtml = `<img class="cd-outer-av hg" src="./logos/hg.png" alt="HG"/>`;
        senderHtml = `<div class="cd-sender is-founder"><span class="cd-vbadge red" title="Founder">${VERIFY_SVG}</span><span>Hamza Gamal</span></div>`;
      } else if (staffMsg) {
        const nm = m.senderName || "CODEV Team";
        outerAvHtml = m.senderPhoto ? `<img class="cd-outer-av" src="${esc(m.senderPhoto)}" alt=""/>` : `<span class="cd-outer-av">${esc(nm[0].toUpperCase())}</span>`;
        senderHtml = `<div class="cd-sender is-staff"><span class="cd-vbadge green" title="CODEV Team">${VERIFY_SVG}</span><span>${esc(nm)}</span></div>`;
      } else {
        const ph = m.senderPhoto || tk?.visitorPhoto || "";
        const nm = m.senderName || tk?.visitorName || "Visitor";
        outerAvHtml = ph ? `<img class="cd-outer-av" src="${esc(ph)}" alt=""/>` : `<span class="cd-outer-av">${esc(nm[0].toUpperCase())}</span>`;
        senderHtml = `<div class="cd-sender"><span>${esc(nm)}</span></div>`;
      }
      const hasTeamReplyAfter = !amTeam && msgs.slice(idx + 1).some((later) => later.senderRole === "founder" || later.senderRole === "admin" || later.senderRole === "staff");
      const canMod = Boolean(m.id && (amFounder || (meUid && m.senderUid === meUid && (amTeam || !hasTeamReplyAfter))));
      const acts = canMod
        ? `<div class="cd-msg-actions">${m.text ? `<button type="button" class="cd-act-btn edit" data-cd-edit="${esc(m.id)}"><i class="fa-solid fa-pen"></i></button>` : ""}<button type="button" class="cd-act-btn del" data-cd-del="${esc(m.id)}"><i class="fa-solid fa-trash"></i></button></div>`
        : "";
      const txtHtml = m.text ? `<div class="cd-msg-text" data-raw="${esc(m.text)}">${esc(m.text).replace(/\n/g, "<br>")}</div>` : "";
      const editedTag = m.editedAt ? `<span class="cd-edited-tag">${isAr() ? "(معدّلة)" : "(edited)"}</span>` : "";
      const imgs = (m.images || []).length ? `<div class="cd-bubble-media">${m.images.map((s) => `<img src="${esc(s)}"/>`).join("")}</div>` : "";
      const vids = (m.videos || []).map((v) => v.chunked ? `<div data-cd-hyd="${esc(v.mediaId)}" data-kind="video">${isAr() ? "جاري تحميل الفيديو..." : "Loading video..."}</div>` : `<video style="max-width:260px;border-radius:10px;margin-top:6px;" controls playsinline src="${esc(v.data)}"></video>`).join("");
      const afs = (m.audioFiles || []).map((a) => a.chunked ? `<div data-cd-hyd="${esc(a.mediaId)}" data-kind="audio">${isAr() ? "جاري تحميل الصوت..." : "Loading..."}</div>` : audioHtml(a.data)).join("");
      const auds = (m.audios || []).map((a) => typeof a === "object" && a.chunked ? `<div data-cd-hyd="${esc(a.mediaId)}" data-kind="audio">${isAr() ? "جاري تحميل الصوت..." : "Loading..."}</div>` : audioHtml(typeof a === "string" ? a : a.data)).join("");
      const fls = (m.files || []).map((f) => f.chunked ? `<div data-cd-hyd="${esc(f.mediaId)}" data-kind="file" data-name="${esc(f.name)}">${esc(f.name)}</div>` : `<a class="cd-pchip" style="margin-top:6px;text-decoration:none;color:inherit;" href="${esc(f.data)}" download="${esc(f.name)}"><i class="fa-solid fa-file-arrow-down"></i> ${esc(f.name)}</a>`).join("");
      let ticks = "";
      if (!teamSide) {
        const deliv = m.delivered !== false && tk?.status !== "opened";
        const isMsgSeen = deliv && seen && (!seenAt || Number(m.createdAt) <= seenAt);
        ticks = !deliv ? TICK_1 : `<span class="cd-ticks ${isMsgSeen ? "seen" : ""}">${TICK_2}</span>`;
      }
      return `<div class="cd-msg-row ${rowCls}">${outerAvHtml}<div class="cd-bubble ${cls}">${senderHtml}${txtHtml}${imgs}${vids}${afs}${auds}${fls}<div class="cd-time">${editedTag}${fmtTime(m.createdAt)} ${ticks}</div></div>${acts}</div>`;
    }).join("");
    msgsEl.scrollTop = msgsEl.scrollHeight;
    msgsEl.querySelectorAll(".cd-audio-player audio").forEach((a) => {
      const wrap = a.closest(".cd-audio-player"), ic = wrap.querySelector("i"), tm = wrap.querySelector(".cd-audio-time"), sp = Array.from(wrap.querySelectorAll(".cd-audio-bars span"));
      const upd = () => {
        if (tm) tm.textContent = fmtDur(a.currentTime > 0 && !a.paused ? a.currentTime : a.duration);
        const c = a.duration > 0 ? Math.round((a.currentTime / a.duration) * sp.length) : 0;
        sp.forEach((s, i) => s.classList.toggle("played", i < c));
      };
      a.addEventListener("loadedmetadata", upd); a.addEventListener("timeupdate", upd);
      a.addEventListener("play", () => { ic.className = "fa-solid fa-pause"; upd(); });
      a.addEventListener("pause", () => { ic.className = "fa-solid fa-play"; });
      a.addEventListener("ended", () => { ic.className = "fa-solid fa-play"; sp.forEach((s) => s.classList.remove("played")); });
    });
    msgsEl.querySelectorAll("[data-cd-hyd]").forEach(async (slot) => {
      const url = await chat.loadChunkedMedia(activeId, slot.dataset.cdHyd);
      if (!url || !slot.isConnected) return;
      if (slot.dataset.kind === "video") slot.outerHTML = `<video style="max-width:260px;border-radius:10px;margin-top:6px;" controls playsinline src="${esc(url)}"></video>`;
      else if (slot.dataset.kind === "audio") slot.outerHTML = audioHtml(url);
      else slot.outerHTML = `<a class="cd-pchip" style="margin-top:6px;text-decoration:none;color:inherit;" href="${esc(url)}" download="${esc(slot.dataset.name || "file")}"><i class="fa-solid fa-file-arrow-down"></i> ${esc(slot.dataset.name || "File")}</a>`;
    });
  }

  function renderLists() {
    const railWrap = document.getElementById("cdRailRecentsWrap");
    const railList = document.getElementById("cdRailRecentsList");
    const bossWrap = document.getElementById("cdTeamRecentsWrap");
    const bossList = document.getElementById("cdTeamRecentsList");
    const user = chat.getUser();
    const amTeam = chat.isTeam();

    if (railWrap && railList) {
      if (!user || !tickets.length) { railWrap.hidden = true; railList.innerHTML = ""; }
      else {
        railWrap.hidden = false;
        railList.innerHTML = tickets.slice(0, 8).map((tk) => `<button type="button" class="cd-rrp-item" data-open-tk="${esc(tk.id)}"><span class="cd-ti-dot ${tk.status === "replied" ? "replied" : ""}"></span><strong>${esc(tk.title || tk.visitorName || "Chat")}</strong></button>`).join("");
      }
    }
    if (bossWrap && bossList) {
      if (!user || !amTeam || !tickets.length) { bossWrap.hidden = true; bossList.innerHTML = ""; }
      else {
        bossWrap.hidden = false;
        bossList.innerHTML = tickets.slice(0, 4).map((tk) => `<button type="button" class="cd-recent-pill" data-open-tk="${esc(tk.id)}"><span class="cd-ti-dot ${tk.status === "replied" ? "replied" : ""}"></span><strong>${esc((tk.visitorName ? tk.visitorName + ": " : "") + tk.title)}</strong></button>`).join("");
      }
    }
    const ovBox = document.getElementById("cdTeamOverviewBox");
    const visWrap = document.getElementById("cdVisitorStartWrap");
    if (ovBox) ovBox.hidden = !amTeam;
    if (visWrap) visWrap.hidden = amTeam;
    let cdStartBanner = document.getElementById("cdStartGuestBanner");
    if (!user && visWrap) {
      if (!cdStartBanner) {
        cdStartBanner = document.createElement("div");
        cdStartBanner.id = "cdStartGuestBanner";
        visWrap.prepend(cdStartBanner);
      }
      cdStartBanner.innerHTML = cdGuestBannerHtml();
      cdStartBanner.hidden = false;
    } else if (cdStartBanner) {
      cdStartBanner.hidden = true;
    }
    const activeTk = tickets.find((x) => x.id === activeId);
    const banned = Boolean(user) && !amTeam && (chat.isBanned() || tickets.some((x) => x.ownerBanned));
    const nb = document.getElementById("cdNewBannedLock"); if (nb) nb.hidden = !banned;
    const nf = document.getElementById("cdNewFields"); if (nf) nf.hidden = banned;
    const rb = document.getElementById("cdReplyBannedLock"); if (rb) rb.hidden = !banned;
    if (replyForm) replyForm.hidden = banned;
    let cdBanStrip = document.getElementById("cdAdminBanInfoStrip");
    if (amTeam && activeTk?.ownerBanned && replyForm) {
      if (!cdBanStrip) {
        cdBanStrip = document.createElement("div");
        cdBanStrip.id = "cdAdminBanInfoStrip";
        cdBanStrip.className = "admin-ban-info-strip";
        replyForm.before(cdBanStrip);
      }
      cdBanStrip.innerHTML = `<i class="fa-solid fa-shield-halved"></i><span>${esc(isAr() ? "هذا المستخدم محظور من الرد — يمكنك الإرسال بحرية كعضو فريق." : "User is banned from sending — Team can still reply.")}</span>`;
      cdBanStrip.hidden = false;
    } else if (cdBanStrip) {
      cdBanStrip.hidden = true;
    }

    if (!ticketsEl) return;
    const pool = user ? tickets : loadCdGuestTks();
    if (!user && !pool.length) { ticketsEl.innerHTML = `<div style="padding:16px;font-size:12.5px;color:var(--muted);text-align:center;">${isAr() ? "المحادثات المؤقتة على جهازك ستظهر هنا" : "Local temporary guest chats appear here"}</div>`; return; }
    const q = (searchIn?.value || "").trim().toLowerCase();
    const vis = pool.filter((tk) => {
      if (filter === "banned" && !tk.ownerBanned) return false;
      if (filter === "unanswered" && tk.status === "replied") return false;
      if (filter === "replied" && tk.status !== "replied") return false;
      if (q && !`${tk.title || ""} ${tk.visitorName || ""} ${tk.lastMessage || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
    ticketsEl.innerHTML = vis.length
      ? vis.map((tk) => `<button type="button" class="cd-ticket-item ${tk.id === activeId ? "active" : ""}" data-open-tk="${esc(tk.id)}"><div class="cd-ti-top"><span class="cd-ti-dot ${tk.status === "replied" ? "replied" : ""}"></span><strong>${esc(tk.title)}</strong></div><div class="cd-ti-prev">${esc(tk.lastMessage || "")}</div></button>`).join("")
      : `<div style="padding:16px;font-size:12.5px;color:var(--muted);text-align:center;">${isAr() ? "لا توجد محادثات" : "No conversations"}</div>`;
  }

  function openTicket(id) {
    const user = chat.getUser();
    const isGuestTk = !user && String(id || "").startsWith("guest_");
    const pool = user ? tickets : loadCdGuestTks();
    const tk = pool.find((x) => x.id === id);
    if (!tk) {
      activeId = null; newWrap.hidden = false; msgsWrap.hidden = true; stepper.hidden = true; staffBar.hidden = true;
      if (statusPill) statusPill.hidden = true;
      applyTexts();
      return;
    }
    activeId = id;
    setCdSideOpen(false);
    newWrap.hidden = true; msgsWrap.hidden = false; stepper.hidden = false;
    document.getElementById("cdActiveTitle").textContent = tk.title;
    document.getElementById("cdActiveMeta").textContent = isGuestTk ? (isAr() ? "محادثة ضيف (محفوظة على الجهاز)" : "Guest Chat (Device-Only)") : `#${tk.ticketNumber} • ${tk.visitorName}`;
    if (statusPill) {
      statusPill.hidden = false;
      const st = tk.status || "opened";
      statusPill.textContent = isGuestTk ? (isAr() ? "محلي مؤقت" : "Local Only") : (isAr() ? (st === "replied" ? "اترد عليك" : st === "reviewing" ? "قيد المراجعة" : "اتفتحت") : st);
    }
    const order = ["opened", "reviewing", "replied"], idx = Math.max(0, order.indexOf(tk.status || "opened"));
    stepper.querySelectorAll(".step-node").forEach((n, i) => { n.classList.toggle("done", i < idx || (i === idx && tk.status === "replied")); n.classList.toggle("active", i === idx); });
    stepper.querySelectorAll(".step-line").forEach((l, i) => l.classList.toggle("done", i < idx));
    staffBar.hidden = !(user && chat.isTeam());
    const rnBtn = document.getElementById("cdRenameTicketBtn");
    if (rnBtn) rnBtn.hidden = !(user && chat.isTeam());
    const pinBtn = document.getElementById("cdPinBtn");
    if (pinBtn) {
      pinBtn.classList.toggle("is-active", Boolean(tk.pinned));
      pinBtn.setAttribute("data-tooltip", tk.pinned ? (isAr() ? "إلغاء التثبيت" : "Unpin") : (isAr() ? "تثبيت" : "Pin"));
    }
    const banBtn = document.getElementById("cdBanBtn");
    if (banBtn) {
      banBtn.classList.toggle("is-active", Boolean(tk.ownerBanned));
      banBtn.setAttribute("data-tooltip", tk.ownerBanned ? (isAr() ? "فك الحظر" : "Unban") : (isAr() ? "حظر المستخدم" : "Ban User"));
    }
    if (user && chat.isTeam() && !tk.seenByAdmin && !seenSent.has(id)) { seenSent.add(id); chat.markTicketSeen(id); }
    renderLists();
    if (isGuestTk) { chat.stopMsgs(); renderMsgs(loadCdGuestMsgs()[id] || []); }
    else chat.watchMessages(id, renderMsgs);
  }

  let cdRelayUrl = "";
  const CD_SAVED_KEY = "hg_saved_accounts_v1";
  const CD_APPS_SCRIPT = `function doPost(e) {\n  var d = JSON.parse(e.postData.contents);\n  MailApp.sendEmail({\n    to: d.to,\n    subject: "New reply on " + (d.title || "your message"),\n    body: "Hi " + (d.visitorName || "") + ",\\n\\nHamza / CODEV Team replied:\\n" + d.reply + "\\n\\nOpen chat: " + d.link\n  });\n  return ContentService.createTextOutput("ok");\n}`;

  function loadCdSavedAccs() {
    try {
      const a = JSON.parse(localStorage.getItem(CD_SAVED_KEY) || "[]");
      const localList = Array.isArray(a) ? a.filter((x) => x && x.uid) : [];
      const vaultList = (chat.getSavedAccounts?.() || []).map((v) => ({
        uid: v.uid,
        name: v.displayName || v.email?.split("@")[0] || v.phoneNumber || "User",
        email: v.email || "",
        phone: v.phoneNumber || "",
        photo: v.photoURL || "",
        provider: v.provider || "email",
        lastUsed: Number(v.lastActiveAt || Date.now())
      }));
      const merged = new Map();
      localList.forEach((x) => merged.set(x.uid, x));
      vaultList.forEach((v) => merged.set(v.uid, { ...(merged.get(v.uid) || {}), ...v }));
      return [...merged.values()].sort((x, y) => Number(y.lastUsed || 0) - Number(x.lastUsed || 0)).slice(0, 6);
    } catch { return []; }
  }
  function saveCdAcc(u, extraPhoto) {
    if (!u?.uid) return;
    const raw = String(extraPhoto || u.photoURL || "");
    const safePhoto = raw && (!raw.startsWith("data:") || raw.length < 16000) ? raw : "";
    const pid = String(u.providerData?.[0]?.providerId || u.provider || "");
    const provider = pid.includes("google") ? "google" : (u.phoneNumber && !u.email ? "phone" : "email");
    const entry = { uid: u.uid, name: String(u.displayName || u.email?.split("@")[0] || u.phoneNumber || "User").slice(0, 50), email: String(u.email || ""), phone: String(u.phoneNumber || ""), photo: safePhoto, provider, lastUsed: Date.now() };
    const next = [entry, ...loadCdSavedAccs().filter((x) => x.uid !== u.uid)].slice(0, 6);
    try { localStorage.setItem(CD_SAVED_KEY, JSON.stringify(next)); } catch {}
  }
  function renderCdSavedAccounts() {
    const activeUid = chat.getUser()?.uid || "";
    const list = loadCdSavedAccs();
    const ar = isAr();
    const hdr = ar ? "التبديل بين الحسابات" : "Switch Account";
    const rows = (cls) => list.map((acc) => {
      const av = acc.photo ? `<img src="${esc(acc.photo)}" alt=""/>` : esc((acc.name || "U")[0].toUpperCase());
      const act = activeUid && acc.uid === activeUid;
      return `<div class="${cls} ${act ? "is-active" : ""}" data-cd-sw-acc="${esc(acc.uid)}" role="button" tabindex="0">
        <span class="cd-acc-av">${av}</span>
        <div class="cd-acc-meta"><strong>${esc(acc.name)}</strong><small>${esc(acc.email || acc.phone || acc.provider)}</small></div>
        ${act ? '<span class="cd-acc-dot"></span>' : `<button type="button" class="cd-acc-rm" data-cd-rm-acc="${esc(acc.uid)}">×</button>`}
      </div>`;
    }).join("") + `<div class="${cls}" data-cd-add-acc="1" role="button" tabindex="0">
      <span class="cd-acc-av"><i class="fa-solid fa-plus" style="font-size:10px;"></i></span>
      <div class="cd-acc-meta"><strong>${ar ? "إضافة / حساب آخر" : "Use another account"}</strong></div>
    </div>`;
    ["cdNpdSavedIn", "cdNpdSavedOut"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (list.length < 2) { el.hidden = true; el.innerHTML = ""; return; }
      el.hidden = false;
      el.innerHTML = `<div class="cd-saved-kicker">${hdr}</div>${rows("cd-acc-row")}`;
    });
    const setBox = document.getElementById("cdSetAccountsBox");
    if (setBox) {
      if (list.length < 2) { setBox.hidden = true; setBox.innerHTML = ""; }
      else {
        setBox.hidden = false;
        setBox.innerHTML = `<div class="cd-set-kicker">${ar ? "الحسابات المسجلة" : "ACCOUNTS"}</div><div class="cd-set-acc-list">${rows("cd-set-acc-row")}</div>`;
      }
    }
  }
  document.addEventListener("click", async (e) => {
    const rm = e.target.closest("[data-cd-rm-acc]");
    if (rm) {
      e.stopPropagation();
      const rmUid = rm.dataset.cdRmAcc;
      const next = loadCdSavedAccs().filter((x) => x.uid !== rmUid);
      try { localStorage.setItem(CD_SAVED_KEY, JSON.stringify(next)); } catch {}
      window.CodevApi?.removeSavedAccount?.(rmUid);
      renderCdSavedAccounts();
      return;
    }
    if (e.target.closest("[data-cd-add-acc]")) {
      if (navDrop) navDrop.hidden = true;
      if (settingsModal) settingsModal.hidden = true;
      openAuth(true);
      return;
    }
    const sw = e.target.closest("[data-cd-sw-acc]");
    if (!sw) return;
    const acc = loadCdSavedAccs().find((x) => x.uid === sw.dataset.cdSwAcc);
    if (!acc) return;
    if (chat.getUser()?.uid === acc.uid) { if (navDrop) navDrop.hidden = true; showToast(isAr() ? "أنت بالفعل على هذا الحساب" : "Already on this account"); return; }
    if (navDrop) navDrop.hidden = true;
    if (settingsModal) settingsModal.hidden = true;
    const sso = chat.getPendingSsoUser();
    if (sso && sso.uid === acc.uid) { chat.acceptSso(); return; }
    if (chat.switchAccount) {
      try {
        await chat.switchAccount(acc.uid);
        showToast(isAr() ? `تم التبديل إلى ${acc.name}` : `Switched to ${acc.name}`);
        return;
      } catch (err) {
        if (err?.code !== "auth/session-expired" && err?.code !== "auth/account-not-found") {
          showToast(isAr() ? "تعذر تبديل الحساب" : "Switch failed");
          return;
        }
      }
    }
    if (acc.provider === "google") {
      try { await chat.signInGoogle(acc.email); } catch { showToast(isAr() ? "تعذر تبديل الحساب" : "Switch failed"); }
      return;
    }
    openAuth(true);
    document.getElementById("cdAuthChoiceStep").hidden = true;
    document.getElementById("cdAuthMethodsStep").hidden = false;
    if (acc.provider === "phone") {
      document.getElementById("cdPhoneTabBtn")?.click();
      const ph = document.getElementById("cdPhoneIn"); if (ph) { ph.value = acc.phone || ""; ph.focus(); }
    } else {
      document.getElementById("cdEmailTabBtn")?.click();
      createMode = false;
      document.getElementById("cdAuthName").hidden = true;
      document.getElementById("cdEmailSubmitBtn").textContent = isAr() ? "تسجيل الدخول" : "Sign In";
      const em = document.getElementById("cdAuthEmail"); if (em) em.value = acc.email || "";
      const pw = document.getElementById("cdAuthPwd"); if (pw) { pw.value = ""; pw.focus(); }
    }
  });

  // Email notifications are now sent directly by codev-backend SMTP on every new ticket & reply
  function sendCodevEmailPing() {}
  function sendCdVisitorReplyEmail() {}

  document.getElementById("cdNewSendBtn")?.addEventListener("click", async () => {
    const p = newC.payload();
    const hasMedia = p.images?.length || p.videos?.length || p.audioFiles?.length || p.files?.length || p.audios?.length;
    if (!p.text && !hasMedia) return;
    const titleVal = (topicIn?.value || "").trim() || (isAr() ? "استفسار لفريق CODEV" : "CODEV Inquiry");
    if (!chat.getUser()) {
      const now = Date.now();
      const gid = "guest_" + now;
      const gTks = loadCdGuestTks();
      gTks.unshift({ id: gid, title: titleVal, visitorName: isAr() ? "ضيف (محلي)" : "Guest", status: "opened", lastMessage: p.text || "[Attachment]", createdAt: now, updatedAt: now });
      saveCdGuestTks(gTks);
      const map = loadCdGuestMsgs();
      map[gid] = [{ id: "gmsg_" + now, senderUid: "guest_local", senderName: isAr() ? "أنت (ضيف)" : "You (Guest)", senderRole: "visitor", ...p, createdAt: now }];
      saveCdGuestMsgs(map);
      if (topicIn) topicIn.value = "";
      newC.clear();
      showToast(isAr() ? "تم حفظ الرسالة محليًا على جهازك (وضع الضيف)" : "Saved locally on this device (Guest Mode)");
      openTicket(gid);
      return;
    }
    try {
      const created = await chat.createTicket({ title: titleVal, senderPhoto: customAvatar || chat.getUser()?.photoURL || "", ...p });
      sendCodevEmailPing(titleVal, p.text);
      if (topicIn) topicIn.value = "";
      newC.clear();
      showToast(isAr() ? "تم إرسال رسالتك لفريق CODEV بنجاح!" : "Message sent to CODEV team!");
      openTicket(created.id);
    } catch { showToast(isAr() ? "تعذر إرسال الرسالة حاليًا" : "Could not send message."); }
  });

  replyForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!activeId) return;
    const p = repC.payload();
    if (!p.text && !p.images?.length && !p.videos?.length && !p.audioFiles?.length && !p.files?.length && !p.audios?.length) return;
    if (!chat.getUser()) {
      if (!String(activeId).startsWith("guest_")) { openAuth(false); return; }
      const now = Date.now();
      const map = loadCdGuestMsgs();
      const arr = map[activeId] || [];
      arr.push({ id: "gmsg_" + now, senderUid: "guest_local", senderName: isAr() ? "أنت (ضيف)" : "You (Guest)", senderRole: "visitor", ...p, createdAt: now });
      map[activeId] = arr;
      saveCdGuestMsgs(map);
      saveCdGuestTks(loadCdGuestTks().map((t) => t.id === activeId ? { ...t, lastMessage: p.text || "[Attachment]", updatedAt: now } : t));
      repC.clear();
      renderLists();
      renderMsgs(arr);
      return;
    }
    const tk = tickets.find((x) => x.id === activeId);
    repC.clear();
    try {
      await chat.sendMessage(activeId, { ...p, senderPhoto: customAvatar || chat.getUser()?.photoURL || "" });
      if (chat.isTeam()) sendCdVisitorReplyEmail(tk, p.text);
      else sendCodevEmailPing(tk?.title || "Reply", p.text);
    } catch { showToast(isAr() ? "تعذر إرسال الرد" : "Reply failed"); }
  });

  function setCdSideOpen(open) {
    hub?.classList.toggle("side-open", Boolean(open));
    const scrim = document.getElementById("cdDrawerScrim");
    if (scrim) scrim.hidden = !Boolean(open);
  }
  const resetStarter = () => {
    activeId = null;
    if (newWrap) newWrap.hidden = false;
    if (msgsWrap) msgsWrap.hidden = true;
    if (stepper) stepper.hidden = true;
    if (staffBar) staffBar.hidden = true;
    const rnBtn = document.getElementById("cdRenameTicketBtn");
    if (rnBtn) rnBtn.hidden = true;
    if (statusPill) statusPill.hidden = true;
    setCdSideOpen(false);
    applyTexts();
  };
  document.getElementById("cdRenameTicketBtn")?.addEventListener("click", () => {
    if (!activeId || !chat.isTeam()) return;
    const titleEl = document.getElementById("cdActiveTitle"), rnBtn = document.getElementById("cdRenameTicketBtn");
    const tk = tickets.find((x) => x.id === activeId);
    if (!titleEl || !tk || titleEl.parentElement?.querySelector(".cd-rename-input")) return;
    const oldT = tk.title || titleEl.textContent || "";
    titleEl.hidden = true; rnBtn.hidden = true;
    const inp = document.createElement("input");
    inp.type = "text"; inp.className = "cd-rename-input"; inp.value = oldT; inp.maxLength = 120;
    titleEl.before(inp); inp.focus(); inp.select();
    const finish = async (save) => {
      const next = (inp.value || "").trim();
      inp.remove(); titleEl.hidden = false; rnBtn.hidden = false;
      if (save && next && next !== oldT) {
        try { await chat.renameTicket(activeId, next); titleEl.textContent = next; showToast(isAr() ? "تم تغيير عنوان المحادثة" : "Conversation renamed"); }
        catch { showToast(isAr() ? "تعذر تغيير العنوان" : "Could not rename"); }
      }
    };
    inp.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); finish(true); } if (ev.key === "Escape") { ev.preventDefault(); finish(false); } });
    inp.addEventListener("blur", () => finish(true), { once: true });
  });
  document.getElementById("cdRailNewBtn")?.addEventListener("click", resetStarter);
  document.getElementById("cdHeadNewBtn")?.addEventListener("click", resetStarter);
  document.getElementById("cdSideNewBtn")?.addEventListener("click", resetStarter);
  document.getElementById("cdRailSidebarBtn")?.addEventListener("click", () => setCdSideOpen(!hub.classList.contains("side-open")));
  document.getElementById("cdRailSearchBtn")?.addEventListener("click", () => { setCdSideOpen(true); setTimeout(() => searchIn?.focus(), 140); });
  document.getElementById("cdHeadMenuBtn")?.addEventListener("click", () => setCdSideOpen(!hub.classList.contains("side-open")));
  document.getElementById("cdCloseSideBtn")?.addEventListener("click", () => setCdSideOpen(false));
  document.getElementById("cdDrawerScrim")?.addEventListener("click", () => setCdSideOpen(false));
  searchIn?.addEventListener("input", renderLists);

  document.getElementById("cdTopicCards")?.addEventListener("click", (e) => {
    const c = e.target.closest(".cd-topic-card"); if (!c) return;
    const was = c.classList.contains("selected");
    document.querySelectorAll(".cd-topic-card").forEach((x) => x.classList.remove("selected"));
    if (!was) { c.classList.add("selected"); if (topicIn) topicIn.value = (isAr() ? c.dataset.topicAr : c.dataset.topic) || c.dataset.topic; }
    else if (topicIn) topicIn.value = "";
    document.getElementById("cdNewTextIn")?.focus();
  });

  msgsEl?.addEventListener("click", async (e) => {
    const dBtn = e.target.closest("[data-cd-del]");
    if (dBtn && activeId) {
      if (isVisitorMsgLocked(dBtn.dataset.cdDel)) {
        showToast(isAr() ? "لا يمكن حذف رسالة بعد الرد عليها" : "Cannot delete a message after a reply");
        return;
      }
      const ok = await showConfirm({ title: isAr() ? "حذف الرسالة" : "Delete Message", msg: isAr() ? "هل تريد حذف هذه الرسالة نهائيًا؟" : "Delete this message permanently?", okLabel: isAr() ? "حذف" : "Delete" });
      if (!ok) return;
      try { await chat.deleteMessage(activeId, dBtn.dataset.cdDel); showToast(isAr() ? "تم حذف الرسالة" : "Message deleted"); }
      catch { showToast(isAr() ? "تعذر حذف الرسالة" : "Could not delete message"); }
      return;
    }
    const eBtn = e.target.closest("[data-cd-edit]");
    if (eBtn && activeId) {
      if (isVisitorMsgLocked(eBtn.dataset.cdEdit)) {
        showToast(isAr() ? "لا يمكن تعديل رسالة بعد الرد عليها" : "Cannot edit a message after a reply");
        return;
      }
      const bub = eBtn.closest(".cd-msg-row")?.querySelector(".cd-bubble") || eBtn.closest(".cd-bubble"), txtEl = bub?.querySelector(".cd-msg-text"), mid = eBtn.dataset.cdEdit;
      if (!bub || !txtEl || bub.querySelector(".cd-inline-edit")) return;
      const oldTxt = txtEl.dataset.raw || "";
      txtEl.hidden = true;
      const box = document.createElement("div");
      box.className = "cd-inline-edit";
      box.innerHTML = `<input type="text" value="${esc(oldTxt)}" maxlength="2000" /><div class="cd-inline-edit-btns"><button type="button" class="cancel">${isAr() ? "إلغاء" : "Cancel"}</button><button type="button" class="save">${isAr() ? "حفظ" : "Save"}</button></div>`;
      txtEl.after(box);
      const inp = box.querySelector("input"); inp?.focus();
      const cancel = () => { box.remove(); txtEl.hidden = false; };
      const save = async () => {
        const next = (inp?.value || "").trim();
        if (!next || next === oldTxt) { cancel(); return; }
        try { await chat.editMessage(activeId, mid, next); showToast(isAr() ? "تم تعديل الرسالة" : "Message updated"); }
        catch {
          cancel();
          showToast(isAr() ? "تعذر تعديل الرسالة" : "Could not edit message");
        }
      };
      box.querySelector(".cancel")?.addEventListener("click", cancel);
      box.querySelector(".save")?.addEventListener("click", save);
      inp?.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); save(); } if (ev.key === "Escape") { ev.preventDefault(); cancel(); } });
    }
  });
  document.getElementById("cdFilterTabs")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]"); if (!b) return;
    filter = b.dataset.filter;
    document.querySelectorAll("#cdFilterTabs .cd-flt").forEach((x) => x.classList.toggle("active", x === b));
    renderLists();
  });
  hub?.addEventListener("click", (e) => {
    const o = e.target.closest("[data-open-tk]");
    if (o) { if (cdRailPop) cdRailPop.hidden = true; openTicket(o.dataset.openTk); }
  });

  // Team Quick Actions (Pin, Quick Reply, Ban/Unban + Undo)
  document.getElementById("cdPinBtn")?.addEventListener("click", () => {
    const tk = tickets.find((x) => x.id === activeId);
    if (tk) chat.setPinned(tk.id, !tk.pinned);
  });
  document.getElementById("cdQuickReplyBtn")?.addEventListener("click", () => {
    quickRow.hidden = !quickRow.hidden;
    const items = isAr()
      ? ["أهلاً بيك! فريق CODEV بيراجع رسالتك حاليًا.", "ممكن تبعتلنا تفاصيل أو صور للمشكلة؟", "تم تنفيذ طلبك بنجاح من فريق CODEV!"]
      : ["Hello! A CODEV team member is reviewing your message.", "Could you share more details or screenshots?", "Resolved by the CODEV team!"];
    quickRow.innerHTML = items.map((t) => `<button type="button" class="cd-q-chip">${esc(t)}</button>`).join("");
  });
  quickRow?.addEventListener("click", (e) => {
    const c = e.target.closest(".cd-q-chip"); if (!c || !repC.txtIn) return;
    repC.txtIn.value = c.textContent; quickRow.hidden = true; repC.txtIn.focus();
  });
  const cdRailPop = document.getElementById("cdRailRecentsPopover");
  document.getElementById("cdRailRecentsBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (cdRailPop) cdRailPop.hidden = !cdRailPop.hidden;
  });

  document.addEventListener("click", (e) => {
    if (quickRow && !quickRow.hidden && !e.target.closest(".cd-quick-wrap")) quickRow.hidden = true;
    if (cdRailPop && !cdRailPop.hidden && !e.target.closest("#cdRailRecentsWrap")) cdRailPop.hidden = true;
    if (navDrop && !navDrop.hidden && !e.target.closest("#cdAccountWrap")) { navDrop.hidden = true; navAuthBtn?.setAttribute("aria-expanded", "false"); }
    const fq = e.target.closest(".cd-faq-q"); if (fq) fq.closest(".cd-faq-item")?.classList.toggle("open");
  });
  document.getElementById("cdBanBtn")?.addEventListener("click", async () => {
    const tk = tickets.find((x) => x.id === activeId); if (!tk) return;
    const next = !tk.ownerBanned;
    const ok = await showConfirm({
      title: next ? (isAr() ? "حظر المستخدم" : "Ban User") : (isAr() ? "فك الحظر" : "Unban User"),
      msg: next ? (isAr() ? `هل تريد إيقاف ${tk.visitorName} من المراسلة؟` : `Pause messaging for ${tk.visitorName}?`) : (isAr() ? `هل تريد فك الحظر عن ${tk.visitorName}؟` : `Unban ${tk.visitorName}?`)
    });
    if (!ok) return;
    try {
      await chat.setUserBanned(tk.ownerUid, { email: tk.visitorEmail, name: tk.visitorName }, next);
      showToast(next ? (isAr() ? "تم حظر المستخدم" : "User banned") : (isAr() ? "تم فك الحظر" : "User unbanned"), 6500, () => {
        chat.setUserBanned(tk.ownerUid, { email: tk.visitorEmail, name: tk.visitorName }, !next);
      });
    } catch { showToast(isAr() ? "تعذر تنفيذ الإجراء" : "Action failed"); }
  });

  // Staff Manager Modal (Founder Hamza Only)
  async function refreshStaffList() {
    const el = document.getElementById("cdStaffList"); if (!el) return;
    const list = await chat.listStaffMembers();
    el.innerHTML = list.length
      ? list.map((s) => `<div class="cd-staff-row"><span>${esc(s.email)}</span><button type="button" data-rm-staff="${esc(s.email)}">${isAr() ? "حذف" : "Remove"}</button></div>`).join("")
      : `<p style="font-size:12.5px;color:var(--muted);">${isAr() ? "لا يوجد أعضاء فريق مضافين بعد." : "No additional team members yet."}</p>`;
  }
  document.getElementById("cdManageStaffBtn")?.addEventListener("click", () => { staffModal.hidden = false; refreshStaffList(); });
  document.getElementById("cdNpdStaffBtn")?.addEventListener("click", () => { navDrop.hidden = true; staffModal.hidden = false; refreshStaffList(); });
  document.getElementById("cdStaffCloseBtn")?.addEventListener("click", () => { staffModal.hidden = true; });
  document.getElementById("cdStaffBackdrop")?.addEventListener("click", () => { staffModal.hidden = true; });
  document.getElementById("cdAddStaffForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const em = document.getElementById("cdStaffEmailIn").value.trim(); if (!em) return;
    try {
      await chat.addStaffMember(em);
      document.getElementById("cdStaffEmailIn").value = "";
      refreshStaffList();
      showToast(isAr() ? "تمت إضافة عضو الفريق بعلامة خضراء!" : "Team member added (Green Verified Badge)!");
    } catch { showToast(isAr() ? "تعذر إضافة العضو" : "Could not add member"); }
  });
  document.getElementById("cdStaffList")?.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-rm-staff]"); if (!b) return;
    await chat.removeStaffMember(b.dataset.rmStaff);
    refreshStaffList();
  });

  // Navbar Account Dropdown + Profile + Settings + Auth Modal (Portfolio Twin)
  let createMode = false;
  function openAuth(forceChoice = false) {
    if (navDrop) navDrop.hidden = true;
    const sso = !forceChoice ? chat.getPendingSsoUser() : null;
    document.getElementById("cdSsoPane").hidden = !sso;
    document.getElementById("cdSignInPane").hidden = Boolean(sso);
    if (sso) document.getElementById("cdSsoSub").textContent = sso.email || sso.phoneNumber || "";
    document.getElementById("cdAuthChoiceStep").hidden = false;
    document.getElementById("cdAuthMethodsStep").hidden = true;
    document.getElementById("cdAuthErr").hidden = true;
    authModal.hidden = false;
  }
  function openProfile() {
    if (navDrop) navDrop.hidden = true;
    const u = chat.getUser(); if (!u) return;
    const avEl = document.getElementById("cdAccAvatar");
    const ph = customAvatar || u.photoURL || "";
    avEl.innerHTML = ph ? `<img src="${esc(ph)}" alt=""/>` : esc((u.displayName || u.email || u.phoneNumber || "U")[0].toUpperCase());
    document.getElementById("cdAccNameHeader").textContent = u.displayName || u.email?.split("@")[0] || u.phoneNumber || "User";
    document.getElementById("cdAccProvider").textContent = u.email ? "Google / Email" : "Phone";
    document.getElementById("cdAccEmailIn").value = u.email || u.phoneNumber || "";
    document.getElementById("cdAccNameIn").value = u.displayName || "";
    accountModal.hidden = false;
  }
  function openSettings() {
    if (navDrop) navDrop.hidden = true;
    document.getElementById("cdSetSignOutWrap").hidden = !chat.getUser();
    const curT = window.CODEV_PREFS?.getTheme?.() || "dark";
    const curL = window.CODEV_PREFS?.getLang?.() || "en";
    document.querySelectorAll("#cdSetThemeSeg [data-cd-theme]").forEach((b) => b.classList.toggle("active", b.dataset.cdTheme === curT));
    document.querySelectorAll("#cdSetLangSeg [data-cd-lang]").forEach((b) => b.classList.toggle("active", b.dataset.cdLang === curL));
    settingsModal.hidden = false;
  }

  navAuthBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    const nextOpen = navDrop.hidden;
    navDrop.hidden = !nextOpen;
    navAuthBtn.setAttribute("aria-expanded", String(nextOpen));
  });
  document.getElementById("cdNpdSignInBtn")?.addEventListener("click", () => openAuth(false));
  document.getElementById("cdNpdSsoBtn")?.addEventListener("click", () => { chat.acceptSso(); navDrop.hidden = true; });
  document.getElementById("cdNpdGuestSettingsBtn")?.addEventListener("click", openSettings);
  document.getElementById("cdNpdAccountBtn")?.addEventListener("click", openProfile);
  document.getElementById("cdNpdSettingsBtn")?.addEventListener("click", openSettings);
  document.getElementById("cdNpdSignOutBtn")?.addEventListener("click", () => { navDrop.hidden = true; chat.signOut(); showToast(isAr() ? "تم تسجيل الخروج" : "Signed out."); });
  document.getElementById("cdSetSignOutBtn")?.addEventListener("click", () => { settingsModal.hidden = true; chat.signOut(); showToast(isAr() ? "تم تسجيل الخروج" : "Signed out."); });
  document.getElementById("cdMobAccountLink")?.addEventListener("click", () => {
    document.getElementById("navLinks")?.classList.remove("open");
    if (chat.getUser()) openProfile();
    else openAuth(false);
  });
  document.getElementById("cdMobSettingsLink")?.addEventListener("click", () => {
    document.getElementById("navLinks")?.classList.remove("open");
    openSettings();
  });
  document.getElementById("cdMobSignOutLink")?.addEventListener("click", () => {
    document.getElementById("navLinks")?.classList.remove("open");
    chat.signOut();
    showToast(isAr() ? "تم تسجيل الخروج" : "Signed out.");
  });

  document.getElementById("cdSetThemeSeg")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cd-theme]"); if (!b) return;
    window.CODEV_PREFS?.setTheme?.(b.dataset.cdTheme);
    document.querySelectorAll("#cdSetThemeSeg [data-cd-theme]").forEach((x) => x.classList.toggle("active", x === b));
  });
  document.getElementById("cdSetLangSeg")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cd-lang]"); if (!b) return;
    window.CODEV_PREFS?.setLang?.(b.dataset.cdLang);
    chat.savePrefs({ lang: b.dataset.cdLang });
    document.querySelectorAll("#cdSetLangSeg [data-cd-lang]").forEach((x) => x.classList.toggle("active", x === b));
    applyTexts();
  });

  document.getElementById("cdSetCloseBtn")?.addEventListener("click", () => { settingsModal.hidden = true; });
  document.getElementById("cdSetBackdrop")?.addEventListener("click", () => { settingsModal.hidden = true; });
  document.getElementById("cdAccCloseBtn")?.addEventListener("click", () => { accountModal.hidden = true; });
  document.getElementById("cdAccCancelBtn")?.addEventListener("click", () => { accountModal.hidden = true; });
  document.getElementById("cdAccBackdrop")?.addEventListener("click", () => { accountModal.hidden = true; });
  document.getElementById("cdAvatarUploadIn")?.addEventListener("change", async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const dataUrl = await compressImg(f); if (!dataUrl) return;
    customAvatar = dataUrl;
    await chat.updateProfilePhoto(dataUrl);
    document.getElementById("cdAccAvatar").innerHTML = `<img src="${esc(dataUrl)}" alt=""/>`;
    const av = document.getElementById("codevNavAv"); if (av) av.innerHTML = `<img src="${esc(dataUrl)}" alt=""/>`;
    showToast(isAr() ? "تم تحديث الصورة!" : "Profile photo updated!");
  });
  document.getElementById("cdAccForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nm = document.getElementById("cdAccNameIn").value.trim(); if (!nm) return;
    await chat.updateDisplayName(nm);
    accountModal.hidden = true;
    showToast(isAr() ? "تم تحديث الاسم بنجاح" : "Name updated!");
  });

  document.getElementById("cdSaveRelayBtn")?.addEventListener("click", async () => {
    const val = (document.getElementById("cdRelayInput")?.value || "").trim();
    try { await chat.saveEmailRelayUrl(val); cdRelayUrl = val; showToast(isAr() ? "تم حفظ رابط إشعارات العملاء!" : "Relay URL saved!"); }
    catch { showToast(isAr() ? "تعذر الحفظ" : "Save failed"); }
  });
  document.getElementById("cdCopyRelayScriptBtn")?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(CD_APPS_SCRIPT); showToast(isAr() ? "تم نسخ كود Apps Script (8 سطور)!" : "Copied Apps Script!"); }
    catch { showToast(isAr() ? "تعذر النسخ" : "Copy failed"); }
  });

  document.getElementById("cdAuthCloseBtn")?.addEventListener("click", () => { authModal.hidden = true; });
  document.getElementById("cdAuthBackdrop")?.addEventListener("click", () => { authModal.hidden = true; });
  document.getElementById("cdSsoContinueBtn")?.addEventListener("click", () => { chat.acceptSso(); authModal.hidden = true; });
  document.getElementById("cdSsoOtherBtn")?.addEventListener("click", () => openAuth(true));
  document.getElementById("cdShowMethodsBtn")?.addEventListener("click", () => { document.getElementById("cdAuthChoiceStep").hidden = true; document.getElementById("cdAuthMethodsStep").hidden = false; });
  document.getElementById("cdAuthBackBtn")?.addEventListener("click", () => { document.getElementById("cdAuthMethodsStep").hidden = true; document.getElementById("cdAuthChoiceStep").hidden = false; });
  document.getElementById("cdEmailTabBtn")?.addEventListener("click", () => { document.getElementById("cdEmailTabBtn").classList.add("active"); document.getElementById("cdPhoneTabBtn").classList.remove("active"); document.getElementById("cdEmailForm").hidden = false; document.getElementById("cdPhoneFormPane").hidden = true; });
  document.getElementById("cdPhoneTabBtn")?.addEventListener("click", () => { document.getElementById("cdPhoneTabBtn").classList.add("active"); document.getElementById("cdEmailTabBtn").classList.remove("active"); document.getElementById("cdEmailForm").hidden = true; document.getElementById("cdPhoneFormPane").hidden = false; });
  document.getElementById("cdGoogleBtn")?.addEventListener("click", async () => { try { await chat.signInGoogle(); authModal.hidden = true; } catch { showToast(isAr() ? "فشل تسجيل الدخول" : "Sign-in failed"); } });
  document.getElementById("cdToggleModeBtn")?.addEventListener("click", () => {
    createMode = !createMode;
    document.getElementById("cdAuthName").hidden = !createMode;
    document.getElementById("cdEmailSubmitBtn").textContent = createMode ? (isAr() ? "إنشاء حساب" : "Create Account") : (isAr() ? "تسجيل الدخول" : "Sign In");
  });
  document.getElementById("cdEmailForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const em = document.getElementById("cdAuthEmail").value, pw = document.getElementById("cdAuthPwd").value, nm = document.getElementById("cdAuthName").value;
    try { if (createMode) await chat.createEmailAccount(em, pw, nm); else await chat.signInEmail(em, pw); authModal.hidden = true; }
    catch { document.getElementById("cdAuthErr").textContent = isAr() ? "تأكد من البريد وكلمة المرور" : "Check email and password."; document.getElementById("cdAuthErr").hidden = false; }
  });
  document.getElementById("cdSendPhoneBtn")?.addEventListener("click", async () => {
    const phone = (document.getElementById("cdPhoneIn")?.value || "").replace(/[^\d+]/g, "");
    if (!/^\+\d{8,15}$/.test(phone)) { showToast(isAr() ? "أدخل الرقم بكود الدولة (+20...)" : "Use +country code"); return; }
    try { await chat.sendPhoneCode(phone, "cdPhoneRecaptcha"); document.getElementById("cdPhoneCodeWrap").hidden = false; showToast(isAr() ? "تم إرسال الكود" : "Code sent"); }
    catch { showToast(isAr() ? "تعذر إرسال كود الهاتف" : "SMS failed"); }
  });
  document.getElementById("cdVerifyPhoneBtn")?.addEventListener("click", async () => {
    const code = (document.getElementById("cdPhoneCodeIn")?.value || "").trim();
    try { await chat.verifyPhoneCode(code); authModal.hidden = true; } catch { showToast(isAr() ? "الكود غير صحيح" : "Invalid code"); }
  });

  window.addEventListener("codev:chat-auth", (e) => {
    const u = e.detail?.user, sso = e.detail?.ssoUser || e.detail?.pendingSsoUser, founder = Boolean(e.detail?.isFounder), team = Boolean(e.detail?.isTeam || e.detail?.isStaff);
    const av = document.getElementById("codevNavAv");
    const signedOutGrp = document.getElementById("cdNpdSignedOutGroup");
    const signedInGrp = document.getElementById("cdNpdSignedInGroup");
    const ssoBtn = document.getElementById("cdNpdSsoBtn");
    if (signedOutGrp) signedOutGrp.hidden = Boolean(u);
    if (signedInGrp) signedInGrp.hidden = !u;
    if (ssoBtn) {
      ssoBtn.hidden = Boolean(u) || !sso;
      const st = document.getElementById("cdNpdSsoText");
      if (sso && st) st.textContent = (isAr() ? "المتابعة باسم " : "Continue as ") + (sso.displayName || sso.email?.split("@")[0] || "Account");
    }
    const ph = (u && customAvatar) || u?.photoURL || "";
    if (av) av.innerHTML = u ? (ph ? `<img src="${esc(ph)}" alt=""/>` : esc((u.displayName || u.email || u.phoneNumber || "U")[0].toUpperCase())) : '<i class="fa-solid fa-user"></i>';
    const mobTxt = document.getElementById("cdMobAccountText");
    const mobOut = document.getElementById("cdMobSignOutLi");
    if (mobTxt) mobTxt.textContent = u ? (u.displayName || u.email?.split("@")[0] || (isAr() ? "الملف الشخصي" : "Profile")) : (isAr() ? "تسجيل الدخول" : "Sign in");
    if (mobOut) mobOut.hidden = !u;
    const msBtn = document.getElementById("cdManageStaffBtn"); if (msBtn) msBtn.hidden = !founder;
    const nsBtn = document.getElementById("cdNpdStaffBtn"); if (nsBtn) nsBtn.hidden = !founder;
    const bossRelayBox = document.getElementById("cdBossRelayBox");
    if (bossRelayBox) bossRelayBox.hidden = !founder;
    if (u) saveCdAcc(u, customAvatar);
    renderCdSavedAccounts();
    const rolePill = document.getElementById("cdRolePill");
    if (rolePill) {
      rolePill.hidden = !team;
      rolePill.classList.toggle("is-staff", team && !founder);
      rolePill.classList.toggle("is-founder", founder);
      rolePill.textContent = founder ? (isAr() ? "الإدارة (✓)" : "Management ✓") : (isAr() ? "فريق CODEV (✓)" : "CODEV Team ✓");
    }
    document.querySelectorAll("[data-staff-only]").forEach((el) => { el.hidden = !team; });
    if (u) {
      if (team) {
        chat.getEmailRelayUrl().then((url) => {
          if (url) { cdRelayUrl = url; const ri = document.getElementById("cdRelayInput"); if (ri) ri.value = url; }
        }).catch(() => {});
      }
      chat.watchBan(() => renderLists());
      chat.watchPrefs((p) => {
        if (p?.photoData) { customAvatar = p.photoData; if (av) av.innerHTML = `<img src="${esc(customAvatar)}" alt=""/>`; }
        if (p?.lang && p.lang !== lang()) { window.CODEV_PREFS?.setLang?.(p.lang); applyTexts(); }
      });
      chat.watchTickets((list) => { tickets = list; renderLists(); if (activeId) openTicket(activeId); });
    } else {
      customAvatar = ""; tickets = []; chat.stopTickets(); chat.stopMsgs(); chat.stopPrefs(); chat.stopBan(); activeId = null; renderLists(); resetStarter();
    }
  });

  window.addEventListener("codev:langchange", applyTexts);
  applyTexts();
})();
