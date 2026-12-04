import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { FIREBASE_CONFIG, isFirebaseConfigured } from '../js/firebase-config.js';
import { FOUNDER_MEMBER, TRANSLATIONS, getDir, getSavedLang, getSavedTheme, t } from '../js/i18n.js';
import {
  APPLICATION_STATUSES,
  MEMBER_TYPES,
  escapeHtml,
  normalizePhotoUrl,
  normalizeSafeUrl,
  parseOptionalRating,
  parseSkills,
  validateApplicationInput,
  validateContactRequestInput,
  validateMemberInput,
} from '../js/validation.js';
import { createNetworkService } from '../js/network-service.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

/**
 * In-memory backend mirroring firestore.rules permissions and data isolation
 * so we can test every workflow end-to-end without inventing Firebase keys.
 */
function createMemoryFirestoreBackend() {
  let seq = 1;
  let currentUser = null;
  const authListeners = new Set();

  const users = new Map([
    ['admin@codev.local', { uid: 'uid-admin-1', email: 'admin@codev.local', password: 'strong-test-password' }],
    ['user@example.com', { uid: 'uid-user-2', email: 'user@example.com', password: 'regular-password' }],
  ]);

  const admins = new Map([['uid-admin-1', { active: true }]]);
  const members = new Map();
  const memberContacts = new Map();
  const applications = new Map();
  const contactRequests = new Map();

  function isAdmin() {
    if (!currentUser) return false;
    const rec = admins.get(currentUser.uid);
    return Boolean(rec && rec.active !== false);
  }

  function assertAdmin() {
    if (!isAdmin()) {
      const err = new Error('PERMISSION_DENIED');
      err.code = 'permission-denied';
      throw err;
    }
  }

  function notifyAuth() {
    for (const cb of authListeners) cb(currentUser);
  }

  return {
    _state: { members, memberContacts, applications, contactRequests },

    isConfigured() {
      return true;
    },

    async listPublicMembers() {
      // Mirrors `allow read: if resource.data.isVisible == true || isAdmin()`
      return [...members.values()].filter((m) => m.isVisible === true);
    },

    async addApplication(data) {
      if (data.status !== 'pending') throw new Error('PERMISSION_DENIED: status must be pending');
      const id = `app-${seq++}`;
      applications.set(id, { id, ...data, createdAt: Date.now() });
      return { id };
    },

    async addContactRequest(data) {
      if (data.status !== 'new') throw new Error('PERMISSION_DENIED: status must be new');
      const id = `contact-${seq++}`;
      contactRequests.set(id, { id, ...data, createdAt: Date.now() });
      return { id };
    },

    async getCurrentUser() {
      return currentUser;
    },

    async onAuthStateChange(cb) {
      authListeners.add(cb);
      cb(currentUser);
      return () => authListeners.delete(cb);
    },

    async signInWithEmail(email, password) {
      const found = users.get(email);
      if (!found || found.password !== password) {
        const err = new Error('auth/invalid-credential');
        err.code = 'auth/invalid-credential';
        throw err;
      }
      currentUser = { uid: found.uid, email: found.email };
      notifyAuth();
      return currentUser;
    },

    async signOut() {
      currentUser = null;
      notifyAuth();
    },

    async checkIsAdmin(uid) {
      const rec = admins.get(uid);
      return Boolean(rec && rec.active !== false);
    },

    async listApplications() {
      assertAdmin();
      return [...applications.values()];
    },

    async getApplication(applicationId) {
      assertAdmin();
      return applications.get(applicationId) || null;
    },

    async approveApplicationBatch({ applicationId, publicMember, privateEmail, adminUid, adminNote }) {
      assertAdmin();
      assert.equal('email' in publicMember, false, 'Public member document must never store email');
      const memberId = `mem-${seq++}`;
      const now = Date.now();
      members.set(memberId, { id: memberId, ...publicMember, createdAt: now, updatedAt: now });
      if (privateEmail) {
        memberContacts.set(memberId, { email: privateEmail, updatedAt: now });
      }
      const existing = applications.get(applicationId);
      applications.set(applicationId, {
        ...existing,
        status: APPLICATION_STATUSES.APPROVED,
        assignedMemberType: publicMember.memberType,
        approvedMemberId: memberId,
        adminNote,
        reviewedBy: adminUid,
        reviewedAt: now,
      });
      return { memberId };
    },

    async rejectApplicationDoc({ applicationId, adminUid, adminNote }) {
      assertAdmin();
      const existing = applications.get(applicationId);
      applications.set(applicationId, {
        ...existing,
        status: APPLICATION_STATUSES.REJECTED,
        adminNote,
        reviewedBy: adminUid,
        reviewedAt: Date.now(),
      });
    },

    async deleteApplicationDoc(applicationId) {
      assertAdmin();
      applications.delete(applicationId);
    },

    async listAllMembersWithPrivateContacts() {
      assertAdmin();
      return [...members.values()].map((m) => ({
        ...m,
        privateEmail: memberContacts.get(m.id)?.email || '',
      }));
    },

    async createMemberBatch({ publicMember, privateEmail }) {
      assertAdmin();
      assert.equal('email' in publicMember, false, 'Public member document must never store email');
      const memberId = `mem-${seq++}`;
      const now = Date.now();
      members.set(memberId, { id: memberId, ...publicMember, createdAt: now, updatedAt: now });
      if (privateEmail) {
        memberContacts.set(memberId, { email: privateEmail, updatedAt: now });
      }
      return { memberId };
    },

    async updateMemberBatch({ memberId, publicMember, privateEmail }) {
      assertAdmin();
      const existing = members.get(memberId);
      assert.ok(existing, 'Member must exist');
      members.set(memberId, { ...existing, ...publicMember, updatedAt: Date.now() });
      if (privateEmail) {
        memberContacts.set(memberId, { email: privateEmail, updatedAt: Date.now() });
      } else {
        memberContacts.delete(memberId);
      }
    },

    async setMemberVisibilityDoc(memberId, isVisible) {
      assertAdmin();
      const existing = members.get(memberId);
      members.set(memberId, { ...existing, isVisible: Boolean(isVisible), updatedAt: Date.now() });
    },

    async deleteMemberBatch(memberId) {
      assertAdmin();
      members.delete(memberId);
      memberContacts.delete(memberId);
    },

    async listContactRequests() {
      assertAdmin();
      return [...contactRequests.values()];
    },

    async setContactRequestStatusDoc(requestId, status) {
      assertAdmin();
      const existing = contactRequests.get(requestId);
      contactRequests.set(requestId, { ...existing, status });
    },

    async deleteContactRequestDoc(requestId) {
      assertAdmin();
      contactRequests.delete(requestId);
    },
  };
}

