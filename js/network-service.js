import { FIREBASE_CONFIG, isFirebaseConfigured } from './firebase-config.js';
import {
  APPLICATION_STATUSES,
  MEMBER_TYPES,
  cleanMultiline,
  validateApplicationInput,
  validateContactRequestInput,
  validateMemberInput,
} from './validation.js';

const FIREBASE_SDK_VERSION = '10.14.1';
const FIREBASE_CDN_BASE = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;

function toMillis(ts) {
  if (!ts) return 0;
  if (typeof ts === 'number') return ts;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts.seconds === 'number') return ts.seconds * 1000;
  const parsed = Date.parse(ts);
  return Number.isFinite(parsed) ? parsed : 0;
}

function sortMembers(members) {
  return [...members].sort((a, b) => {
    const orderDiff = (Number(b.displayOrder) || 0) - (Number(a.displayOrder) || 0);
    if (orderDiff !== 0) return orderDiff;
    // Official CODEV Team appears before Independent Collaborators when displayOrder ties
    const typeScore = (m) => (m.memberType === MEMBER_TYPES.OFFICIAL_TEAM ? 1 : 0);
    const typeDiff = typeScore(b) - typeScore(a);
    if (typeDiff !== 0) return typeDiff;
    return toMillis(b.createdAt) - toMillis(a.createdAt);
  });
}

function sortNewestFirst(items) {
  return [...items].sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
}

export class ServiceError extends Error {
  constructor(code, message, fieldErrors = null) {
    super(message || code);
    this.name = 'ServiceError';
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

/**
 * Creates a live Firebase Auth + Firestore backend adapter using modular Firebase ESM CDN.
 * Only imports the CDN modules when Firebase is configured, preventing runtime errors beforehand.
 */
export function createFirebaseBackend(config = FIREBASE_CONFIG) {
  let initPromise = null;

  async function ensureInit() {
    if (!isFirebaseConfigured(config)) {
      throw new ServiceError('not-configured', 'Firebase is not configured yet.');
    }
    if (!initPromise) {
      initPromise = (async () => {
        const [appMod, authMod, fsMod] = await Promise.all([
          import(`${FIREBASE_CDN_BASE}/firebase-app.js`),
          import(`${FIREBASE_CDN_BASE}/firebase-auth.js`),
          import(`${FIREBASE_CDN_BASE}/firebase-firestore.js`),
        ]);

        const existingApps = appMod.getApps();
        const app = existingApps.length ? existingApps[0] : appMod.initializeApp(config);
        const auth = authMod.getAuth(app);
        const db = fsMod.getFirestore(app);
        return { app, auth, db, authMod, fsMod };
      })();
    }
    return initPromise;
  }

  return {
    isConfigured() {
      return isFirebaseConfigured(config);
    },

    async listPublicMembers() {
      const { db, fsMod } = await ensureInit();
      const q = fsMod.query(
        fsMod.collection(db, 'members'),
        fsMod.where('isVisible', '==', true)
      );
      const snap = await fsMod.getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },

    async addApplication(data) {
      const { db, fsMod } = await ensureInit();
      const ref = await fsMod.addDoc(fsMod.collection(db, 'applications'), {
        ...data,
        createdAt: fsMod.serverTimestamp(),
      });
      return { id: ref.id };
    },

    async addContactRequest(data) {
      const { db, fsMod } = await ensureInit();
      const ref = await fsMod.addDoc(fsMod.collection(db, 'contact_requests'), {
        ...data,
        createdAt: fsMod.serverTimestamp(),
      });
      return { id: ref.id };
    },

    async getCurrentUser() {
      const { auth } = await ensureInit();
      return auth.currentUser
        ? { uid: auth.currentUser.uid, email: auth.currentUser.email || '' }
        : null;
    },

    async onAuthStateChange(callback) {
      const { auth, authMod } = await ensureInit();
      return authMod.onAuthStateChanged(auth, (user) => {
        callback(user ? { uid: user.uid, email: user.email || '' } : null);
      });
    },

    async signInWithEmail(email, password) {
      const { auth, authMod } = await ensureInit();
      const cred = await authMod.signInWithEmailAndPassword(auth, email, password);
      return { uid: cred.user.uid, email: cred.user.email || '' };
    },

    async signOut() {
      const { auth, authMod } = await ensureInit();
      await authMod.signOut(auth);
    },

    async checkIsAdmin(uid) {
      if (!uid) return false;
      const { db, fsMod } = await ensureInit();
      try {
        const snap = await fsMod.getDoc(fsMod.doc(db, 'admins', uid));
        return snap.exists() && snap.data()?.active !== false;
      } catch {
        return false;
      }
    },

    async listApplications() {
      const { db, fsMod } = await ensureInit();
      const snap = await fsMod.getDocs(fsMod.collection(db, 'applications'));
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },

    async getApplication(applicationId) {
      const { db, fsMod } = await ensureInit();
      const snap = await fsMod.getDoc(fsMod.doc(db, 'applications', applicationId));
      return snap.exists() ? { id: snap.id, ...snap.data() } : null;
    },

    async approveApplicationBatch({ applicationId, publicMember, privateEmail, adminUid, adminNote }) {
      const { db, fsMod } = await ensureInit();
      const batch = fsMod.writeBatch(db);
      const memberRef = fsMod.doc(fsMod.collection(db, 'members'));
      const now = fsMod.serverTimestamp();

      batch.set(memberRef, {
        ...publicMember,
        createdAt: now,
        updatedAt: now,
      });

      if (privateEmail) {
        const contactRef = fsMod.doc(db, 'member_contacts', memberRef.id);
        batch.set(contactRef, {
          email: privateEmail,
          updatedAt: now,
        });
      }

      const appRef = fsMod.doc(db, 'applications', applicationId);
      batch.update(appRef, {
        status: APPLICATION_STATUSES.APPROVED,
        assignedMemberType: publicMember.memberType,
        approvedMemberId: memberRef.id,
        adminNote: adminNote || '',
        reviewedBy: adminUid,
        reviewedAt: now,
      });

      await batch.commit();
      return { memberId: memberRef.id };
    },

    async rejectApplicationDoc({ applicationId, adminUid, adminNote }) {
      const { db, fsMod } = await ensureInit();
      await fsMod.updateDoc(fsMod.doc(db, 'applications', applicationId), {
        status: APPLICATION_STATUSES.REJECTED,
        adminNote: adminNote || '',
        reviewedBy: adminUid,
        reviewedAt: fsMod.serverTimestamp(),
      });
    },

    async deleteApplicationDoc(applicationId) {
      const { db, fsMod } = await ensureInit();
      await fsMod.deleteDoc(fsMod.doc(db, 'applications', applicationId));
    },

    async listAllMembersWithPrivateContacts() {
      const { db, fsMod } = await ensureInit();
      const [membersSnap, contactsSnap] = await Promise.all([
        fsMod.getDocs(fsMod.collection(db, 'members')),
        fsMod.getDocs(fsMod.collection(db, 'member_contacts')),
      ]);
      const contactsMap = new Map();
      contactsSnap.docs.forEach((d) => {
        contactsMap.set(d.id, d.data()?.email || '');
      });
      return membersSnap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        privateEmail: contactsMap.get(d.id) || '',
      }));
    },

