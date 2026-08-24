const firebaseConfig = {
  apiKey: "AIzaSyA9yIzwKc4lOTS11Yh_zswbkJ392dueF8Q",
  authDomain: "damaroo-room.firebaseapp.com",
  projectId: "damaroo-room",
  storageBucket: "damaroo-room.firebasestorage.app",
  messagingSenderId: "561878449318",
  appId: "1:561878449318:web:7647c10b7b92410a1f8867"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