test('firebase-config ships with empty placeholders and no invented credentials', () => {
  assert.equal(isFirebaseConfigured(FIREBASE_CONFIG), false);
  assert.equal(
    isFirebaseConfigured({
      apiKey: 'AIzaSyTest',
      authDomain: 'codev.firebaseapp.com',
      projectId: 'codev-prod',
      appId: '1:123:web:abc',
    }),
    true
  );
  assert.equal(
    isFirebaseConfigured({
      apiKey: 'YOUR_API_KEY',
      authDomain: 'codev.firebaseapp.com',
      projectId: 'codev-prod',
      appId: '1:123:web:abc',
    }),
    false
  );
});

test('i18n has 100% key parity between English and Arabic and correct directions', () => {
  const enKeys = Object.keys(TRANSLATIONS.en).sort();
  const arKeys = Object.keys(TRANSLATIONS.ar).sort();
  assert.deepEqual(arKeys, enKeys);
  for (const key of enKeys) {
    assert.ok(t('en', key).length > 0, `Missing EN text for ${key}`);
    assert.ok(t('ar', key).length > 0, `Missing AR text for ${key}`);
  }
  assert.equal(getDir('en'), 'ltr');
  assert.equal(getDir('ar'), 'rtl');
});

test('validation enforces required fields, optional fields, URL safety, and rating bounds', () => {
  // Missing required fields
  const bad = validateApplicationInput({ fullName: 'A', email: 'bad-email', specialty: '' });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.fullName);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.specialty);

  // Minimal valid application (only required fields, all optional blank)
  const minimal = validateApplicationInput({
    fullName: 'Applicant One',
    email: 'applicant@example.com',
    specialty: 'Frontend Engineer',
  });
  assert.equal(minimal.valid, true);
  assert.equal(minimal.data.status, APPLICATION_STATUSES.PENDING);
  assert.equal(minimal.data.photoUrl, '');
  assert.deepEqual(minimal.data.skills, []);
  assert.equal(minimal.data.bio, '');

  // XSS URLs blocked
  assert.equal(normalizeSafeUrl('javascript:alert(1)'), null);
  assert.equal(normalizeSafeUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(normalizeSafeUrl('https://github.com/hamza-gamal'), 'https://github.com/hamza-gamal');
  assert.equal(normalizePhotoUrl('http://insecure.example.com/a.png'), null);
  assert.equal(normalizePhotoUrl('https://cdn.example.com/a.png'), 'https://cdn.example.com/a.png');

  // Optional ratings strictly validated
  assert.deepEqual(parseOptionalRating(''), { valid: true, value: null });
  assert.deepEqual(parseOptionalRating(null), { valid: true, value: null });
  assert.deepEqual(parseOptionalRating('4.85'), { valid: true, value: 4.9 });
  assert.equal(parseOptionalRating('0').valid, false);
  assert.equal(parseOptionalRating('5.5').valid, false);

  // Skills deduplication (EN + Arabic comma)
  assert.deepEqual(parseSkills('React, react، Node.js, UI/UX'), ['React', 'Node.js', 'UI/UX']);

  // Contact request validation
  assert.equal(
    validateContactRequestInput({
      memberId: 'm1',
      memberName: 'Member',
      senderName: 'Client',
      senderEmail: 'client@example.com',
      message: 'short',
    }).valid,
    false
  );
  assert.equal(
    validateContactRequestInput({
      memberId: 'm1',
      memberName: 'Member',
      senderName: 'Client',
      senderEmail: 'client@example.com',
      message: 'Hello, we would like to discuss a web project with CODEV.',
    }).valid,
    true
  );

  // Member classification never defaults to official_team
  const memberRes = validateMemberInput({
    fullName: 'External Partner',
    specialty: 'UI Designer',
    isVisible: true,
  });
  assert.equal(memberRes.valid, true);
  assert.equal(memberRes.data.publicMember.memberType, MEMBER_TYPES.INDEPENDENT_COLLABORATOR);
  assert.equal(memberRes.data.publicMember.rating, null);

  // HTML escaping
  assert.equal(escapeHtml('<script>"x"</script>'), '&lt;script&gt;&quot;x&quot;&lt;/script&gt;');
});

