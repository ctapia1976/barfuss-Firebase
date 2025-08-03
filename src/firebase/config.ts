// firebaseConfig.ts

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';

// Configuración del proyecto Barfuss en Firebase
const firebaseConfig = {
  apiKey: "AIzaSyArZxJioJw-NMNnDylX7PCDiokQ2wlH-3c",
  authDomain: "barfuss-web.firebaseapp.com",
  projectId: "barfuss-web",
  storageBucket: "barfuss-web.firebasestorage.app",
  messagingSenderId: "875260217551",
  appId: "1:875260217551:web:f51f159b43278c6ac84fba",
  measurementId: "G-XCL9B6S70P"
};

// Inicializa Firebase App principal con manejo de errores
let app;
try {
  app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
} catch (error) {
  console.error('Error inicializando Firebase:', error);
  // Crear una instancia mock para evitar crashes
  app = null;
}

// 🔧 Inicializa Firestore con manejo de errores
let db;
try {
  if (app) {
    db = getFirestore(app);
  } else {
    db = null;
  }
} catch (error) {
  try {
    if (app) {
      db = initializeFirestore(app, {
        experimentalAutoDetectLongPolling: true,
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      });
    } else {
      db = null;
    }
  } catch (secondaryError) {
    console.error('Error inicializando Firestore:', secondaryError);
    db = null;
  }
}

// Autenticación principal con manejo de errores
let auth;
try {
  auth = app ? getAuth(app) : null;
} catch (error) {
  console.error('Error inicializando Auth:', error);
  auth = null;
}

// ✅ Instancia secundaria con manejo de errores
let secondaryAuth;
try {
  const secondaryApp = getApps().find((a) => a.name === 'Secondary') 
    || (app ? initializeApp(firebaseConfig, 'Secondary') : null);
  secondaryAuth = secondaryApp ? getAuth(secondaryApp) : null;
} catch (error) {
  console.error('Error inicializando Secondary Auth:', error);
  secondaryAuth = null;
}

// Proveedor de Google con manejo de errores
let googleProvider;
try {
  googleProvider = new GoogleAuthProvider();
} catch (error) {
  console.error('Error inicializando Google Provider:', error);
  googleProvider = null;
}

export { app, auth, secondaryAuth, db, googleProvider };
