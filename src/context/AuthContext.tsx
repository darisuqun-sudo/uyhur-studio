'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserProfile,
  getCurrentUserSession,
  loginVisitorUser,
  registerVisitorUser,
  saveCurrentUserSession,
  supabase,
  isAuthorizedAdminEmail,
} from '../lib/supabase';

interface AuthContextType {
  user: UserProfile | null;
  isAdmin: boolean;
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
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');

  useEffect(() => {
    // 1. Load session from client storage
    const localSession = getCurrentUserSession();
    if (localSession) {
      setUser(localSession);
    }

    // 2. Listen to Supabase auth state changes
    try {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
        if (session?.user) {
          const profile: UserProfile = {
            id: session.user.id,
            email: session.user.email || '',
            username: session.user.user_metadata?.username || session.user.email?.split('@')[0] || 'user',
            fullName: session.user.user_metadata?.full_name || 'ئەزا',
            role: isAuthorizedAdminEmail(session.user.email) ? 'admin' : 'user',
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
  }, []);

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

  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch {}
    setUser(null);
    saveCurrentUserSession(null);
  };

  const isAdmin = user?.role === 'admin' || user?.email === 'admin@aqil.ai';

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        isLoading,
        isAuthModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        setAuthModalTab,
        login,
        register,
        logout,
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

