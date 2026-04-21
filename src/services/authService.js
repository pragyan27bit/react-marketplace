import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from './firebase';

/**
 * Create a user document in Firestore if it doesn't already exist.
 */
export const createUserDocument = async (user, additionalData = {}) => {
  if (!user) return;

  const userRef = doc(db, 'users', user.uid);
  const snapshot = await getDoc(userRef);

  if (!snapshot.exists()) {
    const { displayName, email, photoURL } = user;
    const createdAt = new Date();

    await setDoc(userRef, {
      name: displayName || additionalData.name || 'User',
      email,
      photoURL: photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName || additionalData.name || 'User')}&background=6366f1&color=fff&size=128`,
      createdAt,
      ...additionalData,
    });
  }

  return userRef;
};

/**
 * Sign up with email and password.
 */
export const signUpWithEmail = async (email, password, name) => {
  const result = await createUserWithEmailAndPassword(auth, email, password);

  await updateProfile(result.user, {
    displayName: name,
    photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff&size=128`,
  });

  await createUserDocument(result.user, { name });
  return result.user;
};

/**
 * Sign in with email and password.
 */
export const signInWithEmail = async (email, password) => {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
};

/**
 * Sign in with Google.
 */
export const signInWithGoogle = async () => {
  const result = await signInWithPopup(auth, googleProvider);
  await createUserDocument(result.user);
  return result.user;
};

/**
 * Sign out.
 */
export const logOut = async () => {
  await signOut(auth);
};

/**
 * Get user profile from Firestore.
 */
export const getUserProfile = async (uid) => {
  const userRef = doc(db, 'users', uid);
  const snapshot = await getDoc(userRef);
  if (snapshot.exists()) {
    return { id: snapshot.id, ...snapshot.data() };
  }
  return null;
};

/**
 * Update user profile in Firestore and Auth.
 */
export const updateUserProfile = async (uid, data) => {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, data);

  if (data.name || data.photoURL) {
    const updateData = {};
    if (data.name) updateData.displayName = data.name;
    if (data.photoURL) updateData.photoURL = data.photoURL;
    await updateProfile(auth.currentUser, updateData);
  }
};
