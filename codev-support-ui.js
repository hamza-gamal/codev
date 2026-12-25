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

  // Official Bottom-Left Toast + Crimson Progress Line
  const toastEl = document.getElementById("codevToast");
  const toastMsg = document.getElementById("codevToastMsg");
  const toastUndo = document.getElementById("codevToastUndoBtn");
  let toastT = null;
  let undoCb = null;

  function showToast(msg, dur = 4000, onUndo = null) {
    if (!toastEl || !toastMsg) return;
    clearTimeout(toastT);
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
    toastT = setTimeout(() => { toastEl.hidden = true; undoCb = null; }, dur);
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
  const staffModal = document.getElementById("cdStaffModal");

  let tickets = [];
  let activeId = null;
  let filter = "all";
  let seenSent = new Set();

  function applyTexts() {
    const ar = isAr();
    const map = {
      cdSupportHeading: ar ? "تواصل مع فريق CODEV" : "CODEV Live Support",
      cdSupportSub: ar ? "محادثة مباشرة مع فريق الشركة — يرد عليك أحد أعضاء الفريق أو حمزة." : "Chat live with the CODEV team — a team member or Hamza will reply shortly.",
      cdConvListTitle: ar ? "المحادثات" : "Conversations",
      cdActiveTitle: ar ? "دعم فريق CODEV" : "CODEV Team Support",
      cdWelcomeTitle: ar ? "كيف يقدر فريق CODEV يساعدك؟" : "How can the CODEV team help you?",
      cdWelcomeDesc: ar ? "رسالتك تصل لأعضاء فريق CODEV للرد عليك ومتابعة حالتها خطوة بخطوة." : "Wait for a response from one of our official CODEV team members or Hamza Gamal.",
      cdRecentsLabel: ar ? "الأخيرة" : "Recents"
    };
    Object.entries(map).forEach(([id, txt]) => {
      const el = document.getElementById(id);
      if (el && !activeId) el.textContent = txt;
      else if (el && (id === "cdSupportHeading" || id === "cdSupportSub" || id === "cdConvListTitle" || id === "cdWelcomeTitle" || id === "cdWelcomeDesc" || id === "cdRecentsLabel")) el.textContent = txt;
    });
    if (topicIn) topicIn.placeholder = ar ? "الموضوع (مثلاً: دعم تطبيق، مشروع مخصص، استفسار)" : "Topic (e.g. App Support, Custom Work, Inquiry)";
    const newIn = document.getElementById("cdNewTextIn");
    const repIn = document.getElementById("cdReplyTextIn");
    if (newIn) newIn.placeholder = ar ? "اكتب رسالتك لفريق CODEV..." : "Write your message to CODEV team...";
    if (repIn) repIn.placeholder = ar ? "اكتب ردك هنا..." : "Write a reply...";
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

    function render() {
      const cnt = state.images.length + state.videos.length + state.audioFiles.length + state.files.length + state.audios.length;
      pending.hidden = cnt === 0;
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

  function renderMsgs(msgs) {
    if (!msgsEl) return;
    const tk = tickets.find((x) => x.id === activeId);
    const seen = Boolean(tk?.seenByAdmin || tk?.status === "replied");
    const seenAt = Number(tk?.seenByAdminAt || 0);
    msgsEl.innerHTML = msgs.map((m) => {
      const founderMsg = m.senderRole === "founder" || m.senderRole === "admin";
      const staffMsg = m.senderRole === "staff";
      const teamSide = founderMsg || staffMsg;
      const cls = teamSide ? "from-team" : "from-visitor";
      let senderHtml = "";
      if (founderMsg) {
        senderHtml = `<div class="cd-sender is-founder"><img class="cd-av hg" src="./logos/hg.png" alt="HG"/><span>Hamza Gamal</span><span class="cd-vbadge red" title="Founder">${VERIFY_SVG}</span></div>`;
      } else if (staffMsg) {
        const av = m.senderPhoto ? `<img class="cd-av" src="${esc(m.senderPhoto)}" alt=""/>` : `<span class="cd-av">${esc((m.senderName || "T")[0].toUpperCase())}</span>`;
        senderHtml = `<div class="cd-sender is-staff">${av}<span>${esc(m.senderName || "CODEV Team")}</span><span class="cd-vbadge green" title="CODEV Team">${VERIFY_SVG}</span></div>`;
      } else {
        const ph = m.senderPhoto || tk?.visitorPhoto || "";
        const nm = m.senderName || tk?.visitorName || "Visitor";
        const av = ph ? `<img class="cd-av" src="${esc(ph)}" alt=""/>` : `<span class="cd-av">${esc(nm[0].toUpperCase())}</span>`;
        senderHtml = `<div class="cd-sender">${av}<span>${esc(nm)}</span></div>`;
      }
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
      return `<div class="cd-bubble ${cls}">${senderHtml}${m.text ? `<div>${esc(m.text).replace(/\n/g, "<br>")}</div>` : ""}${imgs}${vids}${afs}${auds}${fls}<div class="cd-time">${fmtTime(m.createdAt)} ${ticks}</div></div>`;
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
    const recWrap = document.getElementById("cdRecentsWrap");
    const recList = document.getElementById("cdRecentsList");
    const user = chat.getUser();
    if (recWrap && recList) {
      if (!user || chat.isTeam() || !tickets.length) recWrap.hidden = true;
      else {
        recWrap.hidden = false;
        recList.innerHTML = tickets.slice(0, 3).map((tk) => `<button type="button" class="cd-recent-pill" data-open-tk="${esc(tk.id)}"><span class="cd-ti-dot ${tk.status === "replied" ? "replied" : ""}"></span><strong>${esc(tk.title)}</strong></button>`).join("");
      }
    }
    const banned = (chat.isBanned() || tickets.some((x) => x.ownerBanned)) && !chat.isTeam();
    document.getElementById("cdNewBannedLock").hidden = !banned;
    document.getElementById("cdNewFields").hidden = banned;
    document.getElementById("cdReplyBannedLock").hidden = !banned;
    if (replyForm) replyForm.hidden = banned;

    if (!ticketsEl) return;
    if (!user) { ticketsEl.innerHTML = `<div style="padding:16px;font-size:12.5px;color:var(--muted);text-align:center;">${isAr() ? "سجل دخول لعرض المحادثات" : "Sign in to view conversations"}</div>`; return; }
    const vis = tickets.filter((tk) => filter === "banned" ? tk.ownerBanned : filter === "unanswered" ? tk.status !== "replied" : filter === "replied" ? tk.status === "replied" : true);
    ticketsEl.innerHTML = vis.length
      ? vis.map((tk) => `<button type="button" class="cd-ticket-item ${tk.id === activeId ? "active" : ""}" data-open-tk="${esc(tk.id)}"><div class="cd-ti-top"><span class="cd-ti-dot ${tk.status === "replied" ? "replied" : ""}"></span><strong>${esc(tk.title)}</strong></div><div class="cd-ti-prev">${esc(tk.lastMessage || "")}</div></button>`).join("")
      : `<div style="padding:16px;font-size:12.5px;color:var(--muted);text-align:center;">${isAr() ? "لا توجد محادثات" : "No conversations"}</div>`;
  }

  function openTicket(id) {
    const tk = tickets.find((x) => x.id === id);
    if (!tk) { activeId = null; newWrap.hidden = false; msgsWrap.hidden = true; stepper.hidden = true; staffBar.hidden = true; return; }
    activeId = id;
    hub.classList.remove("side-open");
    newWrap.hidden = true; msgsWrap.hidden = false; stepper.hidden = false;
    document.getElementById("cdActiveTitle").textContent = tk.title;
    document.getElementById("cdActiveMeta").textContent = `#${tk.ticketNumber} • ${tk.visitorName}`;
    const order = ["opened", "reviewing", "replied"], idx = Math.max(0, order.indexOf(tk.status || "opened"));
    stepper.querySelectorAll(".step-node").forEach((n, i) => { n.classList.toggle("done", i < idx || (i === idx && tk.status === "replied")); n.classList.toggle("active", i === idx); });
    stepper.querySelectorAll(".step-line").forEach((l, i) => l.classList.toggle("done", i < idx));
    staffBar.hidden = !chat.isTeam();
    if (chat.isTeam() && !tk.seenByAdmin && !seenSent.has(id)) { seenSent.add(id); chat.markTicketSeen(id); }
    renderLists();
    chat.watchMessages(id, renderMsgs);
  }

  document.getElementById("cdNewSendBtn")?.addEventListener("click", async () => {
    if (!chat.getUser()) { authModal.hidden = false; return; }
    const p = newC.payload();
    try {
      const created = await chat.createTicket({ title: (topicIn?.value || "").trim() || (isAr() ? "استفسار لفريق CODEV" : "CODEV Inquiry"), ...p });
      if (topicIn) topicIn.value = "";
      newC.clear();
      showToast(isAr() ? "تم إرسال رسالتك لفريق CODEV بنجاح!" : "Message sent to CODEV team!");
      openTicket(created.id);
    } catch { showToast(isAr() ? "تعذر الإرسال، تأكد من نشر قواعد Firestore" : "Could not send message."); }
  });

  replyForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!activeId || !chat.getUser()) return;
    const p = repC.payload();
    repC.clear();
    try { await chat.sendMessage(activeId, p); } catch { showToast(isAr() ? "تعذر إرسال الرد" : "Reply failed"); }
  });

  document.getElementById("cdRailNewBtn")?.addEventListener("click", () => { activeId = null; newWrap.hidden = false; msgsWrap.hidden = true; stepper.hidden = true; staffBar.hidden = true; });
  document.getElementById("cdHeadNewBtn")?.addEventListener("click", () => { activeId = null; newWrap.hidden = false; msgsWrap.hidden = true; stepper.hidden = true; staffBar.hidden = true; });
  document.getElementById("cdRailSidebarBtn")?.addEventListener("click", () => hub.classList.toggle("side-open"));
  document.getElementById("cdHeadMenuBtn")?.addEventListener("click", () => hub.classList.toggle("side-open"));
  document.getElementById("cdCloseSideBtn")?.addEventListener("click", () => hub.classList.remove("side-open"));
  document.getElementById("cdFilterTabs")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]"); if (!b) return;
    filter = b.dataset.filter;
    document.querySelectorAll("#cdFilterTabs .cd-flt").forEach((x) => x.classList.toggle("active", x === b));
    renderLists();
  });
  hub?.addEventListener("click", (e) => {
    const o = e.target.closest("[data-open-tk]");
    if (o) openTicket(o.dataset.openTk);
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
  document.getElementById("cdBanBtn")?.addEventListener("click", async () => {
    const tk = tickets.find((x) => x.id === activeId); if (!tk) return;
    const next = !tk.ownerBanned;
    await chat.setUserBanned(tk.ownerUid, { email: tk.visitorEmail, name: tk.visitorName }, next);
    showToast(next ? (isAr() ? "تم حظر المستخدم" : "User banned") : (isAr() ? "تم فك الحظر" : "User unbanned"), 6500, () => {
      chat.setUserBanned(tk.ownerUid, { email: tk.visitorEmail, name: tk.visitorName }, !next);
    });
  });

  // Staff Manager Modal (Founder Hamza Only)
  async function refreshStaffList() {
    const el = document.getElementById("cdStaffList"); if (!el) return;
    const list = await chat.listStaffMembers();
    el.innerHTML = list.length
      ? list.map((s) => `<div class="cd-staff-row"><span>${esc(s.email)}</span><button type="button" data-rm-staff="${esc(s.email)}">Remove</button></div>`).join("")
      : `<p style="font-size:12.5px;color:var(--muted);">No additional team members yet.</p>`;
  }
  document.getElementById("cdManageStaffBtn")?.addEventListener("click", () => { staffModal.hidden = false; refreshStaffList(); });
  document.getElementById("cdStaffCloseBtn")?.addEventListener("click", () => { staffModal.hidden = true; });
  document.getElementById("cdStaffBackdrop")?.addEventListener("click", () => { staffModal.hidden = true; });
  document.getElementById("cdAddStaffForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const em = document.getElementById("cdStaffEmailIn").value.trim();
    if (!em) return;
    await chat.addStaffMember(em);
    document.getElementById("cdStaffEmailIn").value = "";
    refreshStaffList();
    showToast(isAr() ? "تمت إضافة عضو الفريق بعلامة خضراء!" : "Team member added (Green Verified Badge)!");
  });
  document.getElementById("cdStaffList")?.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-rm-staff]"); if (!b) return;
    await chat.removeStaffMember(b.dataset.rmStaff);
    refreshStaffList();
  });

  // Auth UI & Nav Button
  let createMode = false;
  document.getElementById("codevNavAuthBtn")?.addEventListener("click", () => {
    const sso = chat.getPendingSsoUser();
    document.getElementById("cdSsoPane").hidden = !sso;
    document.getElementById("cdSignInPane").hidden = Boolean(sso);
    if (sso) document.getElementById("cdSsoSub").textContent = sso.email || "";
    document.getElementById("cdSignOutBtn").hidden = !chat.getUser();
    authModal.hidden = false;
  });
  document.getElementById("cdAuthCloseBtn")?.addEventListener("click", () => { authModal.hidden = true; });
  document.getElementById("cdAuthBackdrop")?.addEventListener("click", () => { authModal.hidden = true; });
  document.getElementById("cdSsoContinueBtn")?.addEventListener("click", () => { chat.acceptSso(); authModal.hidden = true; });
  document.getElementById("cdSsoOtherBtn")?.addEventListener("click", () => { document.getElementById("cdSsoPane").hidden = true; document.getElementById("cdSignInPane").hidden = false; });
  document.getElementById("cdGoogleBtn")?.addEventListener("click", async () => { await chat.signInGoogle(); authModal.hidden = true; });
  document.getElementById("cdToggleModeBtn")?.addEventListener("click", () => {
    createMode = !createMode;
    document.getElementById("cdAuthName").hidden = !createMode;
    document.getElementById("cdEmailSubmitBtn").textContent = createMode ? (isAr() ? "إنشاء حساب" : "Create Account") : (isAr() ? "تسجيل الدخول" : "Sign In");
  });
  document.getElementById("cdEmailForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const em = document.getElementById("cdAuthEmail").value, pw = document.getElementById("cdAuthPwd").value, nm = document.getElementById("cdAuthName").value;
    if (createMode) await chat.createEmailAccount(em, pw, nm);
    else await chat.signInEmail(em, pw);
    authModal.hidden = true;
  });
  document.getElementById("cdSignOutBtn")?.addEventListener("click", () => { chat.signOut(); authModal.hidden = true; });

  window.addEventListener("codev:chat-auth", (e) => {
    const u = e.detail?.user, founder = Boolean(e.detail?.isFounder), team = Boolean(e.detail?.isStaff);
    const av = document.getElementById("codevNavAv");
    if (av) av.innerHTML = u ? (u.photoURL ? `<img src="${esc(u.photoURL)}" alt=""/>` : esc((u.displayName || u.email || "U")[0].toUpperCase())) : '<i class="fa-solid fa-user"></i>';
    document.getElementById("cdManageStaffBtn").hidden = !founder;
    document.getElementById("cdRolePill").hidden = !team;
    document.getElementById("cdRolePill").textContent = founder ? (isAr() ? "المؤسس (أحمر)" : "Founder") : (isAr() ? "عضو فريق (أخضر)" : "CODEV Team");
    document.querySelectorAll("[data-staff-only]").forEach((el) => { el.hidden = !team; });
    if (u) {
      chat.watchBan(() => renderLists());
      chat.watchTickets((list) => { tickets = list; renderLists(); if (activeId) openTicket(activeId); });
    } else {
      tickets = []; chat.stopTickets(); chat.stopMsgs(); chat.stopBan(); activeId = null; renderLists();
    }
  });

  document.getElementById("langDropdownMenu")?.addEventListener("click", () => setTimeout(applyTexts, 60));
  applyTexts();
})();