    async createMemberBatch({ publicMember, privateEmail }) {
      const { db, fsMod } = await ensureInit();
      const batch = fsMod.writeBatch(db);
      const memberRef = fsMod.doc(fsMod.collection(db, 'members'));
      const now = fsMod.serverTimestamp();

      batch.set(memberRef, {
        ...publicMember,
        createdAt: now,
        updatedAt: now,
      });

      if (privateEmail) {
        batch.set(fsMod.doc(db, 'member_contacts', memberRef.id), {
          email: privateEmail,
          updatedAt: now,
        });
      }

      await batch.commit();
      return { memberId: memberRef.id };
    },

    async updateMemberBatch({ memberId, publicMember, privateEmail }) {
      const { db, fsMod } = await ensureInit();
      const batch = fsMod.writeBatch(db);
      const now = fsMod.serverTimestamp();

      batch.update(fsMod.doc(db, 'members', memberId), {
        ...publicMember,
        updatedAt: now,
      });

      const contactRef = fsMod.doc(db, 'member_contacts', memberId);
      if (privateEmail) {
        batch.set(contactRef, { email: privateEmail, updatedAt: now }, { merge: true });
      } else {
        batch.delete(contactRef);
      }

      await batch.commit();
    },

    async setMemberVisibilityDoc(memberId, isVisible) {
      const { db, fsMod } = await ensureInit();
      await fsMod.updateDoc(fsMod.doc(db, 'members', memberId), {
        isVisible: Boolean(isVisible),
        updatedAt: fsMod.serverTimestamp(),
      });
    },

