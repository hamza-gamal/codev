import { FOUNDER_MEMBER, getSavedLang, t } from './i18n.js';
import { createNetworkService } from './network-service.js';
import {
  MEMBER_TYPES,
  escapeHtml,
  normalizePhotoUrl,
  optimizeAvatarFile,
  validateApplicationInput,
  validateContactRequestInput,
} from './validation.js';

// Signal to script.js that the full ES-module Network controller is active
window.__CODEV_NETWORK_MODULE_ACTIVE__ = true;

const DEFAULT_AVATAR = './assets/default-avatar.svg';
const service = createNetworkService();

let currentLang = getSavedLang();
let currentFilter = 'all';
let members = [FOUNDER_MEMBER];
let loadStatus = 'ready'; // 'loading' | 'ready' | 'unconfigured' | 'error'
let uploadedPhotoDataUrl = '';
let activeContactMember = null;

// DOM Elements
const networkSection = document.getElementById('network');
const networkGrid = document.getElementById('networkGrid');
const networkBanner = document.getElementById('networkBanner');
const filterTabs = document.getElementById('networkFilterTabs');

// Apply Modal Elements
const applyModal = document.getElementById('applyNetworkModal');
const applyForm = document.getElementById('applyNetworkForm');
const applyFormAlert = document.getElementById('applyFormAlert');
const applySuccessState = document.getElementById('applySuccessState');
const applySubmitBtn = document.getElementById('applySubmitBtn');
const applyPhotoFile = document.getElementById('applyPhotoFile');
const applyPhotoUrl = document.getElementById('applyPhotoUrl');
const applyPhotoRemove = document.getElementById('applyPhotoRemove');
const applyAvatarPreview = document.getElementById('applyAvatarPreview');
const applyBio = document.getElementById('applyBio');
const applyBioCounter = document.getElementById('applyBioCounter');

// Contact Modal Elements
const contactModal = document.getElementById('contactMemberModal');
const contactForm = document.getElementById('contactMemberForm');
const contactFormAlert = document.getElementById('contactFormAlert');
const contactSuccessState = document.getElementById('contactSuccessState');
const contactSubmitBtn = document.getElementById('contactSubmitBtn');
const contactModalSub = document.getElementById('contactModalSub');
const contactTargetPreview = document.getElementById('contactTargetPreview');

function getDisplayName(member) {
  return currentLang === 'ar' && member.fullNameAr ? member.fullNameAr : member.fullName;
}

function getDisplaySpecialty(member) {
  return currentLang === 'ar' && member.specialtyAr ? member.specialtyAr : member.specialty;
}

function getDisplayBio(member) {
  return currentLang === 'ar' && member.bioAr ? member.bioAr : member.bio;
}

function mergeWithFounder(remoteMembers) {
  const hasFounderInDb = remoteMembers.some((m) => {
    const name = (m.fullName || '').toLowerCase();
    const portfolio = (m.portfolioUrl || '').toLowerCase();
    return (
      name.includes('hamza gamal') ||
      name.includes('حمزة جمال') ||
      portfolio.includes('hamza-gamal.github.io')
    );
  });
  return hasFounderInDb ? remoteMembers : [FOUNDER_MEMBER, ...remoteMembers];
}

function renderRoleBadge(memberType) {
  if (memberType === MEMBER_TYPES.OFFICIAL_TEAM) {
    return `<span class="role-badge role-badge-official">★ ${escapeHtml(
      t(currentLang, 'roleOfficial')
    )}</span>`;
  }
  return `<span class="role-badge role-badge-collaborator">${escapeHtml(
    t(currentLang, 'roleCollaborator')
  )}</span>`;
}

function renderAvailabilityBadge(availability) {
  if (!availability) return '';
  const map = {
    available: 'availAvailable',
    limited: 'availLimited',
    unavailable: 'availUnavailable',
  };
  const key = map[availability];
  if (!key) return '';
  return `<span class="avail-badge avail-${escapeHtml(availability)}">
    <span class="avail-dot" aria-hidden="true"></span>
    ${escapeHtml(t(currentLang, key))}
  </span>`;
}

