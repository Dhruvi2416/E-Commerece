// For saving and fetching data in Cloud Firestore

import {
  doc,
  setDoc,
  query,
  collection,
  getDocs,
  orderBy,
  where,
  runTransaction,
} from "firebase/firestore";
import { firestore } from "../firebase.config";

export const saveItem = async (data) => {
  const docId = data.id ? String(data.id) : `${Date.now()}`;
  await setDoc(doc(firestore, "shoppingitems", docId), data, {
    merge: true,
  });
};

export const shoppedItem = async (data) => {
  const docId = data.id ? String(data.id) : `${Date.now()}`;
  await setDoc(doc(firestore, "boughtProducts", docId), data, {
    merge: true,
  });
};

// Get items of shopping items that owner added (include Firestore docId for stock updates)
export const getAllItems = async () => {
  const items = await getDocs(
    query(collection(firestore, "shoppingitems"), orderBy("id", "desc"))
  );

  return items.docs.map((docSnap) => ({
    ...docSnap.data(),
    docId: docSnap.id,
  }));
};

// Decrement available product stock in Firestore after a successful order
export const decrementProductStock = async (cartList) => {
  for (const boughtItem of cartList || []) {
    const boughtQty = Number(boughtItem.qty) || 1;
    let targetRef = boughtItem.docId
      ? doc(firestore, "shoppingitems", boughtItem.docId)
      : null;

    if (!targetRef && boughtItem.id) {
      const snap = await getDocs(
        query(
          collection(firestore, "shoppingitems"),
          where("id", "==", String(boughtItem.id))
        )
      );
      if (!snap.empty) {
        targetRef = snap.docs[0].ref;
      }
    }

    if (!targetRef) continue;

    await runTransaction(firestore, async (transaction) => {
      const productSnap = await transaction.get(targetRef);
      if (!productSnap.exists()) return;
      const currentQty = Number(productSnap.data().qty) || 0;
      const updatedQty = Math.max(0, currentQty - boughtQty);
      transaction.update(targetRef, { qty: updatedQty });
    });
  }
};

// Get products bought by users
export const myOrders = async () => {
  const items = await getDocs(
    query(collection(firestore, "boughtProducts"), orderBy("id", "desc"))
  );

  return items.docs.map((docSnap) => docSnap.data());
};
