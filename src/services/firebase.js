// src/services/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Configuración de Firebase - Reemplaza con tus datos
const firebaseConfig = {
  apiKey: "AIzaSyC68UDSewBfFYjTTCXawwuQpwDsGGDymyA",
  authDomain: "proyecto-robotica-e710d.firebaseapp.com",
  databaseURL: "https://proyecto-robotica-e710d-default-rtdb.firebaseio.com",
  projectId: "proyecto-robotica-e710d",
  storageBucket: "proyecto-robotica-e710d.firebasestorage.app",
  messagingSenderId: "184778380178",
  appId: "1:184778380178:web:b247f8ebc32f0ffdaa674b",
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar servicios
export const db = getFirestore(app);
export const auth = getAuth(app);

// Exportar la app por si se necesita
export default app;

// Función para verificar la conexión
export const checkFirebaseConnection = async () => {
  try {
    // Intentar acceder a Firestore
    await db._delegate._databaseId;
    console.log("✅ Firebase conectado correctamente");
    return true;
  } catch (error) {
    console.error("❌ Error conectando a Firebase:", error);
    return false;
  }
};