function renderRatingBadge(rating) {
  // STRICT RULE: Rating is optional and MUST NEVER appear unless a real numeric rating exists.
  if (typeof rating !== 'number' || !Number.isFinite(rating) || rating < 1 || rating > 5) {
    return '';
  }
  return `<span class="member-rating" aria-label="${escapeHtml(t(currentLang, 'ratingAria'))} ${rating.toFixed(1)}">★ ${rating.toFixed(1)}</span>`;
}

function renderMemberCard(member) {
  const isOfficial = member.memberType === MEMBER_TYPES.OFFICIAL_TEAM;
  const avatarSrc = member.photoUrl ? escapeHtml(member.photoUrl) : DEFAULT_AVATAR;
  const avatarClass =
    member.photoFit === 'contain' ? 'member-avatar avatar-contain' : 'member-avatar';
  const name = getDisplayName(member);
  const specialty = getDisplaySpecialty(member);
  const bio = getDisplayBio(member);

  const roleBadge = renderRoleBadge(member.memberType);
  const availBadge = renderAvailabilityBadge(member.availability);
  const ratingBadge = renderRatingBadge(member.rating);

  const bioHtml = bio ? `<p class="member-bio">${escapeHtml(bio)}</p>` : '';

  const skillsHtml =
    Array.isArray(member.skills) && member.skills.length > 0
      ? `<div class="member-skills">${member.skills
          .map((s) => `<span class="tag">${escapeHtml(s)}</span>`)
          .join('')}</div>`
      : '';

  const links = [];
  if (member.portfolioUrl) {
    links.push(
      `<a class="member-ext-link" href="${escapeHtml(member.portfolioUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t(currentLang, 'portfolioLink'))} ↗</a>`
    );
  }
  if (member.githubUrl) {
    links.push(
      `<a class="member-ext-link" href="${escapeHtml(member.githubUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t(currentLang, 'githubLink'))} ↗</a>`
    );
  }
  if (member.linkedinUrl) {
    links.push(
      `<a class="member-ext-link" href="${escapeHtml(member.linkedinUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t(currentLang, 'linkedinLink'))} ↗</a>`
    );
  }

  return `
    <article class="member-card ${isOfficial ? 'is-official' : 'is-collaborator'}" data-member-type="${escapeHtml(member.memberType)}">
      <div class="member-card-top">
        <div class="member-identity">
          <img
            src="${avatarSrc}"
            alt="${escapeHtml(name)}"
            class="${avatarClass}"
            loading="lazy"
            onerror="this.onerror=null;this.src='${DEFAULT_AVATAR}';"
          />
          <div class="member-heading">
            <h3 class="member-name">${escapeHtml(name)}</h3>
            <div class="member-specialty">${escapeHtml(specialty)}</div>
          </div>
        </div>

        <div class="member-badges">
          ${roleBadge}
          ${ratingBadge}
          ${availBadge}
        </div>

        ${bioHtml}
        ${skillsHtml}
      </div>

      <div class="member-card-footer">
        ${links.length ? `<div class="member-ext-links">${links.join('')}</div>` : ''}
        <button
          type="button"
          class="btn-member-contact"
          data-contact-member="${escapeHtml(member.id)}"
        >
          ${escapeHtml(t(currentLang, 'contactBtn'))}
        </button>
      </div>
    </article>
  `;
}

function renderJoinSlot() {
  return `
    <div class="join-network-slot">
      <button
        type="button"
        class="join-plus-circle"
        id="openApplyModalBtn"
        aria-label="${escapeHtml(t(currentLang, 'joinBtnAria'))}"
        title="${escapeHtml(t(currentLang, 'joinCardTitle'))}"
      >+</button>
      <div class="join-slot-title">${escapeHtml(t(currentLang, 'joinCardTitle'))}</div>
      <p class="join-slot-sub">${escapeHtml(t(currentLang, 'joinCardSub'))}</p>
    </div>
  `;
}

