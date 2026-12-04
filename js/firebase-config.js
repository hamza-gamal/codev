/**
 * CODEV Firebase Configuration
 *
 * Fill in these values from your Firebase Console:
 * Project Settings -> General -> Your apps -> Web app -> SDK setup and configuration
 *
 * Note: Firebase Web API keys are public client identifiers (not secret admin keys).
 * Real security is enforced by Firebase Authentication + Firestore Security Rules
 * in firestore.rules and the admins/{uid} collection.
 *
 * See FIREBASE_SETUP.md for complete step-by-step instructions.
 */
export const FIREBASE_CONFIG = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
};

const REQUIRED_KEYS = ['apiKey', 'authDomain', 'projectId', 'appId'];

export function isFirebaseConfigured(config = FIREBASE_CONFIG) {
  if (!config || typeof config !== 'object') return false;
  return REQUIRED_KEYS.every((key) => {
    const val = typeof config[key] === 'string' ? config[key].trim() : '';
    return val.length > 0 && !val.startsWith('YOUR_') && !val.includes('REPLACE_ME');
  });
}
