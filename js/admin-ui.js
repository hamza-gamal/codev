import {
  getDir,
  getSavedLang,
  getSavedTheme,
  setSavedLang,
  setSavedTheme,
  t,
} from '../js/i18n.js';
import { createNetworkService } from '../js/network-service.js';
import {
  APPLICATION_STATUSES,
  MEMBER_TYPES,
  escapeHtml,
  normalizePhotoUrl,
  optimizeAvatarFile,
  validateMemberInput,
} from '../js/validation.js';

const DEFAULT_AVATAR = '../assets/default-avatar.svg';
const service = createNetworkService();

let currentLang = getSavedLang();
let currentTheme = getSavedTheme();
let activeTab = 'applications';
let appFilter = 'pending';
let memberFilter = 'all';
let memberSearch = '';

let applications = [];
let members = [];
let contacts = [];

let activeApplicationId = null;
let editingMemberId = null;
let memberUploadedPhoto = '';
let toastTimer = null;

// Views
const authLoadingView = document.getElementById('authLoadingView');
const unconfiguredView = document.getElementById('unconfiguredView');
const loginView = document.getElementById('loginView');
const dashboardView = document.getElementById('dashboardView');

// Nav & Auth
const adminUserEmail = document.getElementById('adminUserEmail');
const siteThemeToggle = document.getElementById('siteThemeToggle');
const langDropdown = document.getElementById('langDropdown');
const siteLangToggle = document.getElementById('siteLangToggle');
const langDropdownMenu = document.getElementById('langDropdownMenu');
const currentLangLabel = document.getElementById('currentLangLabel');
const signOutBtn = document.getElementById('signOutBtn');
const loginForm = document.getElementById('adminLoginForm');
const loginAlert = document.getElementById('loginAlert');
const loginSubmitBtn = document.getElementById('loginSubmitBtn');

// Dashboard controls
const refreshDashboardBtn = document.getElementById('refreshDashboardBtn');
const addMemberBtn = document.getElementById('addMemberBtn');
const adminMainTabs = document.getElementById('adminMainTabs');
const panelApplications = document.getElementById('panelApplications');
const panelMembers = document.getElementById('panelMembers');
const panelContacts = document.getElementById('panelContacts');
const appStatusFilters = document.getElementById('appStatusFilters');
const memberFilters = document.getElementById('memberFilters');
const memberSearchInput = document.getElementById('memberSearchInput');
const applicationsList = document.getElementById('applicationsList');
const membersAdminList = document.getElementById('membersAdminList');
const contactsAdminList = document.getElementById('contactsAdminList');

// Stats
const statPending = document.getElementById('statPending');
const statOfficial = document.getElementById('statOfficial');
const statCollaborators = document.getElementById('statCollaborators');
const statHidden = document.getElementById('statHidden');
const statContacts = document.getElementById('statContacts');
const tabCountApps = document.getElementById('tabCountApps');
const tabCountMembers = document.getElementById('tabCountMembers');
const tabCountContacts = document.getElementById('tabCountContacts');

// Modals
const approveModal = document.getElementById('approveModal');
const approveForm = document.getElementById('approveForm');
const approveFormAlert = document.getElementById('approveFormAlert');
const approveSubmitBtn = document.getElementById('approveSubmitBtn');

const rejectModal = document.getElementById('rejectModal');
const rejectForm = document.getElementById('rejectForm');
const rejectSubmitBtn = document.getElementById('rejectSubmitBtn');

const memberEditorModal = document.getElementById('memberEditorModal');
const memberEditorTitle = document.getElementById('memberEditorTitle');
const memberEditorForm = document.getElementById('memberEditorForm');
const memberEditorAlert = document.getElementById('memberEditorAlert');
const memberEditorSubmitBtn = document.getElementById('memberEditorSubmitBtn');
const memberPhotoFile = document.getElementById('memberPhotoFile');
const memberPhotoUrl = document.getElementById('memberPhotoUrl');
const memberPhotoRemove = document.getElementById('memberPhotoRemove');
const memberAvatarPreview = document.getElementById('memberAvatarPreview');

const adminToast = document.getElementById('adminToast');

