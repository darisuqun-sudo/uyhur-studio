'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  UserProfile,
  getCurrentUserSession,
  loginVisitorUser,
  registerVisitorUser,
  saveCurrentUserSession,
  supabase,
  isReservedAdminIdentifier,
} from '../lib/supabase';

interface AuthContextType {
  user: UserProfile | null;
  isAdmin: boolean;
  isCheckingAdmin: boolean;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  authModalTab: 'login' | 'register';
  openAuthModal: (tab?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  setAuthModalTab: (tab: 'login' | 'register') => void;
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  register: (params: {
    email: string;
    password?: string;
    fullName: string;
    username: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  verifyAdminPin: (pin: string) => Promise<{ success: boolean; error?: string }>;
  lockAdminSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isCheckingAdmin, setIsCheckingAdmin] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');

  const checkServerAdminSession = useCallback(async () => {
    try {
      // Remove any legacy insecure client-side sessionStorage key
      sessionStorage.removeItem('aqil_admin_unlocked_session');
    } catch {}

    try {
      const res = await fetch('/api/admin/verify', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        setIsAdmin(Boolean(data?.authenticated));
      } else {
        setIsAdmin(false);
      }
    } catch {
      setIsAdmin(false);
    } finally {
      setIsCheckingAdmin(false);
    }
  }, []);

  useEffect(() => {
    // 1. Check server-verified HttpOnly admin session cookie
    checkServerAdminSession();

    // 2. Load sanitized visitor session from client storage
    const localSession = getCurrentUserSession();
    if (localSession) {
      setUser(localSession);
    }

    // 3. Listen to Supabase visitor auth state changes
    try {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
        if (session?.user?.email && !isReservedAdminIdentifier(session.user.email)) {
          const profile: UserProfile = {
            id: session.user.id,
            email: session.user.email,
            username:
              session.user.user_metadata?.username ||
              session.user.email.split('@')[0] ||
              'user',
            fullName: session.user.user_metadata?.full_name || 'ئەزا',
            role: 'user', // Strictly visitor role
            createdAt: session.user.created_at || new Date().toISOString(),
          };
          setUser(profile);
          saveCurrentUserSession(profile);
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    } catch {} finally {
      setIsLoading(false);
    }
  }, [checkServerAdminSession]);

  const openAuthModal = (tab: 'login' | 'register' = 'login') => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const login = async (email: string, password?: string) => {
    setIsLoading(true);
    const { user: loggedInUser, error } = await loginVisitorUser({ email, password });
    setIsLoading(false);
    if (error || !loggedInUser) {
      return { success: false, error: error || 'كىرىش مەغلۇپ بولدى' };
    }
    setUser(loggedInUser);
    closeAuthModal();
    return { success: true };
  };

  const register = async (params: {
    email: string;
    password?: string;
    fullName: string;
    username: string;
  }) => {
    setIsLoading(true);
    const { user: registeredUser, error } = await registerVisitorUser(params);
    setIsLoading(false);
    if (error || !registeredUser) {
      return { success: false, error: error || 'تىزىملىتىش مەغلۇپ بولدى' };
    }
    setUser(registeredUser);
    closeAuthModal();
    return { success: true };
  };

  const verifyAdminPin = async (pin: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();
      if (res.ok && data?.valid && data?.authenticated) {
        setIsAdmin(true);
        return { success: true };
      }
      setIsAdmin(false);
      return {
        success: false,
        error:
          data?.error ||
          'باشقۇرغۇچى مەخپىي شىفىرى خاتا! باشقۇرغۇچىدىن باشقا زىيارەتچىلەرنىڭ كىرىشى چەكلىنىدۇ.',
      };
    } catch {
      return { success: false, error: 'تەكشۈرۈشتە مۇلازىمېتىر خاتالىقى كۆرۈلدى.' };
    }
  };

  const lockAdminSession = async () => {
    try {
      await fetch('/api/admin/verify', {
        method: 'DELETE',
        credentials: 'same-origin',
      });
    } catch {}
    try {
      sessionStorage.removeItem('aqil_admin_unlocked_session');
    } catch {}
    setIsAdmin(false);
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch {}
    setUser(null);
    saveCurrentUserSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        isCheckingAdmin,
        isLoading,
        isAuthModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        setAuthModalTab,
        login,
        register,
        logout,
        verifyAdminPin,
        lockAdminSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
