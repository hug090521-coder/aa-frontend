import React, { useCallback, useRef } from 'react';
import { toast, Notification } from '@/components/ui';
import { useTranslation } from 'react-i18next';

interface PresenceNotificationOptions {
  enableSound?: boolean;
  enableToast?: boolean;
  soundVolume?: number;
}

export const usePresenceNotification = (options: PresenceNotificationOptions = {}) => {
  const { enableSound = true, enableToast = true, soundVolume = 0.5 } = options;
  const { t } = useTranslation();
  
  const onlineAudioRef = useRef<HTMLAudioElement | null>(null);
  const offlineAudioRef = useRef<HTMLAudioElement | null>(null);

  // Create simple audio beep using Web Audio API
  const createBeep = useCallback((frequency: number, duration: number) => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(soundVolume * 0.1, audioContext.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
      console.warn('Failed to create audio beep:', error);
    }
  }, [soundVolume]);

  // Initialize audio objects (fallback to existing files if they exist)
  const initializeAudio = useCallback(() => {
    if (enableSound) {
      // Try to load actual audio files first, fallback to generated beeps
      try {
        if (!onlineAudioRef.current) {
          onlineAudioRef.current = new Audio('/audio/online-notification.mp3');
          onlineAudioRef.current.volume = soundVolume;
          onlineAudioRef.current.preload = 'auto';
          
          // Test if file exists by trying to load it
          onlineAudioRef.current.addEventListener('error', () => {
            onlineAudioRef.current = null; // Will use beep fallback
          });
        }
        
        if (!offlineAudioRef.current) {
          offlineAudioRef.current = new Audio('/audio/offline-notification.mp3');
          offlineAudioRef.current.volume = soundVolume;
          offlineAudioRef.current.preload = 'auto';
          
          // Test if file exists by trying to load it
          offlineAudioRef.current.addEventListener('error', () => {
            offlineAudioRef.current = null; // Will use beep fallback
          });
        }
      } catch (error) {
        console.warn('Failed to initialize audio files, will use beep fallback:', error);
      }
    }
  }, [enableSound, soundVolume]);

  // Play sound based on status
  const playPresenceSound = useCallback((status: 'online' | 'offline') => {
    if (!enableSound) return;

    initializeAudio();

    try {
      if (status === 'online') {
        if (onlineAudioRef.current) {
          onlineAudioRef.current.currentTime = 0;
          onlineAudioRef.current.play().catch(() => {
            // Fallback to beep
            createBeep(800, 0.2); // Higher frequency for online
          });
        } else {
          // Use beep fallback
          createBeep(800, 0.2);
        }
      } else if (status === 'offline') {
        if (offlineAudioRef.current) {
          offlineAudioRef.current.currentTime = 0;
          offlineAudioRef.current.play().catch(() => {
            // Fallback to beep
            createBeep(400, 0.3); // Lower frequency for offline
          });
        } else {
          // Use beep fallback
          createBeep(400, 0.3);
        }
      }
    } catch (error) {
      console.warn('Error playing presence notification sound:', error);
    }
  }, [enableSound, initializeAudio, createBeep]);

  // Show toast notification
  const showPresenceToast = useCallback((friendName: string, status: 'online' | 'offline') => {
    if (!enableToast) return;

    const getStatusText = (status: string) => {
      switch (status) {
        case 'online':
          return t('chat.status.online') || 'Online';
        case 'offline':
        default:
          return t('chat.status.offline') || 'Offline';
      }
    };

    const getStatusColor = (status: string) => {
      switch (status) {
        case 'online':
          return 'success';
        case 'offline':
        default:
          return 'info';
      }
    };

    const statusText = getStatusText(status);
    const statusColor = getStatusColor(status) as 'success' | 'warning' | 'info';

    const title = t('chat.presence.statusChanged') || 'Status Changed';
    const message = t('chat.presence.userIsNow', { name: friendName, status: statusText }) || 
                   `${friendName} is now ${statusText.toLowerCase()}`;

    toast.push(
      React.createElement(Notification, {
        title: title,
        type: statusColor,
        children: message,
        className: 'presence-notification'
      })
    );
  }, [enableToast, t]);

  // Main function to handle presence change
  const notifyPresenceChange = useCallback((
    friendName: string, 
    newStatus: 'online' | 'offline',
    previousStatus?: 'online' | 'offline'
  ) => {
    // Only notify if status actually changed and it's not the initial status
    if (previousStatus && previousStatus !== newStatus) {
      playPresenceSound(newStatus);
      showPresenceToast(friendName, newStatus);
    }
  }, [playPresenceSound, showPresenceToast]);

  // Cleanup function
  const cleanup = useCallback(() => {
    if (onlineAudioRef.current) {
      onlineAudioRef.current.pause();
      onlineAudioRef.current = null;
    }
    if (offlineAudioRef.current) {
      offlineAudioRef.current.pause();
      offlineAudioRef.current = null;
    }
  }, []);

  return {
    notifyPresenceChange,
    playPresenceSound,
    showPresenceToast,
    cleanup,
  };
};
