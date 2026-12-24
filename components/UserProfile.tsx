'use client';

import { User as FirebaseUser } from 'firebase/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { User, LogOut, Settings, Users, UserCheck, RefreshCw, Wrench } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';

import { useAuth } from '@/contexts/AuthContext';
import { UserProfile as UserProfileType } from '@/lib/firebase-users';

import UserPreferences from './UserPreferences';

interface UserProfileProps {
  onUserChange?: (user: FirebaseUser | null) => void;
  onTeamModeChange?: (isTeamMode: boolean) => void;
  onUserProfileChange?: (profile: UserProfileType | null) => void;
}

export default function UserProfile({
  onUserChange,
  onTeamModeChange,
  onUserProfileChange,
}: UserProfileProps) {
  const {
    user,
    userProfile,
    isLoading,
    isSigningIn,
    authError,
    isTeamMode,
    setIsTeamMode,
    signIn,
    signOut,
  } = useAuth();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showUserPreferences, setShowUserPreferences] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Keep optional parent callbacks in sync without re-subscribing to Firebase Auth
  const onUserChangeRef = useRef(onUserChange);
  const onUserProfileChangeRef = useRef(onUserProfileChange);
  onUserChangeRef.current = onUserChange;
  onUserProfileChangeRef.current = onUserProfileChange;

  useEffect(() => {
    onUserChangeRef.current?.(user);
  }, [user]);

  useEffect(() => {
    onUserProfileChangeRef.current?.(userProfile);
  }, [userProfile]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleSignOut = async () => {
    await signOut();
    setIsDropdownOpen(false);
  };

  const toggleTeamMode = () => {
    const newMode = !isTeamMode;
    setIsTeamMode(newMode);
    onTeamModeChange?.(newMode);
    setIsDropdownOpen(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center space-x-2">
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600"></div>
        <span className="text-sm text-gray-500">Loading...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative">
        <button
          onClick={signIn}
          disabled={isSigningIn}
          className="flex items-center space-x-2 px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isSigningIn ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <User className="h-4 w-4" />
          )}
          <span className="text-sm font-medium">
            {isSigningIn ? 'Signing in...' : 'Sign In'}
          </span>
        </button>

        {authError && (
          <div className="absolute top-full right-0 mt-2 w-56 bg-red-50 border border-red-200 rounded-lg p-2 shadow-lg z-50">
            <p className="text-xs text-red-700">{authError}</p>
          </div>
        )}
      </div>
    );
  }

  const displayName = userProfile?.displayName || user.displayName || user.email || 'User';
  const userRole = userProfile?.role || 'member';
  const isTeamMember = userProfile?.teamId ? 'Team Member' : 'Individual';

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="flex items-center space-x-2 p-2 text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-colors"
        title="User profile"
      >
        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'User'}
              className="w-8 h-8 rounded-full"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextElementSibling?.classList.remove('hidden');
              }}
            />
          ) : null}
          <User className={`h-4 w-4 text-primary-600 ${user.photoURL ? 'hidden' : ''}`} />
        </div>
        <span className="text-sm font-medium text-gray-700 hidden sm:block">
          {user.displayName || user.email}
        </span>
      </button>

      <AnimatePresence>
        {isDropdownOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full right-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50"
          >
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'User'}
                      className="w-10 h-10 rounded-full"
                    />
                  ) : (
                    <User className="h-5 w-5 text-primary-600" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{displayName}</p>
                  <p className="text-sm text-gray-500">{user.email}</p>
                  <p className="text-xs text-gray-400 capitalize">
                    {userRole} • {isTeamMember}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-2">
              <button
                onClick={toggleTeamMode}
                className="w-full flex items-center space-x-3 px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                {isTeamMode ? (
                  <>
                    <UserCheck className="h-4 w-4 text-blue-600" />
                    <span>Switch to Individual Mode</span>
                  </>
                ) : (
                  <>
                    <Users className="h-4 w-4 text-green-600" />
                    <span>Switch to Team Mode</span>
                  </>
                )}
              </button>

              <div className="mt-2 px-3 py-2 bg-gray-50 rounded-md">
                <p className="text-xs text-gray-600">
                  Current Mode:{' '}
                  <span className="font-medium">{isTeamMode ? 'Team' : 'Individual'}</span>
                </p>
              </div>
            </div>

            <div className="border-t border-gray-100 p-2">
              <Link
                href="/config"
                onClick={() => setIsDropdownOpen(false)}
                className="w-full flex items-center space-x-3 px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                <Wrench className="h-4 w-4" />
                <span>Team Configuration</span>
              </Link>

              <button
                onClick={() => {
                  setShowUserPreferences(true);
                  setIsDropdownOpen(false);
                }}
                className="w-full flex items-center space-x-3 px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                <Settings className="h-4 w-4" />
                <span>User Preferences</span>
              </button>

              <button
                onClick={handleSignOut}
                className="w-full flex items-center space-x-3 px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <UserPreferences
        isOpen={showUserPreferences}
        onClose={() => setShowUserPreferences(false)}
      />
    </div>
  );
}