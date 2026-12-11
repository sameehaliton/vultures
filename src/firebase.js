// Firebase setup.
//
// Paste the firebaseConfig object from the Firebase console here
// (Project settings > General > Your apps > Web app > SDK setup and configuration > Config).
// This config is not a secret: the Firestore security rules in firestore.rules protect the data.
//
// While the values below are still placeholders, the app runs in "demo mode":
// everything works, but data is saved only in this browser (see src/api/demoBackend.js).

export const firebaseConfig = {
  apiKey: 'AIzaSyDfwQlXxnO0ewNxZ1-yIm5LMfI9u3iZDUI',
  authDomain: 'vultures-coms4170.firebaseapp.com',
  projectId: 'vultures-coms4170',
  storageBucket: 'vultures-coms4170.firebasestorage.app',
  messagingSenderId: '867457733545',
  appId: '1:867457733545:web:fdf7fdbe29073a5ef82ab8',
}

export const isFirebaseConfigured =
  Boolean(firebaseConfig.apiKey) && !firebaseConfig.apiKey.startsWith('PASTE')
