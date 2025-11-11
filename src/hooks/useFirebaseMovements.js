// src/hooks/useFirebaseMovements.js
import { db } from "../services/firebase";
import {
  collection,
  addDoc,
  Timestamp,
  query,
  orderBy,
  limit,
  getDocs,
  doc,
  getDoc,
} from "firebase/firestore";

export const useFirebaseMovements = () => {
  const saveMovement = async (data) => {
    try {
      await addDoc(collection(db, "movimientos"), {
        ...data,
        timestamp: Timestamp.now(),
      });
      console.log("Movimiento guardado en Firestore:", data);
    } catch (error) {
      console.error("Error al guardar movimiento:", error);
    }
  };

  const getLastMovement = async () => {
    const q = query(
      collection(db, "movimientos"),
      orderBy("timestamp", "desc"),
      limit(1)
    );
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      return { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
    }
    return null;
  };

  const getAllMovements = async () => {
    const q = query(
      collection(db, "movimientos"),
      orderBy("timestamp", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  };

  const getMovementById = async (id) => {
    const docRef = doc(db, "movimientos", id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  };

  return { saveMovement, getLastMovement, getAllMovements, getMovementById };
};