    async deleteMemberBatch(memberId) {
      const { db, fsMod } = await ensureInit();
      const batch = fsMod.writeBatch(db);
      batch.delete(fsMod.doc(db, 'members', memberId));
      batch.delete(fsMod.doc(db, 'member_contacts', memberId));
      await batch.commit();
    },

    async listContactRequests() {
      const { db, fsMod } = await ensureInit();
      const snap = await fsMod.getDocs(fsMod.collection(db, 'contact_requests'));
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },

    async setContactRequestStatusDoc(requestId, status) {
      const { db, fsMod } = await ensureInit();
      await fsMod.updateDoc(fsMod.doc(db, 'contact_requests', requestId), {
        status: status === 'handled' ? 'handled' : 'new',
        updatedAt: fsMod.serverTimestamp(),
      });
    },

    async deleteContactRequestDoc(requestId) {
      const { db, fsMod } = await ensureInit();
      await fsMod.deleteDoc(fsMod.doc(db, 'contact_requests', requestId));
    },
  };
}

/**
 * Domain service layer enforcing validation, role separation, and data privacy.
 * Accepts a backend adapter (Firebase in production, in-memory rules backend in tests).
 */
export function createNetworkService(backend = createFirebaseBackend()) {
  async function requireAdminUser() {
    const user = await backend.getCurrentUser();
    if (!user) {
      throw new ServiceError('unauthenticated', 'Admin sign-in is required.');
    }
    const isAdmin = await backend.checkIsAdmin(user.uid);
    if (!isAdmin) {
      throw new ServiceError('unauthorized', 'This account is not an authorized CODEV admin.');
    }
    return user;
  }

  return {
    isConfigured() {
      return backend.isConfigured();
    },

    // --- Public API ---

    async getPublicMembers() {
      const rows = await backend.listPublicMembers();
      // Defense-in-depth: strip any private fields if accidentally present and enforce visibility
      const safe = rows
        .filter((m) => m.isVisible === true)
        .map((m) => ({
          id: m.id,
          fullName: m.fullName || '',
          specialty: m.specialty || '',
          memberType:
            m.memberType === MEMBER_TYPES.OFFICIAL_TEAM
              ? MEMBER_TYPES.OFFICIAL_TEAM
              : MEMBER_TYPES.INDEPENDENT_COLLABORATOR,
          photoUrl: m.photoUrl || '',
          bio: m.bio || '',
          skills: Array.isArray(m.skills) ? m.skills : [],
          rating:
            typeof m.rating === 'number' && m.rating >= 1 && m.rating <= 5 ? m.rating : null,
          availability: m.availability || '',
          portfolioUrl: m.portfolioUrl || '',
          githubUrl: m.githubUrl || '',
          linkedinUrl: m.linkedinUrl || '',
          displayOrder: Number(m.displayOrder) || 0,
          createdAt: m.createdAt || null,
        }));
      return sortMembers(safe);
    },

    async submitApplication(input) {
      const result = validateApplicationInput(input);
      if (!result.valid) {
        throw new ServiceError('validation-error', 'Invalid application data.', result.errors);
      }
      // Strictly writes ONLY to private `applications` collection with status='pending'.
      // Never adds applicant to `members`.
      return backend.addApplication({
        ...result.data,
        status: APPLICATION_STATUSES.PENDING,
      });
    },

    async submitContactRequest(input) {
      const result = validateContactRequestInput(input);
      if (!result.valid) {
        throw new ServiceError('validation-error', 'Invalid contact message.', result.errors);
      }
      return backend.addContactRequest(result.data);
    },

    // --- Admin Authentication ---

    async observeAdminAuth(callback) {
      if (!backend.isConfigured()) {
        callback({ status: 'unconfigured', user: null });
        return () => {};
      }
      return backend.onAuthStateChange(async (user) => {
        if (!user) {
          callback({ status: 'signed_out', user: null });
          return;
        }
        const isAdmin = await backend.checkIsAdmin(user.uid);
        if (!isAdmin) {
          callback({ status: 'unauthorized', user });
          return;
        }
        callback({ status: 'authorized', user });
      });
    },

    async signInAdmin(email, password) {
      if (!email || !password) {
        throw new ServiceError('invalid-credentials', 'Email and password are required.');
      }
      const user = await backend.signInWithEmail(email.trim(), password);
      const isAdmin = await backend.checkIsAdmin(user.uid);
      if (!isAdmin) {
        await backend.signOut();
        throw new ServiceError('unauthorized', 'Account is not authorized as CODEV admin.');
      }
      return user;
    },

    async signOutAdmin() {
      await backend.signOut();
    },

    // --- Admin Applications Management ---

    async getApplicationsAdmin() {
      await requireAdminUser();
      const rows = await backend.listApplications();
      return sortNewestFirst(rows);
    },

    async approveApplication(applicationId, overrides = {}) {
      const admin = await requireAdminUser();
      const app = await backend.getApplication(applicationId);
      if (!app) {
        throw new ServiceError('not-found', 'Application not found.');
      }

      // Classification defaults to independent_collaborator — never auto-labels as official employee.
      const chosenType =
        overrides.memberType === MEMBER_TYPES.OFFICIAL_TEAM
          ? MEMBER_TYPES.OFFICIAL_TEAM
          : MEMBER_TYPES.INDEPENDENT_COLLABORATOR;

      const memberValidation = validateMemberInput({
        fullName: overrides.fullName ?? app.fullName,
        specialty: overrides.specialty ?? app.specialty,
        memberType: chosenType,
        photoUrl: overrides.photoUrl !== undefined ? overrides.photoUrl : app.photoUrl,
        bio: overrides.bio !== undefined ? overrides.bio : app.bio,
        skills: overrides.skills !== undefined ? overrides.skills : app.skills,
        rating: overrides.rating !== undefined ? overrides.rating : null,
        availability: overrides.availability ?? '',
        portfolioUrl:
          overrides.portfolioUrl !== undefined ? overrides.portfolioUrl : app.portfolioUrl,
        githubUrl: overrides.githubUrl !== undefined ? overrides.githubUrl : app.githubUrl,
        linkedinUrl:
          overrides.linkedinUrl !== undefined ? overrides.linkedinUrl : app.linkedinUrl,
        isVisible: overrides.isVisible !== undefined ? Boolean(overrides.isVisible) : true,
        displayOrder: overrides.displayOrder ?? 0,
        privateEmail: overrides.privateEmail !== undefined ? overrides.privateEmail : app.email,
      });

      if (!memberValidation.valid) {
        throw new ServiceError(
          'validation-error',
          'Invalid member details during approval.',
          memberValidation.errors
        );
      }

      const adminNote = cleanMultiline(overrides.adminNote || '').slice(0, 500);

      return backend.approveApplicationBatch({
        applicationId,
        publicMember: memberValidation.data.publicMember,
        privateEmail: memberValidation.data.privateEmail,
        adminUid: admin.uid,
        adminNote,
      });
    },

    async rejectApplication(applicationId, adminNote = '') {
      const admin = await requireAdminUser();
      const app = await backend.getApplication(applicationId);
      if (!app) {
        throw new ServiceError('not-found', 'Application not found.');
      }
      await backend.rejectApplicationDoc({
        applicationId,
        adminUid: admin.uid,
        adminNote: cleanMultiline(adminNote).slice(0, 500),
      });
    },

    async deleteApplication(applicationId) {
      await requireAdminUser();
      await backend.deleteApplicationDoc(applicationId);
    },

    // --- Admin Members CRUD ---

    async getAllMembersAdmin() {
      await requireAdminUser();
      const rows = await backend.listAllMembersWithPrivateContacts();
      return sortMembers(rows);
    },

    async createMember(input) {
      await requireAdminUser();
      const res = validateMemberInput(input);
      if (!res.valid) {
        throw new ServiceError('validation-error', 'Invalid member data.', res.errors);
      }
      return backend.createMemberBatch(res.data);
    },

    async updateMember(memberId, input) {
      await requireAdminUser();
      const res = validateMemberInput(input);
      if (!res.valid) {
        throw new ServiceError('validation-error', 'Invalid member data.', res.errors);
      }
      await backend.updateMemberBatch({
        memberId,
        publicMember: res.data.publicMember,
        privateEmail: res.data.privateEmail,
      });
    },

    async toggleMemberVisibility(memberId, isVisible) {
      await requireAdminUser();
      await backend.setMemberVisibilityDoc(memberId, Boolean(isVisible));
    },

    async deleteMember(memberId) {
      await requireAdminUser();
      await backend.deleteMemberBatch(memberId);
    },

    // --- Admin Contact Requests ---

    async getContactRequestsAdmin() {
      await requireAdminUser();
      const rows = await backend.listContactRequests();
      return sortNewestFirst(rows);
    },

    async updateContactRequestStatus(requestId, status) {
      await requireAdminUser();
      await backend.setContactRequestStatusDoc(requestId, status);
    },

    async deleteContactRequest(requestId) {
      await requireAdminUser();
      await backend.deleteContactRequestDoc(requestId);
    },
  };
}