function renderBanner() {
  if (!networkBanner) return;

  if (loadStatus === 'error') {
    networkBanner.hidden = false;
    networkBanner.innerHTML = `
      <div>
        <div class="network-banner-title">${escapeHtml(t(currentLang, 'errorLoadTitle'))}</div>
        <div class="network-banner-text">${escapeHtml(t(currentLang, 'errorLoadSub'))}</div>
      </div>
      <button type="button" class="btn btn-secondary btn-sm" id="retryNetworkBtn">${escapeHtml(t(currentLang, 'retryBtn'))}</button>
    `;
    document.getElementById('retryNetworkBtn')?.addEventListener('click', loadMembers);
    return;
  }

  networkBanner.hidden = true;
  networkBanner.innerHTML = '';
}

function renderNetwork() {
  if (!networkGrid) return;
  renderBanner();

  if (loadStatus === 'loading') {
    networkGrid.innerHTML = `
      <div class="skeleton-card" aria-label="${escapeHtml(t(currentLang, 'loadingMembers'))}">
        <div class="skeleton-line w-60"></div>
        <div class="skeleton-line w-40"></div>
        <div class="skeleton-line w-90"></div>
        <div class="skeleton-line w-60"></div>
      </div>
      ${renderJoinSlot()}
    `;
    bindJoinButton();
    return;
  }

  const filtered =
    currentFilter === 'all'
      ? members
      : members.filter((m) => m.memberType === currentFilter);

  if (filtered.length === 0) {
    const isAll = currentFilter === 'all';
    const emptyTitle = t(currentLang, isAll ? 'emptyMembersTitle' : 'emptyFilteredTitle');
    const emptySub = t(currentLang, isAll ? 'emptyMembersSub' : 'emptyFilteredSub');
    networkGrid.innerHTML = `
      <div class="network-state-card">
        <h3>${escapeHtml(emptyTitle)}</h3>
        <p>${escapeHtml(emptySub)}</p>
      </div>
      ${renderJoinSlot()}
    `;
    bindJoinButton();
    return;
  }

  networkGrid.innerHTML = filtered.map(renderMemberCard).join('') + renderJoinSlot();
  bindJoinButton();
  bindContactButtons();
}

function bindJoinButton() {
  document.getElementById('openApplyModalBtn')?.addEventListener('click', openApplyModal);
}

function bindContactButtons() {
  networkGrid.querySelectorAll('[data-contact-member]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-contact-member');
      const member = members.find((m) => m.id === id);
      if (member) openContactModal(member);
    });
  });
}

async function loadMembers() {
  if (!service.isConfigured()) {
    members = [FOUNDER_MEMBER];
    loadStatus = 'unconfigured';
    renderNetwork();
    return;
  }

  loadStatus = 'loading';
  renderNetwork();

  try {
    const remote = await service.getPublicMembers();
    members = mergeWithFounder(remote);
    loadStatus = 'ready';
  } catch (err) {
    console.error('Failed to load CODEV Network members:', err);
    members = [FOUNDER_MEMBER];
    loadStatus = 'error';
  }
  renderNetwork();
}

// --- Modal Helpers ---

function clearFormErrors(formEl, alertEl) {
  formEl.querySelectorAll('.field-error').forEach((el) => {
    el.textContent = '';
  });
  if (alertEl) {
    alertEl.hidden = true;
    alertEl.textContent = '';
  }
}

function showFieldErrors(formEl, errors) {
  for (const [field, errKey] of Object.entries(errors || {})) {
    const target = formEl.querySelector(`[data-error-for="${field}"]`);
    if (target) {
      target.textContent = t(currentLang, errKey);
    }
  }
}

