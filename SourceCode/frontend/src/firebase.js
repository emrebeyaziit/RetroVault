
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAV9Dv8FrjrVExBwIziXqqM6Ezb0yOImls",
  authDomain: "retrovault-6711b.firebaseapp.com",
  projectId: "retrovault-6711b",
  storageBucket: "retrovault-6711b.firebasestorage.app",
  messagingSenderId: "231834884688",
  appId: "1:231834884688:web:c4b69dce99234170d2cf55",
  measurementId: "G-S5XD43J3B8"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
