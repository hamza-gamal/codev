// Pure validation, sanitization, and image-optimization utilities for CODEV Network

export const MEMBER_TYPES = Object.freeze({
  OFFICIAL_TEAM: 'official_team',
  INDEPENDENT_COLLABORATOR: 'independent_collaborator',
});

export const APPLICATION_STATUSES = Object.freeze({
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
});

export const AVAILABILITY_STATES = Object.freeze([
  '',
  'available',
  'limited',
  'unavailable',
]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SAFE_DATA_IMAGE_REGEX = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const MAX_DATA_URL_LENGTH = 140_000; // ~100 KB binary after base64 overhead
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB raw upload before client resize
const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function cleanText(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim();
}

export function cleanMultiline(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function isValidEmail(email) {
  const cleaned = cleanText(email);
  return cleaned.length >= 5 && cleaned.length <= 160 && EMAIL_REGEX.test(cleaned);
}

export function normalizeSafeUrl(url) {
  const raw = cleanText(url);
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function normalizePhotoUrl(photoUrl) {
  const raw = typeof photoUrl === 'string' ? photoUrl.trim() : '';
  if (!raw) return '';
  if (raw.startsWith('data:image/')) {
    if (raw.length > MAX_DATA_URL_LENGTH || !SAFE_DATA_IMAGE_REGEX.test(raw)) {
      return null;
    }
    return raw;
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') {
      return null;
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function parseSkills(input) {
  const list = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? input.split(/[,،\n]+/)
      : [];

  const seen = new Set();
  const skills = [];
  for (const item of list) {
    const cleaned = cleanText(String(item ?? ''));
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    skills.push(cleaned);
  }
  return skills;
}

export function parseOptionalRating(value) {
  if (value === null || value === undefined || String(value).trim() === '') {
    return { valid: true, value: null };
  }
  const num = Number(value);
  if (!Number.isFinite(num) || num < 1 || num > 5) {
    return { valid: false, value: null };
  }
  return { valid: true, value: Math.round(num * 10) / 10 };
}

export function validateApplicationInput(input = {}) {
  const errors = {};

  const fullName = cleanText(input.fullName);
  if (fullName.length < 2 || fullName.length > 100) {
    errors.fullName = 'errNameRequired';
  }

  const email = cleanText(input.email).toLowerCase();
  if (!isValidEmail(email)) {
    errors.email = 'errEmailRequired';
  }

  const specialty = cleanText(input.specialty);
  if (specialty.length < 2 || specialty.length > 120) {
    errors.specialty = 'errSpecialtyRequired';
  }

  const bio = cleanMultiline(input.bio);
  if (bio.length > 500) {
    errors.bio = 'errBioTooLong';
  }

  const skills = parseSkills(input.skills);
  if (skills.length > 15 || skills.some((s) => s.length > 40)) {
    errors.skills = 'errSkillsLimit';
  }

  const photoUrl = normalizePhotoUrl(input.photoUrl);
  if (photoUrl === null) {
    errors.photoUrl = 'errPhotoInvalid';
  }

  const portfolioUrl = normalizeSafeUrl(input.portfolioUrl);
  if (portfolioUrl === null) {
    errors.portfolioUrl = 'errUrlInvalid';
  }

  const githubUrl = normalizeSafeUrl(input.githubUrl);
  if (githubUrl === null) {
    errors.githubUrl = 'errUrlInvalid';
  }

  const linkedinUrl = normalizeSafeUrl(input.linkedinUrl);
  if (linkedinUrl === null) {
    errors.linkedinUrl = 'errUrlInvalid';
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    errors,
    data: valid
      ? {
          fullName,
          email,
          specialty,
          photoUrl: photoUrl || '',
          skills,
          bio,
          portfolioUrl: portfolioUrl || '',
          githubUrl: githubUrl || '',
          linkedinUrl: linkedinUrl || '',
          status: APPLICATION_STATUSES.PENDING,
        }
      : null,
  };
}

export function validateMemberInput(input = {}) {
  const errors = {};

  const fullName = cleanText(input.fullName);
  if (fullName.length < 2 || fullName.length > 100) {
    errors.fullName = 'errNameRequired';
  }

  const specialty = cleanText(input.specialty);
  if (specialty.length < 2 || specialty.length > 120) {
    errors.specialty = 'errSpecialtyRequired';
  }

  const memberType =
    input.memberType === MEMBER_TYPES.OFFICIAL_TEAM
      ? MEMBER_TYPES.OFFICIAL_TEAM
      : MEMBER_TYPES.INDEPENDENT_COLLABORATOR;

  const bio = cleanMultiline(input.bio);
  if (bio.length > 500) {
    errors.bio = 'errBioTooLong';
  }

  const skills = parseSkills(input.skills);
  if (skills.length > 15 || skills.some((s) => s.length > 40)) {
    errors.skills = 'errSkillsLimit';
  }

  const photoUrl = normalizePhotoUrl(input.photoUrl);
  if (photoUrl === null) {
    errors.photoUrl = 'errPhotoInvalid';
  }

  const ratingRes = parseOptionalRating(input.rating);
  if (!ratingRes.valid) {
    errors.rating = 'errRatingInvalid';
  }

  const availability = AVAILABILITY_STATES.includes(input.availability ?? '')
    ? (input.availability ?? '')
    : '';

  const portfolioUrl = normalizeSafeUrl(input.portfolioUrl);
  if (portfolioUrl === null) {
    errors.portfolioUrl = 'errUrlInvalid';
  }

  const githubUrl = normalizeSafeUrl(input.githubUrl);
  if (githubUrl === null) {
    errors.githubUrl = 'errUrlInvalid';
  }

  const linkedinUrl = normalizeSafeUrl(input.linkedinUrl);
  if (linkedinUrl === null) {
    errors.linkedinUrl = 'errUrlInvalid';
  }

  const privateEmailRaw = cleanText(input.privateEmail).toLowerCase();
  if (privateEmailRaw && !isValidEmail(privateEmailRaw)) {
    errors.privateEmail = 'errEmailRequired';
  }

  const displayOrderNum = Number(input.displayOrder ?? 0);
  const displayOrder = Number.isFinite(displayOrderNum)
    ? Math.max(-999, Math.min(9999, Math.trunc(displayOrderNum)))
    : 0;

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    errors,
    data: valid
      ? {
          publicMember: {
            fullName,
            specialty,
            memberType,
            photoUrl: photoUrl || '',
            bio,
            skills,
            rating: ratingRes.value,
            availability,
            portfolioUrl: portfolioUrl || '',
            githubUrl: githubUrl || '',
            linkedinUrl: linkedinUrl || '',
            isVisible: Boolean(input.isVisible),
            displayOrder,
          },
          privateEmail: privateEmailRaw || '',
        }
      : null,
  };
}

export function validateContactRequestInput(input = {}) {
  const errors = {};

  const memberId = cleanText(input.memberId);
  const memberName = cleanText(input.memberName);
  if (!memberId || !memberName) {
    errors.memberId = 'errGenericSubmit';
  }

  const senderName = cleanText(input.senderName);
  if (senderName.length < 2 || senderName.length > 100) {
    errors.senderName = 'errNameRequired';
  }

  const senderEmail = cleanText(input.senderEmail).toLowerCase();
  if (!isValidEmail(senderEmail)) {
    errors.senderEmail = 'errEmailRequired';
  }

  const message = cleanMultiline(input.message);
  if (message.length < 10 || message.length > 1500) {
    errors.message = 'errMessageRequired';
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    errors,
    data: valid
      ? {
          memberId,
          memberName,
          senderName,
          senderEmail,
          message,
          status: 'new',
        }
      : null,
  };
}

export function validateAvatarFile(file) {
  if (!file || !ALLOWED_IMAGE_MIME.has(file.type) || file.size > MAX_UPLOAD_BYTES) {
    return false;
  }
  return true;
}

/**
 * Browser-side avatar optimizer: center-crops to 240x240 and compresses to WebP/JPEG
 * so optional avatars work on Firebase Spark free tier without Storage Blaze billing.
 */
export async function optimizeAvatarFile(file) {
  if (!validateAvatarFile(file)) {
    throw new Error('errPhotoInvalid');
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('errPhotoInvalid'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('errPhotoInvalid'));
    image.src = dataUrl;
  });

  const size = 240;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('errPhotoInvalid');

  const minSide = Math.min(img.width, img.height);
  const sx = (img.width - minSide) / 2;
  const sy = (img.height - minSide) / 2;
  ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

  let output = canvas.toDataURL('image/webp', 0.8);
  if (!output.startsWith('data:image/webp')) {
    output = canvas.toDataURL('image/jpeg', 0.8);
  }
  if (output.length > MAX_DATA_URL_LENGTH) {
    output = canvas.toDataURL('image/jpeg', 0.65);
  }
  if (normalizePhotoUrl(output) === null) {
    throw new Error('errPhotoInvalid');
  }
  return output;
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