test('full end-to-end CODEV Network lifecycle, privacy, and admin security', async () => {
  const backend = createMemoryFirestoreBackend();
  const service = createNetworkService(backend);

  // 1. Public visitor submits application — MUST NOT appear in public members
  const { id: app1Id } = await service.submitApplication({
    fullName: 'Test Collaborator',
    email: 'private.applicant@example.com',
    specialty: 'Full-Stack Developer',
    skills: 'TypeScript, Firebase, CSS',
    bio: 'Building fast web tools.',
    githubUrl: 'https://github.com/example-dev',
  });
  assert.ok(app1Id);

  const publicBefore = await service.getPublicMembers();
  assert.equal(publicBefore.length, 0, 'Pending applicant must never appear publicly');

  // 2. Unauthenticated user CANNOT read applications or mutate members
  await assert.rejects(() => service.getApplicationsAdmin(), { code: 'unauthenticated' });
  await assert.rejects(() => service.approveApplication(app1Id), { code: 'unauthenticated' });
  await assert.rejects(() => service.getContactRequestsAdmin(), { code: 'unauthenticated' });

  // 3. Non-admin authenticated user is rejected and signed out
  await assert.rejects(
    () => service.signInAdmin('user@example.com', 'regular-password'),
    { code: 'unauthorized' }
  );
  assert.equal(await backend.getCurrentUser(), null, 'Unauthorized user must be signed out');

  // 4. Authorized admin signs in and reviews pending application
  await service.signInAdmin('admin@codev.local', 'strong-test-password');
  const apps = await service.getApplicationsAdmin();
  assert.equal(apps.length, 1);
  assert.equal(apps[0].status, APPLICATION_STATUSES.PENDING);
  assert.equal(apps[0].email, 'private.applicant@example.com');

  // 5. Admin approves applicant as Independent Collaborator (with NO rating)
  const { memberId: collabId } = await service.approveApplication(app1Id, {
    memberType: MEMBER_TYPES.INDEPENDENT_COLLABORATOR,
    availability: 'available',
    isVisible: true,
  });

  // 6. Admin also adds an Official CODEV Team member with a real rating
  const { memberId: officialId } = await service.createMember({
    fullName: 'Official Member',
    specialty: 'Lead Engineer',
    memberType: MEMBER_TYPES.OFFICIAL_TEAM,
    rating: 4.9,
    skills: 'Architecture, Frontend',
    isVisible: true,
    privateEmail: 'official@codev.local',
  });

  // 7. Public directory returns both with strict classification & ZERO private emails
  await service.signOutAdmin();
  const publicAfter = await service.getPublicMembers();
  assert.equal(publicAfter.length, 2);
  assert.equal(publicAfter[0].id, officialId);
  assert.equal(publicAfter[0].memberType, MEMBER_TYPES.OFFICIAL_TEAM);
  assert.equal(publicAfter[0].rating, 4.9);
  assert.equal(publicAfter[1].id, collabId);
  assert.equal(publicAfter[1].memberType, MEMBER_TYPES.INDEPENDENT_COLLABORATOR);
  assert.equal(publicAfter[1].rating, null);
  for (const m of publicAfter) {
    assert.equal('email' in m, false);
    assert.equal('privateEmail' in m, false);
  }

  // 8. Public visitor submits a second application and a contact request
  const { id: app2Id } = await service.submitApplication({
    fullName: 'Rejected Applicant',
    email: 'reject@example.com',
    specialty: 'QA Tester',
  });
  const { id: contactId } = await service.submitContactRequest({
    memberId: collabId,
    memberName: 'Test Collaborator',
    senderName: 'Prospective Client',
    senderEmail: 'client@company.com',
    message: 'Interested in collaborating on a dashboard project.',
  });
  assert.ok(contactId);

  // 9. Admin rejects second application -> no new member added
  await service.signInAdmin('admin@codev.local', 'strong-test-password');
  await service.rejectApplication(app2Id, 'Not a match right now');
  const allMembers = await service.getAllMembersAdmin();
  assert.equal(allMembers.length, 2);

  // 10. Admin hides collaborator -> removed from public view, preserved in admin view
  await service.toggleMemberVisibility(collabId, false);
  const publicAfterHide = await service.getPublicMembers();
  assert.equal(publicAfterHide.length, 1);
  assert.equal(publicAfterHide[0].id, officialId);

  // 11. Admin edits member specialty, skills, availability, and clears rating
  await service.updateMember(officialId, {
    fullName: 'Official Member',
    specialty: 'Principal Engineer',
    memberType: MEMBER_TYPES.OFFICIAL_TEAM,
    skills: 'Architecture, Systems',
    availability: 'limited',
    rating: '',
    isVisible: true,
    privateEmail: 'official@codev.local',
  });
  const publicEdited = await service.getPublicMembers();
  assert.equal(publicEdited[0].specialty, 'Principal Engineer');
  assert.equal(publicEdited[0].rating, null);
  assert.equal(publicEdited[0].availability, 'limited');

  // 12. Admin reviews and marks contact request handled
  const contacts = await service.getContactRequestsAdmin();
  assert.equal(contacts.length, 1);
  assert.equal(contacts[0].status, 'new');
  await service.updateContactRequestStatus(contactId, 'handled');
  assert.equal((await service.getContactRequestsAdmin())[0].status, 'handled');

  // 13. Admin deletes collaborator -> gone from both members and private contacts
  await service.deleteMember(collabId);
  assert.equal((await service.getAllMembersAdmin()).length, 1);
  assert.equal(backend._state.memberContacts.has(collabId), false);
});