function showToast(message, isError = false) {
  if (!adminToast) return;
  clearTimeout(toastTimer);
  adminToast.textContent = message;
  adminToast.classList.toggle('is-error', isError);
  adminToast.hidden = false;
  toastTimer = setTimeout(() => {
    adminToast.hidden = true;
  }, 4000);
}

function showView(name) {
  authLoadingView.hidden = name !== 'loading';
  unconfiguredView.hidden = name !== 'unconfigured';
  loginView.hidden = name !== 'login';
  dashboardView.hidden = name !== 'dashboard';
}

function formatDate(ts) {
  if (!ts) return '—';
  let date = null;
  if (typeof ts.toDate === 'function') date = ts.toDate();
  else if (typeof ts.seconds === 'number') date = new Date(ts.seconds * 1000);
  else date = new Date(ts);
  if (!date || Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(currentLang === 'ar' ? 'ar-EG' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', currentTheme);
  if (siteThemeToggle) {
    const isLight = currentTheme === 'light';
    const label = t(currentLang, isLight ? 'themeToggleLight' : 'themeToggleDark');
    siteThemeToggle.setAttribute('aria-label', label);
    siteThemeToggle.setAttribute('title', label);
  }
}

function applyTranslations() {
  const dir = getDir(currentLang);
  document.documentElement.lang = currentLang;
  document.documentElement.dir = dir;
  document.querySelectorAll('[data-i18n-scope]').forEach((el) => {
    el.setAttribute('dir', dir);
  });
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(currentLang, el.getAttribute('data-i18n'));
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(currentLang, el.getAttribute('data-i18n-placeholder')));
  });
  if (currentLangLabel) {
    currentLangLabel.textContent = currentLang === 'ar' ? 'العربية' : 'English';
  }
  if (langDropdownMenu) {
    langDropdownMenu.querySelectorAll('[data-lang-choice]').forEach((opt) => {
      const isActive = opt.getAttribute('data-lang-choice') === currentLang;
      opt.classList.toggle('active', isActive);
      opt.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
  }
  applyTheme();
  renderAllLists();
}

function updateStats() {
  const pendingCount = applications.filter((a) => a.status === APPLICATION_STATUSES.PENDING).length;
  const officialCount = members.filter((m) => m.memberType === MEMBER_TYPES.OFFICIAL_TEAM).length;
  const collabCount = members.filter(
    (m) => m.memberType !== MEMBER_TYPES.OFFICIAL_TEAM
  ).length;
  const hiddenCount = members.filter((m) => !m.isVisible).length;
  const newContactsCount = contacts.filter((c) => c.status !== 'handled').length;

  statPending.textContent = String(pendingCount);
  statOfficial.textContent = String(officialCount);
  statCollaborators.textContent = String(collabCount);
  statHidden.textContent = String(hiddenCount);
  statContacts.textContent = String(newContactsCount);

  tabCountApps.textContent = String(pendingCount);
  tabCountMembers.textContent = String(members.length);
  tabCountContacts.textContent = String(newContactsCount);
}

function renderRoleBadge(memberType) {
  if (memberType === MEMBER_TYPES.OFFICIAL_TEAM) {
    return `<span class="role-badge role-badge-official">★ ${escapeHtml(t(currentLang, 'roleOfficial'))}</span>`;
  }
  return `<span class="role-badge role-badge-collaborator">${escapeHtml(t(currentLang, 'roleCollaborator'))}</span>`;
}

function renderLinks(item) {
  const out = [];
  if (item.portfolioUrl) {
    out.push(`<a class="member-ext-link" href="${escapeHtml(item.portfolioUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t(currentLang, 'portfolioLink'))} ↗</a>`);
  }
  if (item.githubUrl) {
    out.push(`<a class="member-ext-link" href="${escapeHtml(item.githubUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t(currentLang, 'githubLink'))} ↗</a>`);
  }
  if (item.linkedinUrl) {
    out.push(`<a class="member-ext-link" href="${escapeHtml(item.linkedinUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t(currentLang, 'linkedinLink'))} ↗</a>`);
  }
  return out.length ? `<div class="member-ext-links">${out.join('')}</div>` : '';
}

function renderApplications() {
  const filtered =
    appFilter === 'all'
      ? applications
      : applications.filter((a) => a.status === appFilter);

  if (filtered.length === 0) {
    applicationsList.innerHTML = `<div class="admin-empty-box">${escapeHtml(t(currentLang, 'noApplications'))}</div>`;
    return;
  }

  applicationsList.innerHTML = filtered
    .map((app) => {
      const avatarSrc = app.photoUrl ? escapeHtml(app.photoUrl) : DEFAULT_AVATAR;
      const statusClass =
        app.status === APPLICATION_STATUSES.APPROVED
          ? 'status-approved'
          : app.status === APPLICATION_STATUSES.REJECTED
            ? 'status-rejected'
            : 'status-pending';
      const statusLabel =
        app.status === APPLICATION_STATUSES.APPROVED
          ? t(currentLang, 'appFilterApproved')
          : app.status === APPLICATION_STATUSES.REJECTED
            ? t(currentLang, 'appFilterRejected')
            : t(currentLang, 'rolePending');

      const skillsHtml =
        Array.isArray(app.skills) && app.skills.length
          ? `<div class="member-skills">${app.skills.map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join('')}</div>`
          : '';

      const isPending = app.status === APPLICATION_STATUSES.PENDING;

      return `
        <article class="admin-record-card">
          <div class="admin-record-head">
            <div class="member-identity">
              <img src="${avatarSrc}" alt="${escapeHtml(app.fullName)}" class="member-avatar" onerror="this.onerror=null;this.src='${DEFAULT_AVATAR}';" />
              <div class="member-heading">
                <div class="member-name">${escapeHtml(app.fullName)}</div>
                <div class="member-specialty">${escapeHtml(app.specialty)}</div>
                <div class="member-badges" style="margin-top:6px;">
                  <span class="status-pill ${statusClass}">${escapeHtml(statusLabel)}</span>
                  ${app.assignedMemberType ? renderRoleBadge(app.assignedMemberType) : ''}
                </div>
              </div>
            </div>

            <div class="admin-record-actions">
              ${
                isPending
                  ? `
                <button type="button" class="btn btn-primary btn-sm" data-action="approve-app" data-id="${escapeHtml(app.id)}">
                  ${escapeHtml(t(currentLang, 'reviewApproveBtn'))}
                </button>
                <button type="button" class="btn btn-secondary btn-sm" data-action="reject-app" data-id="${escapeHtml(app.id)}">
                  ${escapeHtml(t(currentLang, 'rejectBtn'))}
                </button>
              `
                  : ''
              }
              <button type="button" class="btn btn-danger btn-sm" data-action="delete-app" data-id="${escapeHtml(app.id)}">
                ${escapeHtml(t(currentLang, 'deleteBtn'))}
              </button>
            </div>
          </div>

          <div class="admin-meta-line">
            <span class="private-email-chip">${escapeHtml(t(currentLang, 'applicantEmailLabel'))}: ${escapeHtml(app.email)}</span>
            <span>${escapeHtml(t(currentLang, 'submittedOn'))}: ${escapeHtml(formatDate(app.createdAt))}</span>
          </div>

          ${app.bio ? `<p class="member-bio">${escapeHtml(app.bio)}</p>` : ''}
          ${skillsHtml}
          ${renderLinks(app)}
          ${app.adminNote ? `<div class="admin-note-box"><strong>Note:</strong> ${escapeHtml(app.adminNote)}</div>` : ''}
        </article>
      `;
    })
    .join('');
}

function renderMembersAdmin() {
  const query = memberSearch.trim().toLowerCase();
  const filtered = members.filter((m) => {
    if (memberFilter === 'official_team' && m.memberType !== MEMBER_TYPES.OFFICIAL_TEAM) return false;
    if (
      memberFilter === 'independent_collaborator' &&
      m.memberType !== MEMBER_TYPES.INDEPENDENT_COLLABORATOR
    ) {
      return false;
    }
    if (memberFilter === 'visible' && !m.isVisible) return false;
    if (memberFilter === 'hidden' && m.isVisible) return false;

    if (query) {
      const hay = [m.fullName, m.specialty, m.bio, ...(m.skills || [])]
        .join(' ')
        .toLowerCase();
      return hay.includes(query);
    }
    return true;
  });

  if (filtered.length === 0) {
    membersAdminList.innerHTML = `<div class="admin-empty-box">${escapeHtml(t(currentLang, 'noMembersAdmin'))}</div>`;
    return;
  }

  membersAdminList.innerHTML = filtered
    .map((m) => {
      const avatarSrc = m.photoUrl ? escapeHtml(m.photoUrl) : DEFAULT_AVATAR;
      const visClass = m.isVisible ? 'status-visible' : 'status-hidden';
      const visLabel = t(currentLang, m.isVisible ? 'visibleBadge' : 'hiddenBadge');
      const toggleLabel = t(currentLang, m.isVisible ? 'hideBtn' : 'showBtn');

      const ratingHtml =
        typeof m.rating === 'number' && m.rating >= 1 && m.rating <= 5
          ? `<span class="member-rating">★ ${m.rating.toFixed(1)}</span>`
          : '';

      const availMap = {
        available: 'availAvailable',
        limited: 'availLimited',
        unavailable: 'availUnavailable',
      };
      const availHtml =
        m.availability && availMap[m.availability]
          ? `<span class="avail-badge avail-${escapeHtml(m.availability)}"><span class="avail-dot"></span>${escapeHtml(t(currentLang, availMap[m.availability]))}</span>`
          : '';

      const skillsHtml =
        Array.isArray(m.skills) && m.skills.length
          ? `<div class="member-skills">${m.skills.map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join('')}</div>`
          : '';

      return `
        <article class="admin-record-card">
          <div class="admin-record-head">
            <div class="member-identity">
              <img src="${avatarSrc}" alt="${escapeHtml(m.fullName)}" class="member-avatar" onerror="this.onerror=null;this.src='${DEFAULT_AVATAR}';" />
              <div class="member-heading">
                <div class="member-name">${escapeHtml(m.fullName)}</div>
                <div class="member-specialty">${escapeHtml(m.specialty)}</div>
                <div class="member-badges" style="margin-top:6px;">
                  ${renderRoleBadge(m.memberType)}
                  <span class="status-pill ${visClass}">${escapeHtml(visLabel)}</span>
                  ${ratingHtml}
                  ${availHtml}
                </div>
              </div>
            </div>

            <div class="admin-record-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-action="edit-member" data-id="${escapeHtml(m.id)}">
                ${escapeHtml(t(currentLang, 'editBtn'))}
              </button>
              <button type="button" class="btn btn-ghost btn-sm" data-action="toggle-visibility" data-id="${escapeHtml(m.id)}" data-next-visible="${m.isVisible ? 'false' : 'true'}">
                ${escapeHtml(toggleLabel)}
              </button>
              <button type="button" class="btn btn-danger btn-sm" data-action="delete-member" data-id="${escapeHtml(m.id)}">
                ${escapeHtml(t(currentLang, 'deleteBtn'))}
              </button>
            </div>
          </div>

          ${
            m.privateEmail
              ? `<div class="admin-meta-line"><span class="private-email-chip">${escapeHtml(t(currentLang, 'applicantEmailLabel'))}: ${escapeHtml(m.privateEmail)}</span></div>`
              : ''
          }
          ${m.bio ? `<p class="member-bio">${escapeHtml(m.bio)}</p>` : ''}
          ${skillsHtml}
          ${renderLinks(m)}
        </article>
      `;
    })
    .join('');
}

function renderContactsAdmin() {
  if (contacts.length === 0) {
    contactsAdminList.innerHTML = `<div class="admin-empty-box">${escapeHtml(t(currentLang, 'noContacts'))}</div>`;
    return;
  }

  contactsAdminList.innerHTML = contacts
    .map((c) => {
      const isHandled = c.status === 'handled';
      const statusClass = isHandled ? 'status-handled' : 'status-new';
      const statusLabel = t(currentLang, isHandled ? 'statusHandled' : 'statusNew');
      const toggleLabel = t(currentLang, isHandled ? 'reopenBtn' : 'markHandledBtn');

      return `
        <article class="admin-record-card">
          <div class="admin-record-head">
            <div>
              <div class="member-badges" style="margin-bottom:6px;">
                <span class="status-pill ${statusClass}">${escapeHtml(statusLabel)}</span>
                <span class="tag">${escapeHtml(t(currentLang, 'regardingMember'))}: ${escapeHtml(c.memberName)}</span>
              </div>
              <div class="admin-meta-line">
                <strong>${escapeHtml(t(currentLang, 'fromSender'))}: ${escapeHtml(c.senderName)}</strong>
                <span class="private-email-chip">${escapeHtml(c.senderEmail)}</span>
                <span>${escapeHtml(formatDate(c.createdAt))}</span>
              </div>
            </div>
            <div class="admin-record-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-action="toggle-contact" data-id="${escapeHtml(c.id)}" data-next-status="${isHandled ? 'new' : 'handled'}">
                ${escapeHtml(toggleLabel)}
              </button>
              <button type="button" class="btn btn-danger btn-sm" data-action="delete-contact" data-id="${escapeHtml(c.id)}">
                ${escapeHtml(t(currentLang, 'deleteBtn'))}
              </button>
            </div>
          </div>
          <p class="member-bio" style="white-space:pre-wrap;">${escapeHtml(c.message)}</p>
        </article>
      `;
    })
    .join('');
}

function renderAllLists() {
  updateStats();
  renderApplications();
  renderMembersAdmin();
  renderContactsAdmin();
}

async function refreshDashboardData() {
  try {
    const [appsData, membersData, contactsData] = await Promise.all([
      service.getApplicationsAdmin(),
      service.getAllMembersAdmin(),
      service.getContactRequestsAdmin(),
    ]);
    applications = appsData;
    members = membersData;
    contacts = contactsData;
    renderAllLists();
  } catch (err) {
    console.error('Admin refresh error:', err);
    showToast(t(currentLang, 'errGenericSubmit'), true);
  }
}

// --- Modal Utilities ---

function openModal(modalEl) {
  modalEl.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeModal(modalEl) {
  modalEl.hidden = true;
  document.body.style.overflow = '';
}

function clearErrors(formEl, alertEl) {
  formEl.querySelectorAll('.field-error').forEach((el) => {
    el.textContent = '';
  });
  if (alertEl) {
    alertEl.hidden = true;
    alertEl.textContent = '';
  }
}

function showErrors(formEl, errors) {
  for (const [field, key] of Object.entries(errors || {})) {
    const el = formEl.querySelector(`[data-error-for="${field}"]`);
    if (el) el.textContent = t(currentLang, key);
  }
}

function openApproveModal(app) {
  activeApplicationId = app.id;
  clearErrors(approveForm, approveFormAlert);
  approveForm.memberType.value = MEMBER_TYPES.INDEPENDENT_COLLABORATOR;
  approveForm.fullName.value = app.fullName || '';
  approveForm.specialty.value = app.specialty || '';
  approveForm.skills.value = Array.isArray(app.skills) ? app.skills.join(', ') : '';
  approveForm.bio.value = app.bio || '';
  approveForm.availability.value = '';
  approveForm.rating.value = '';
  approveForm.isVisible.checked = true;
  approveForm.adminNote.value = '';
  openModal(approveModal);
}

function openRejectModal(app) {
  activeApplicationId = app.id;
  rejectForm.reset();
  openModal(rejectModal);
}

function openMemberEditor(member = null) {
  editingMemberId = member ? member.id : null;
  memberUploadedPhoto = '';
  clearErrors(memberEditorForm, memberEditorAlert);
  memberEditorTitle.textContent = t(
    currentLang,
    member ? 'editMemberTitle' : 'addMemberTitle'
  );

  memberEditorForm.fullName.value = member?.fullName || '';
  memberEditorForm.specialty.value = member?.specialty || '';
  memberEditorForm.memberType.value =
    member?.memberType === MEMBER_TYPES.OFFICIAL_TEAM
      ? MEMBER_TYPES.OFFICIAL_TEAM
      : MEMBER_TYPES.INDEPENDENT_COLLABORATOR;
  memberEditorForm.availability.value = member?.availability || '';
  memberEditorForm.rating.value =
    typeof member?.rating === 'number' ? String(member.rating) : '';
  memberEditorForm.displayOrder.value = String(member?.displayOrder ?? 0);
  memberEditorForm.skills.value = Array.isArray(member?.skills) ? member.skills.join(', ') : '';
  memberEditorForm.bio.value = member?.bio || '';
  memberEditorForm.portfolioUrl.value = member?.portfolioUrl || '';
  memberEditorForm.githubUrl.value = member?.githubUrl || '';
  memberEditorForm.linkedinUrl.value = member?.linkedinUrl || '';
  memberEditorForm.privateEmail.value = member?.privateEmail || '';
  memberEditorForm.isVisible.checked = member ? Boolean(member.isVisible) : true;

  const existingPhoto = member?.photoUrl || '';
  if (existingPhoto.startsWith('data:image/')) {
    memberUploadedPhoto = existingPhoto;
    memberPhotoUrl.value = '';
  } else {
    memberPhotoUrl.value = existingPhoto;
  }
  memberPhotoFile.value = '';
  memberAvatarPreview.src = existingPhoto || DEFAULT_AVATAR;
  memberPhotoRemove.hidden = !existingPhoto;

  openModal(memberEditorModal);
}

// --- Event Listeners ---

siteThemeToggle?.addEventListener('click', () => {
  currentTheme = setSavedTheme(currentTheme === 'dark' ? 'light' : 'dark');
  applyTheme();
});

function setLangMenuOpen(open) {
  if (!langDropdown || !langDropdownMenu || !siteLangToggle) return;
  langDropdown.classList.toggle('open', open);
  langDropdownMenu.hidden = !open;
  siteLangToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
}

siteLangToggle?.addEventListener('click', (e) => {
  e.stopPropagation();
  setLangMenuOpen(langDropdownMenu.hidden);
});

langDropdownMenu?.addEventListener('click', (e) => {
  const opt = e.target.closest('[data-lang-choice]');
  if (!opt) return;
  currentLang = setSavedLang(opt.getAttribute('data-lang-choice'));
  applyTranslations();
  setLangMenuOpen(false);
});

document.addEventListener('click', (e) => {
  if (langDropdown && !langDropdown.contains(e.target)) {
    setLangMenuOpen(false);
  }
});

signOutBtn?.addEventListener('click', async () => {
  try {
    await service.signOutAdmin();
  } catch (err) {
    console.error('Sign out error:', err);
  }
});

loginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginAlert.hidden = true;
  loginAlert.textContent = '';

  const email = loginForm.email.value.trim();
  const password = loginForm.password.value;
  if (!email || !password) {
    loginAlert.textContent = t(currentLang, 'loginErrorInvalid');
    loginAlert.hidden = false;
    return;
  }

  loginSubmitBtn.disabled = true;
  loginSubmitBtn.textContent = t(currentLang, 'signingIn');

  try {
    await service.signInAdmin(email, password);
    loginForm.reset();
  } catch (err) {
    const code = err?.code || '';
    if (code === 'unauthorized') {
      loginAlert.textContent = t(currentLang, 'loginErrorUnauthorized');
    } else if (code.includes('network')) {
      loginAlert.textContent = t(currentLang, 'loginErrorNetwork');
    } else {
      loginAlert.textContent = t(currentLang, 'loginErrorInvalid');
    }
    loginAlert.hidden = false;
  } finally {
    loginSubmitBtn.disabled = false;
    loginSubmitBtn.textContent = t(currentLang, 'loginBtn');
  }
});

