import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// TODO: Remplacez la configuration ci-dessous par celle de votre projet Firebase.
// Vous pouvez trouver ces informations dans la console Firebase de votre projet:
// https://console.firebase.google.com/
const firebaseConfig = {
  apiKey: "VOTRE_API_KEY",
  authDomain: "VOTRE_AUTH_DOMAIN",
  projectId: "VOTRE_PROJECT_ID",
  storageBucket: "VOTRE_STORAGE_BUCKET",
  messagingSenderId: "VOTRE_MESSAGING_SENDER_ID",
  appId: "VOTRE_APP_ID"
};

// Initialise Firebase
const app = initializeApp(firebaseConfig);

// Initialise Cloud Firestore et exporte l'instance
export const db = getFirestore(app);
