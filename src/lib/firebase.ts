import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc, collection, query, where, getDocs } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Error signing in with Google:", error);
    throw error;
  }
};

// ID Mapping Cache Helper
export const getConsumetIdFromCache = async (anilistId: string) => {
  const docRef = doc(db, "id_mappings", anilistId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data().consumetId;
  }
  return null;
};

export const saveConsumetIdToCache = async (anilistId: string, consumetId: string) => {
  const docRef = doc(db, "id_mappings", anilistId);
  await setDoc(docRef, { consumetId, updatedAt: new Date().toISOString() });
};
