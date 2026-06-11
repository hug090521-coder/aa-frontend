import React, { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useSessionUser, useToken } from '../store/authStore';
import { ADMIN, AGENT, OPERATOR, USER } from '@/constants/roles.constant';
import { useCreateUserService } from '@/entities/User/service/createUserService';
import { requestNotificationPermission } from './firebase';
import useFcmTokenStore from '@/store/fcmTokenStore';
import { loginLogEvent } from '@/entities/UserLogging/service/userLoggingService';

const VITE_BASE_URL = import.meta.env.VITE_BASE_URL

const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setSessionSignedIn = useSessionUser((state) => state.setSessionSignedIn);
  const setUser = useSessionUser((state) => state.setUser);
  const { setToken } = useToken()
  const { fcmToken, setFcmToken } = useFcmTokenStore();
  
  const {
    mutateAsync: mutateAsyncCreateUser,
  } = useCreateUserService();

  useEffect(() => {
    const token = searchParams.get('token');
    const email = searchParams.get('email');
    const picture = searchParams.get('picture');
    const firstName = searchParams.get('firstName');
    const lastName = searchParams.get('lastName');

    if (token && email) {
      setToken(token);
      setSessionSignedIn(true);
      setUser({
        email,
        avatar: picture,
        userName: email,
        authority: [AGENT, ADMIN, OPERATOR, USER],
        userId: email,
        firstName,
        lastName,
      });
      mutateAsyncCreateUser({
        email,
        roleIds: [],
        firstName,
        lastName,
        avatarUrl: picture,
        username: email
      })
      loginLogEvent(email, "Google");
      // Optionally, clear the URL parameters
      navigate('/dashboard', { replace: true });
    } else {
      // Handle error or missing token
      navigate('/login', { replace: true });
    }

    (async () => {
      if (!fcmToken) {
        const token = await requestNotificationPermission();
        if (token) {
          setFcmToken(token);
        }
      } 

       // Send token to your NestJS backend for saving
      fetch(`${VITE_BASE_URL}/api/notifications/register-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: fcmToken, email: email }),
      });
    })();
  }, [searchParams, navigate, setUser, setSessionSignedIn, setToken, mutateAsyncCreateUser, fcmToken, setFcmToken]);

  return <div>Authenticating...</div>;
};

export default AuthCallback;