test('firestore.rules enforces security invariants at database layer', () => {
  const rules = fs.readFileSync(path.join(ROOT, 'firestore.rules'), 'utf8');
  assert.match(rules, /match \/admins\/\{uid\}[\s\S]*allow write:\s*if false;/);
  assert.match(rules, /match \/members\/\{memberId\}[\s\S]*allow read:\s*if resource\.data\.isVisible == true \|\| isAdmin\(\);/);
  assert.match(rules, /!\('email' in request\.resource\.data\)/);
  assert.match(rules, /match \/applications\/\{applicationId\}[\s\S]*allow read, update, delete:\s*if isAdmin\(\);/);
  assert.match(rules, /request\.resource\.data\.status == 'pending'/);
  assert.match(rules, /match \/contact_requests\/\{requestId\}[\s\S]*allow read, update, delete:\s*if isAdmin\(\);/);
  assert.match(rules, /match \/member_contacts\/\{memberId\}[\s\S]*allow read, write:\s*if isAdmin\(\);/);
});

test('HTML templates wire all DOM IDs, i18n keys, defaults, and Founder placement cleanly', () => {
  const checkIds = (jsRel, htmlRel, dynamicIds = []) => {
    const js = fs.readFileSync(path.join(ROOT, jsRel), 'utf8');
    const html = fs.readFileSync(path.join(ROOT, htmlRel), 'utf8');
    const ids = [...js.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)].map((m) => m[1]);
    const missing = ids.filter(
      (id) => !dynamicIds.includes(id) && !html.includes(`id="${id}"`)
    );
    assert.deepEqual(missing, [], `${jsRel} references missing IDs in ${htmlRel}`);
  };

  checkIds('js/network-ui.js', 'index.html', ['openApplyModalBtn', 'retryNetworkBtn']);
  checkIds('js/admin-ui.js', 'admin/index.html', []);

  // Verify default theme is dark and default language is English
  assert.equal(getSavedTheme(), 'dark');
  assert.equal(getSavedLang(), 'en');

  // Verify Founder profile has Official CODEV Team classification and strictly NO rating
  assert.equal(FOUNDER_MEMBER.memberType, MEMBER_TYPES.OFFICIAL_TEAM);
  assert.equal(FOUNDER_MEMBER.rating, null);
  assert.match(FOUNDER_MEMBER.portfolioUrl, /hamza-gamal\.github\.io/);

  // Verify all 3 pages have global theme & language toggles, default dark + en, and valid i18n keys
  for (const htmlRel of ['index.html', 'about/index.html', 'admin/index.html']) {
    const html = fs.readFileSync(path.join(ROOT, htmlRel), 'utf8');
    assert.match(html, /<html lang="en" data-theme="dark">/, `${htmlRel} must default to EN + dark`);
    assert.ok(html.includes('id="siteThemeToggle"'), `${htmlRel} missing global theme toggle`);
    assert.ok(html.includes('id="siteLangToggle"'), `${htmlRel} missing global language toggle`);

    const keys = [...html.matchAll(/data-i18n(?:-placeholder)?="([^"]+)"/g)].map((m) => m[1]);
    for (const k of keys) {
      assert.ok(
        k in TRANSLATIONS.en || k.startsWith('founderCard'),
        `${htmlRel} missing EN key: ${k}`
      );
      assert.ok(
        k in TRANSLATIONS.ar || k.startsWith('founderCard'),
        `${htmlRel} missing AR key: ${k}`
      );
    }
  }

  // Verify index.html removed HG Portfolio from #productsGrid, removed in-section lang toggle, and added Hero HG mirrored button + tooltip
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const productsMatch = indexHtml.match(/id="productsGrid"[\s\S]*?<\/section>/);
  assert.ok(productsMatch, 'productsGrid must exist');
  assert.equal(productsMatch[0].includes('HG Portfolio'), false, 'HG Portfolio must not be inside Products');
  assert.equal(indexHtml.includes('id="networkLangToggle"'), false, 'Language toggle must be global, not inside #network');
  assert.ok(indexHtml.includes('class="hero-hg-btn"'), 'Mirrored Hero HG button must exist between Hero CTAs');
  assert.ok(indexHtml.includes('class="hero-hg-tooltip"'), 'Hero HG hover tooltip must exist');
  assert.equal(indexHtml.includes('☀️'), false, 'Theme button must use SVG icon, not emoji');
  assert.equal(indexHtml.includes('🌙'), false, 'Theme button must use SVG icon, not emoji');

  // Verify original background restored (hq-bg.jpg removed from .bg-glow)
  const css = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8');
  assert.equal(css.includes('hq-bg.jpg'), false, 'hq-bg.jpg should be removed from style.css');
  assert.ok(css.includes('[data-theme="light"]'), 'Light mode theme styles must exist');
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/default-avatar.svg')));
});
