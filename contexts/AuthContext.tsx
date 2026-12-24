'use client';

import {
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

import { auth } from '@/lib/firebase';
import { initializeUserSession, UserProfile } from '@/lib/firebase-users';

interface AuthContextValue {
  user: User | null;
  userProfile: UserProfile | null;
  isLoading: boolean;
  isSigningIn: boolean;
  authError: string | null;
  isTeamMode: boolean;
  setIsTeamMode: (isTeam: boolean) => void;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const TEAM_MODE_STORAGE_KEY = 'eventflow-team-mode';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isTeamMode, setIsTeamModeState] = useState(true);

  // Deduplicate profile fetches per UID across re-renders / React StrictMode
  const fetchedUidRef = useRef<string | null>(null);
  const profileCacheRef = useRef<Record<string, UserProfile>>({});

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(TEAM_MODE_STORAGE_KEY);
      if (saved === 'individual') {
        setIsTeamModeState(false);
      }
    }
  }, []);

  const setIsTeamMode = useCallback((isTeam: boolean) => {
    setIsTeamModeState(isTeam);
    if (typeof window !== 'undefined') {
      localStorage.setItem(TEAM_MODE_STORAGE_KEY, isTeam ? 'team' : 'individual');
    }
  }, []);

  const loadProfileForUser = useCallback(async (firebaseUser: User, force = false) => {
    const uid = firebaseUser.uid;
    if (!force && profileCacheRef.current[uid]) {
      setUserProfile(profileCacheRef.current[uid]);
      return;
    }
    if (!force && fetchedUidRef.current === uid) {
      return;
    }
    fetchedUidRef.current = uid;

    try {
      const profile = await initializeUserSession(firebaseUser);
      profileCacheRef.current[uid] = profile;
      setUserProfile(profile);
      setAuthError(null);
    } catch (error) {
      fetchedUidRef.current = null;
      console.error('Error initializing user session:', error);
      setAuthError('Failed to load user profile');
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        await loadProfileForUser(firebaseUser);
      } else {
        fetchedUidRef.current = null;
        setUserProfile(null);
      }

      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [loadProfileForUser]);

  const signIn = useCallback(async () => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      if (error?.code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in was cancelled.');
      } else if (error?.code === 'auth/popup-blocked') {
        setAuthError('Pop-up was blocked by your browser. Please allow pop-ups and try again.');
      } else {
        console.error('Sign-in error:', error);
        setAuthError('Failed to sign in with Google.');
      }
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await firebaseSignOut(auth);
      fetchedUidRef.current = null;
      setUserProfile(null);
      setAuthError(null);
    } catch (error) {
      console.error('Sign-out error:', error);
      setAuthError('Failed to sign out.');
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) {
      await loadProfileForUser(user, true);
    }
  }, [user, loadProfileForUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        isLoading,
        isSigningIn,
        authError,
        isTeamMode,
        setIsTeamMode,
        signIn,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
