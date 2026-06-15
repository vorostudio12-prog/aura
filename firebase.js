const firebaseConfig = {
  apiKey: "AIzaSyDH3jfmySIxIrx4eondifUPt2U466uCz8o",
  authDomain: "aura-d6485.firebaseapp.com",
   projectId: "aura-d6485",
  storageBucket: "aura-d6485.firebasestorage.app",
  messagingSenderId: "862061143481",
  appId: "1:862061143481:web:e5064959aa46ebbd220268",
 
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();