refreshDashboardBtn?.addEventListener('click', refreshDashboardData);
addMemberBtn?.addEventListener('click', () => openMemberEditor(null));

adminMainTabs?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-admin-tab]');
  if (!btn) return;
  activeTab = btn.getAttribute('data-admin-tab');
  adminMainTabs.querySelectorAll('.admin-tab').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  panelApplications.hidden = activeTab !== 'applications';
  panelMembers.hidden = activeTab !== 'members';
  panelContacts.hidden = activeTab !== 'contacts';
});

appStatusFilters?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-app-filter]');
  if (!btn) return;
  appFilter = btn.getAttribute('data-app-filter');
  appStatusFilters.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  renderApplications();
});

memberFilters?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-member-filter]');
  if (!btn) return;
  memberFilter = btn.getAttribute('data-member-filter');
  memberFilters.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  renderMembersAdmin();
});

memberSearchInput?.addEventListener('input', () => {
  memberSearch = memberSearchInput.value;
  renderMembersAdmin();
});

// Delegated record actions
applicationsList?.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.getAttribute('data-action');
  const id = btn.getAttribute('data-id');
  const app = applications.find((a) => a.id === id);
  if (!app) return;

  if (action === 'approve-app') {
    openApproveModal(app);
  } else if (action === 'reject-app') {
    openRejectModal(app);
  } else if (action === 'delete-app') {
    if (!window.confirm(t(currentLang, 'confirmDeleteApp'))) return;
    try {
      await service.deleteApplication(id);
      showToast(t(currentLang, 'deleteSuccess'));
      await refreshDashboardData();
    } catch {
      showToast(t(currentLang, 'errGenericSubmit'), true);
    }
  }
});

