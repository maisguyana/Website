<script type="module">
// Firebase v10 modular
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth, setPersistence, browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// --- Your config ---
const firebaseConfig = {
  apiKey: "AIzaSyA41d1Gg3t5CSQ1zUp600Wu3Us0_y38dDY",
  authDomain: "maisguyana-e4eed.firebaseapp.com",
  databaseURL: "https://maisguyana-e4eed.firebaseio.com",
  projectId: "maisguyana-e4eed",
  storageBucket: "maisguyana-e4eed.firebasestorage.app",
  messagingSenderId: "205024373259",
  appId: "1:205024373259:web:4a68c0971488f90773750e"
};

const app  = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db   = getFirestore(app);

// Export a promise we can await to ensure persistence is set before use
const ready = (async () => {
  await setPersistence(auth, browserLocalPersistence);
  return true;
})();

// Export initialized singletons
export { app, auth, db, ready };
</script>