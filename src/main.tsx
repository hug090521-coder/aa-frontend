import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { SessionProvider } from './providers/SessionProvider';
// import * as Sentry from "@sentry/react";

// Sentry.init({
//   dsn: "https://76108703fc3f83873f2b174a2c977e6a@o4508924810297344.ingest.us.sentry.io/4509082641301504",
//   integrations: [Sentry.browserTracingIntegration()],
//   tracesSampleRate: 1.0,
//   // Set `tracePropagationTargets` to control for which URLs distributed tracing should be enabled
//   tracePropagationTargets: ["agent-assist.namitech.org", /^(https?|wss?):\/\/agent-assist.namitech.org/ ],
// });

if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('/firebase-messaging-sw.js')
    .then(registration => {
      console.log('Service Worker registered:', registration);
    })
    .catch(err => console.log('SW registration error:', err));
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <SessionProvider>
    <App />
  </SessionProvider>
)