membersAdminList?.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.getAttribute('data-action');
  const id = btn.getAttribute('data-id');
  const member = members.find((m) => m.id === id);
  if (!member) return;

  if (action === 'edit-member') {
    openMemberEditor(member);
  } else if (action === 'toggle-visibility') {
    const nextVisible = btn.getAttribute('data-next-visible') === 'true';
    btn.disabled = true;
    try {
      await service.toggleMemberVisibility(id, nextVisible);
      showToast(t(currentLang, 'visibilityUpdated'));
      await refreshDashboardData();
    } catch {
      showToast(t(currentLang, 'errGenericSubmit'), true);
    } finally {
      btn.disabled = false;
    }
  } else if (action === 'delete-member') {
    if (!window.confirm(t(currentLang, 'confirmDeleteMember'))) return;
    try {
      await service.deleteMember(id);
      showToast(t(currentLang, 'deleteSuccess'));
      await refreshDashboardData();
    } catch {
      showToast(t(currentLang, 'errGenericSubmit'), true);
    }
  }
});

contactsAdminList?.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.getAttribute('data-action');
  const id = btn.getAttribute('data-id');

  if (action === 'toggle-contact') {
    const nextStatus = btn.getAttribute('data-next-status');
    try {
      await service.updateContactRequestStatus(id, nextStatus);
      showToast(t(currentLang, 'contactUpdated'));
      await refreshDashboardData();
    } catch {
      showToast(t(currentLang, 'errGenericSubmit'), true);
    }
  } else if (action === 'delete-contact') {
    if (!window.confirm(t(currentLang, 'confirmDeleteContact'))) return;
    try {
      await service.deleteContactRequest(id);
      showToast(t(currentLang, 'deleteSuccess'));
      await refreshDashboardData();
    } catch {
      showToast(t(currentLang, 'errGenericSubmit'), true);
    }
  }
});

