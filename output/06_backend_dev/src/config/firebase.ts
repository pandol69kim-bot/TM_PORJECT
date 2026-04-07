import admin from 'firebase-admin';
import { config } from './index';

const initializeFirebase = (): admin.firestore.Firestore => {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: config.firebase.projectId,
        clientEmail: config.firebase.clientEmail,
        privateKey: config.firebase.privateKey,
      }),
    });
  }
  return admin.firestore();
};

export const db = initializeFirebase();
export const FieldValue = admin.firestore.FieldValue;
export const Timestamp = admin.firestore.Timestamp;
export const auth = admin.auth();