function openModal(modalEl) {
  if (!modalEl) return;
  modalEl.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeModal(modalEl) {
  if (!modalEl) return;
  modalEl.hidden = true;
  document.body.style.overflow = '';
}

function resetApplyModal() {
  applyForm.reset();
  uploadedPhotoDataUrl = '';
  applyAvatarPreview.src = DEFAULT_AVATAR;
  applyPhotoRemove.hidden = true;
  applyBioCounter.textContent = '0 / 500';
  clearFormErrors(applyForm, applyFormAlert);
  applyForm.hidden = false;
  applySuccessState.hidden = true;
  applySubmitBtn.disabled = false;
  applySubmitBtn.textContent = t(currentLang, 'submitApplication');
}

function openApplyModal() {
  resetApplyModal();
  openModal(applyModal);
  document.getElementById('applyFullName')?.focus();
}

function renderContactTarget(member) {
  if (!contactTargetPreview || !contactModalSub) return;
  const name = getDisplayName(member);
  const specialty = getDisplaySpecialty(member);
  contactModalSub.textContent = `${t(currentLang, 'contactModalSubPrefix')} ${name}`;
  const avatarSrc = member.photoUrl ? escapeHtml(member.photoUrl) : DEFAULT_AVATAR;
  const avatarStyle =
    member.photoFit === 'contain' ? 'object-fit:contain;padding:5px;background:#12151e;' : '';
  contactTargetPreview.innerHTML = `
    <img src="${avatarSrc}" alt="${escapeHtml(name)}" style="${avatarStyle}" onerror="this.onerror=null;this.src='${DEFAULT_AVATAR}';" />
    <div>
      <div style="font-weight:700;font-size:15px;">${escapeHtml(name)}</div>
      <div style="color:var(--muted);font-size:13px;">${escapeHtml(specialty)}</div>
      <div style="margin-top:4px;">${renderRoleBadge(member.memberType)}</div>
    </div>
  `;
}

function openContactModal(member) {
  activeContactMember = member;
  contactForm.reset();
  clearFormErrors(contactForm, contactFormAlert);
  contactForm.hidden = false;
  contactSuccessState.hidden = true;
  contactSubmitBtn.disabled = false;
  contactSubmitBtn.textContent = t(currentLang, 'sendContactBtn');
  renderContactTarget(member);
  openModal(contactModal);
  document.getElementById('contactSenderName')?.focus();
}

// --- Event Listeners ---

window.addEventListener('codev:langchange', (e) => {
  currentLang = e.detail?.lang === 'ar' ? 'ar' : 'en';
  if (activeContactMember) renderContactTarget(activeContactMember);
  renderNetwork();
});

if (filterTabs) {
  filterTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-network-filter]');
    if (!btn) return;
    currentFilter = btn.getAttribute('data-network-filter');
    filterTabs.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderNetwork();
  });
}