// Approve Form Submit
approveForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!activeApplicationId) return;
  clearErrors(approveForm, approveFormAlert);

  approveSubmitBtn.disabled = true;
  try {
    await service.approveApplication(activeApplicationId, {
      memberType: approveForm.memberType.value,
      fullName: approveForm.fullName.value,
      specialty: approveForm.specialty.value,
      skills: approveForm.skills.value,
      bio: approveForm.bio.value,
      availability: approveForm.availability.value,
      rating: approveForm.rating.value,
      isVisible: approveForm.isVisible.checked,
      adminNote: approveForm.adminNote.value,
    });
    closeModal(approveModal);
    showToast(t(currentLang, 'approveSuccess'));
    await refreshDashboardData();
  } catch (err) {
    if (err?.fieldErrors) {
      showErrors(approveForm, err.fieldErrors);
    } else {
      approveFormAlert.textContent = t(currentLang, 'errGenericSubmit');
      approveFormAlert.hidden = false;
    }
  } finally {
    approveSubmitBtn.disabled = false;
  }
});

// Reject Form Submit
rejectForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!activeApplicationId) return;
  rejectSubmitBtn.disabled = true;
  try {
    await service.rejectApplication(activeApplicationId, rejectForm.adminNote.value);
    closeModal(rejectModal);
    showToast(t(currentLang, 'rejectSuccess'));
    await refreshDashboardData();
  } catch {
    showToast(t(currentLang, 'errGenericSubmit'), true);
  } finally {
    rejectSubmitBtn.disabled = false;
  }
});

