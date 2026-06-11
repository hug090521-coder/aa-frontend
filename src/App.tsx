import { BrowserRouter } from 'react-router-dom'
import Theme from '@/components/template/Theme'
import Layout from '@/components/layouts'
import { AuthProvider } from '@/auth'
import Views from '@/views'
import { useNavigate } from 'react-router-dom'
import { ChatUIProvider } from './contexts/ChatUIContext'
import appConfig from './configs/app.config'
import { HelmetProvider } from './providers/HelmetProvider'
import { ReactQueryProvider } from './providers/ReactQueryProvider'
import { NuqsAdapter } from "nuqs/adapters/react"
import { useEffect } from 'react'
import { SocketProvider } from './providers/SocketProvider'
import { registerTokenFcm } from './auth/registerTokenFcm'
import { useSessionUser, useToken } from './store/authStore'
import { AlertProvider } from './providers/AlertProvider'

if (appConfig.enableMock) {
  import('./mock')
}

function SwNavigateListener() {
  const navigate = useNavigate();
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const handler = (event: MessageEvent) => {
      const msg = event.data as { type?: string; url?: string };
      if (msg?.type === 'SW_NAVIGATE' && msg.url) {
        try {
          const url = new URL(msg.url, window.location.origin);
          navigate(url.pathname + url.search + url.hash, { replace: true });
        } catch {
          window.location.href = msg.url;
        }
      }
    };
    navigator.serviceWorker.addEventListener('message', handler);
    return () => navigator.serviceWorker.removeEventListener('message', handler);
  }, [navigate]);
  return null;
}

function App() {
  const signedIn = useSessionUser((state) => state.session.signedIn);
  const { token } = useToken()

  useEffect(() => {
    if (token && signedIn) {
      registerTokenFcm();
    }
  }, [token, signedIn]);

  return (
    <HelmetProvider>
      <ReactQueryProvider>
        <Theme>
          <NuqsAdapter>
            <BrowserRouter>
              <AuthProvider>
                <SocketProvider>
                  <ChatUIProvider>
                    <AlertProvider>
                      <SwNavigateListener />
                      <Layout>
                        <Views />
                      </Layout>
                    </AlertProvider>
                  </ChatUIProvider>
                </SocketProvider>
              </AuthProvider>
            </BrowserRouter>
          </NuqsAdapter>
        </Theme>
      </ReactQueryProvider>
    </HelmetProvider>
  )
}

export default App