document.querySelectorAll('[data-close-modal]').forEach((el) => {
  el.addEventListener('click', () => {
    const id = el.getAttribute('data-close-modal');
    closeModal(document.getElementById(id));
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (applyModal && !applyModal.hidden) closeModal(applyModal);
    if (contactModal && !contactModal.hidden) closeModal(contactModal);
  }
});

if (applyBio && applyBioCounter) {
  applyBio.addEventListener('input', () => {
    applyBioCounter.textContent = `${applyBio.value.length} / 500`;
  });
}

if (applyPhotoFile) {
  applyPhotoFile.addEventListener('change', async () => {
    const errEl = applyForm.querySelector('[data-error-for="photoUrl"]');
    if (errEl) errEl.textContent = '';
    const file = applyPhotoFile.files?.[0];
    if (!file) return;
    try {
      uploadedPhotoDataUrl = await optimizeAvatarFile(file);
      applyAvatarPreview.src = uploadedPhotoDataUrl;
      applyPhotoUrl.value = '';
      applyPhotoRemove.hidden = false;
    } catch {
      uploadedPhotoDataUrl = '';
      applyPhotoFile.value = '';
      if (errEl) errEl.textContent = t(currentLang, 'errPhotoInvalid');
    }
  });
}

if (applyPhotoUrl) {
  applyPhotoUrl.addEventListener('input', () => {
    const val = applyPhotoUrl.value.trim();
    if (val) {
      uploadedPhotoDataUrl = '';
      applyPhotoFile.value = '';
      const safe = normalizePhotoUrl(val);
      applyAvatarPreview.src = safe || DEFAULT_AVATAR;
      applyPhotoRemove.hidden = false;
    } else if (!uploadedPhotoDataUrl) {
      applyAvatarPreview.src = DEFAULT_AVATAR;
      applyPhotoRemove.hidden = true;
    }
  });
}

if (applyPhotoRemove) {
  applyPhotoRemove.addEventListener('click', () => {
    uploadedPhotoDataUrl = '';
    applyPhotoFile.value = '';
    applyPhotoUrl.value = '';
    applyAvatarPreview.src = DEFAULT_AVATAR;
    applyPhotoRemove.hidden = true;
    const errEl = applyForm.querySelector('[data-error-for="photoUrl"]');
    if (errEl) errEl.textContent = '';
  });
}

if (applyForm) {
  applyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearFormErrors(applyForm, applyFormAlert);

    const payload = {
      fullName: applyForm.fullName.value,
      email: applyForm.email.value,
      specialty: applyForm.specialty.value,
      photoUrl: uploadedPhotoDataUrl || applyForm.photoUrl.value.trim(),
      skills: applyForm.skills.value,
      bio: applyForm.bio.value,
      portfolioUrl: applyForm.portfolioUrl.value,
      githubUrl: applyForm.githubUrl.value,
      linkedinUrl: applyForm.linkedinUrl.value,
    };

    const validation = validateApplicationInput(payload);
    if (!validation.valid) {
      showFieldErrors(applyForm, validation.errors);
      return;
    }

    if (!service.isConfigured()) {
      applyFormAlert.textContent = t(currentLang, 'errFirebaseNotConfigured');
      applyFormAlert.hidden = false;
      return;
    }

    applySubmitBtn.disabled = true;
    applySubmitBtn.textContent = t(currentLang, 'submitting');

    try {
      await service.submitApplication(payload);
      applyForm.hidden = true;
      applySuccessState.hidden = false;
    } catch (err) {
      console.error('Application submission error:', err);
      if (err?.fieldErrors) {
        showFieldErrors(applyForm, err.fieldErrors);
      } else {
        applyFormAlert.textContent = t(currentLang, 'errGenericSubmit');
        applyFormAlert.hidden = false;
      }
    } finally {
      applySubmitBtn.disabled = false;
      applySubmitBtn.textContent = t(currentLang, 'submitApplication');
    }
  });
}

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearFormErrors(contactForm, contactFormAlert);
    if (!activeContactMember) return;

    const payload = {
      memberId: activeContactMember.id,
      memberName: activeContactMember.fullName,
      senderName: contactForm.senderName.value,
      senderEmail: contactForm.senderEmail.value,
      message: contactForm.message.value,
    };

    const validation = validateContactRequestInput(payload);
    if (!validation.valid) {
      showFieldErrors(contactForm, validation.errors);
      return;
    }

    if (!service.isConfigured()) {
      contactFormAlert.textContent = t(currentLang, 'errFirebaseNotConfigured');
      contactFormAlert.hidden = false;
      return;
    }

    contactSubmitBtn.disabled = true;
    contactSubmitBtn.textContent = t(currentLang, 'sending');

    try {
      await service.submitContactRequest(payload);
      contactForm.hidden = true;
      contactSuccessState.hidden = false;
    } catch (err) {
      console.error('Contact request submission error:', err);
      if (err?.fieldErrors) {
        showFieldErrors(contactForm, err.fieldErrors);
      } else {
        contactFormAlert.textContent = t(currentLang, 'errGenericSubmit');
        contactFormAlert.hidden = false;
      }
    } finally {
      contactSubmitBtn.disabled = false;
      contactSubmitBtn.textContent = t(currentLang, 'sendContactBtn');
    }
  });
}

// Initialize CODEV Network section
if (networkSection) {
  renderNetwork();
  loadMembers();
}