// Member Photo Controls
memberPhotoFile?.addEventListener('change', async () => {
  const errEl = memberEditorForm.querySelector('[data-error-for="photoUrl"]');
  if (errEl) errEl.textContent = '';
  const file = memberPhotoFile.files?.[0];
  if (!file) return;
  try {
    memberUploadedPhoto = await optimizeAvatarFile(file);
    memberAvatarPreview.src = memberUploadedPhoto;
    memberPhotoUrl.value = '';
    memberPhotoRemove.hidden = false;
  } catch {
    memberUploadedPhoto = '';
    memberPhotoFile.value = '';
    if (errEl) errEl.textContent = t(currentLang, 'errPhotoInvalid');
  }
});

memberPhotoUrl?.addEventListener('input', () => {
  const val = memberPhotoUrl.value.trim();
  if (val) {
    memberUploadedPhoto = '';
    memberPhotoFile.value = '';
    const safe = normalizePhotoUrl(val);
    memberAvatarPreview.src = safe || DEFAULT_AVATAR;
    memberPhotoRemove.hidden = false;
  } else if (!memberUploadedPhoto) {
    memberAvatarPreview.src = DEFAULT_AVATAR;
    memberPhotoRemove.hidden = true;
  }
});

memberPhotoRemove?.addEventListener('click', () => {
  memberUploadedPhoto = '';
  memberPhotoFile.value = '';
  memberPhotoUrl.value = '';
  memberAvatarPreview.src = DEFAULT_AVATAR;
  memberPhotoRemove.hidden = true;
});

