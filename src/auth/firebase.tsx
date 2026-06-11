// src/firebase.js
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken } from 'firebase/messaging';

const apiKeyFirebase = import.meta.env.VITE_FIREBASE_API_KEY || '';
const vapidKeyTokenFirebase = import.meta.env.VITE_FIREBASE_TOKEN_VAPID_KEY || '';

// Replace with your Firebase config object
const firebaseConfig = {
  apiKey: apiKeyFirebase,
  authDomain: "assent-assist.firebaseapp.com",
  projectId: "assent-assist",
  storageBucket: "assent-assist.firebasestorage.app",
  messagingSenderId: "390405982485",
  appId: "1:390405982485:web:fd4ecdb0d2660e58e0811c",
  measurementId: "G-FEB2VD5KCC"
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

// Request permission and get token
export const requestNotificationPermission = async () => {
  try {
    const permission = await Notification.requestPermission();
    console.log('permission = ', permission);

    if (permission === 'granted') {
      const token = await getToken(messaging, {
        vapidKey: vapidKeyTokenFirebase,
        // You get this from Firebase Console, under Cloud Messaging → Web push certificates
      });
      // console.log('FCM Token:', token);
      return token;
    } else {
      console.log('Notification permission not granted');
      return null;
    }
  } catch (err) {
    console.error('Error getting permission or token', err);
    return null;
  }
};

// Listen for messages when the app is in the foreground
// onMessage(messaging, (payload) => {
//   console.log('Message received in the foreground:', payload);
// You can customize how you show the notification while the app is open
// Check if notifications are permitted
// const url = payload.data?.url || 'https://voicegate-assist.namitech.net/seat-management';

// if (Notification.permission === 'granted') {
//   // Extract relevant info from the payload
//   const { title, body, icon } = payload.notification || {};

//   // Show a system notification
//   const notification = new Notification(title || 'Foreground Notification', {
//     body: body || 'You have a new message',
//     icon: icon || '/firebase-logo.png', // or any icon you'd like
//     data: { url },
//   });
//   notification.onclick = (e) => {
//     e.preventDefault();
//     window.open(url, '_blank');
//     notification.close();
//   };
// } else {
//   console.log('Notification received but not permitted');
// }
// });

export default app;