// Member Editor Form Submit
memberEditorForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors(memberEditorForm, memberEditorAlert);

  const payload = {
    fullName: memberEditorForm.fullName.value,
    specialty: memberEditorForm.specialty.value,
    memberType: memberEditorForm.memberType.value,
    availability: memberEditorForm.availability.value,
    rating: memberEditorForm.rating.value,
    displayOrder: memberEditorForm.displayOrder.value,
    skills: memberEditorForm.skills.value,
    bio: memberEditorForm.bio.value,
    photoUrl: memberUploadedPhoto || memberPhotoUrl.value.trim(),
    portfolioUrl: memberEditorForm.portfolioUrl.value,
    githubUrl: memberEditorForm.githubUrl.value,
    linkedinUrl: memberEditorForm.linkedinUrl.value,
    privateEmail: memberEditorForm.privateEmail.value,
    isVisible: memberEditorForm.isVisible.checked,
  };

  const check = validateMemberInput(payload);
  if (!check.valid) {
    showErrors(memberEditorForm, check.errors);
    return;
  }

  memberEditorSubmitBtn.disabled = true;
  try {
    if (editingMemberId) {
      await service.updateMember(editingMemberId, payload);
    } else {
      await service.createMember(payload);
    }
    closeModal(memberEditorModal);
    showToast(t(currentLang, 'memberSaved'));
    await refreshDashboardData();
  } catch (err) {
    if (err?.fieldErrors) {
      showErrors(memberEditorForm, err.fieldErrors);
    } else {
      memberEditorAlert.textContent = t(currentLang, 'errGenericSubmit');
      memberEditorAlert.hidden = false;
    }
  } finally {
    memberEditorSubmitBtn.disabled = false;
  }
});

// Close Modals
document.querySelectorAll('[data-close-modal]').forEach((el) => {
  el.addEventListener('click', () => {
    closeModal(document.getElementById(el.getAttribute('data-close-modal')));
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    setLangMenuOpen(false);
    [approveModal, rejectModal, memberEditorModal].forEach((m) => {
      if (m && !m.hidden) closeModal(m);
    });
  }
});

// Initialize Auth Observer
applyTranslations();
showView('loading');

service.observeAdminAuth(async (authState) => {
  if (authState.status === 'unconfigured') {
    adminUserEmail.hidden = true;
    signOutBtn.hidden = true;
    showView('unconfigured');
    return;
  }

  if (authState.status === 'signed_out') {
    adminUserEmail.hidden = true;
    signOutBtn.hidden = true;
    showView('login');
    return;
  }

  if (authState.status === 'unauthorized') {
    adminUserEmail.hidden = true;
    signOutBtn.hidden = true;
    showView('login');
    loginAlert.textContent = t(currentLang, 'loginErrorUnauthorized');
    loginAlert.hidden = false;
    return;
  }

  if (authState.status === 'authorized') {
    adminUserEmail.textContent = authState.user.email || authState.user.uid;
    adminUserEmail.hidden = false;
    signOutBtn.hidden = false;
    showView('dashboard');
    await refreshDashboardData();
  }
});
