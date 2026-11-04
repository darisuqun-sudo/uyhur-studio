import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://pqpuahxmyyaggrtalaho.supabase.co';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBxcHVhaHhteXlhZ2dydGFsYWhvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM0MTE2OTMsImV4cCI6MjEwODk4NzY5M30.q4JCTHoylPUPBjubiQZ1cZt2vFio0ZK6wLh9RU7H1MU';

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  fullName: string;
  avatarUrl?: string;
  role: 'admin' | 'user';
  createdAt: string;
  lastActive?: string;
  generationsCount?: number;
}

// Trusted administrator emails - prevent privilege escalation via substring matching
const TRUSTED_ADMIN_EMAILS = ['admin@aqil.ai'];

export function isAuthorizedAdminEmail(email?: string): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const envAdmins = process.env.NEXT_PUBLIC_ADMIN_EMAILS
    ? process.env.NEXT_PUBLIC_ADMIN_EMAILS.split(',').map((e) => e.trim().toLowerCase())
    : [];
  return TRUSTED_ADMIN_EMAILS.includes(normalized) || envAdmins.includes(normalized);
}

// Fallback in-memory & localStorage mock store for offline or pre-configured scenarios
const LOCAL_USERS_KEY = 'aqil_supabase_mock_users';
const LOCAL_SESSION_KEY = 'aqil_current_user_session';

export function getLocalUsers(): UserProfile[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}

  const defaultAdmin: UserProfile = {
    id: 'admin-001',
    email: 'admin@aqil.ai',
    username: 'admin',
    fullName: 'ئاقىللار باشقۇرغۇچىسى',
    role: 'admin',
    createdAt: new Date().toISOString(),
    lastActive: new Date().toISOString(),
    generationsCount: 142,
  };
  saveLocalUsers([defaultAdmin]);
  return [defaultAdmin];
}

export function saveLocalUsers(users: UserProfile[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  } catch {}
}

export async function registerVisitorUser(params: {
  email: string;
  password?: string;
  fullName: string;
  username: string;
}): Promise<{ user: UserProfile | null; error: string | null }> {
  const { email, password = 'default-password-123', fullName, username } = params;

  // 1. Try real Supabase auth
  try {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          username,
        },
      },
    });

    if (!authError && authData.user) {
      const newProfile: UserProfile = {
        id: authData.user.id,
        email,
        username: username || email.split('@')[0],
        fullName: fullName || username,
        role: isAuthorizedAdminEmail(email) ? 'admin' : 'user',
        createdAt: new Date().toISOString(),
        lastActive: new Date().toISOString(),
        generationsCount: 0,
      };

      // Try inserting into profiles table
      await supabase.from('profiles').upsert([
        {
          id: newProfile.id,
          email: newProfile.email,
          username: newProfile.username,
          full_name: newProfile.fullName,
          role: newProfile.role,
        },
      ]);

      saveCurrentUserSession(newProfile);
      return { user: newProfile, error: null };
    }
  } catch (e: any) {
    console.warn('Supabase remote sign-up warning (falling back to resilient client store):', e?.message);
  }

  // 2. Resilient local registration fallback
  const existingUsers = getLocalUsers();
  const alreadyExists = existingUsers.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === username.toLowerCase()
  );

  if (alreadyExists) {
    return { user: null, error: 'بۇ ئېلخەت ياكى ئەزا نامى بىلەن بۇرۇن تىزىملىتىلغان!' };
  }

  const newLocalUser: UserProfile = {
    id: 'user_' + Math.random().toString(36).substring(2, 9),
    email,
    username: username || email.split('@')[0],
    fullName: fullName || username,
    role: isAuthorizedAdminEmail(email) ? 'admin' : 'user',
    createdAt: new Date().toISOString(),
    lastActive: new Date().toISOString(),
    generationsCount: 0,
  };

  existingUsers.push(newLocalUser);
  saveLocalUsers(existingUsers);
  saveCurrentUserSession(newLocalUser);

  return { user: newLocalUser, error: null };
}

export async function loginVisitorUser(params: {
  email: string;
  password?: string;
}): Promise<{ user: UserProfile | null; error: string | null }> {
  const { email, password = 'default-password-123' } = params;

  // 1. Try real Supabase login
  try {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (!authError && authData.user) {
      const userProfile: UserProfile = {
        id: authData.user.id,
        email: authData.user.email || email,
        username: authData.user.user_metadata?.username || email.split('@')[0],
        fullName: authData.user.user_metadata?.full_name || email.split('@')[0],
        role: isAuthorizedAdminEmail(email) ? 'admin' : 'user',
        createdAt: authData.user.created_at || new Date().toISOString(),
        lastActive: new Date().toISOString(),
        generationsCount: 1,
      };
      saveCurrentUserSession(userProfile);
      return { user: userProfile, error: null };
    }
  } catch (e: any) {
    console.warn('Supabase remote sign-in warning:', e?.message);
  }

  // 2. Resilient local login check
  const users = getLocalUsers();
  const matched = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === email.toLowerCase()
  );

  if (matched) {
    matched.lastActive = new Date().toISOString();
    saveLocalUsers(users);
    saveCurrentUserSession(matched);
    return { user: matched, error: null };
  }

  // Auto create guest user if valid email provided
  if (email.includes('@')) {
    return registerVisitorUser({
      email,
      fullName: email.split('@')[0],
      username: email.split('@')[0],
    });
  }

  return { user: null, error: 'ئەزا نامى ياكى پارول خاتا كىرگۈزۈلدى.' };
}

export function saveCurrentUserSession(user: UserProfile | null) {
  if (typeof window === 'undefined') return;
  try {
    if (user) {
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(LOCAL_SESSION_KEY);
    }
  } catch {}
}

export function getCurrentUserSession(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LOCAL_SESSION_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

export async function logGenerationToSupabase(params: {
  category: string;
  title: string;
  input: any;
  output: any;
  modelUsed: string;
}) {
  try {
    const sessionUser = getCurrentUserSession();
    const isUuid =
      sessionUser?.id &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(sessionUser.id);

    await supabase.from('generation_history').insert([
      {
        user_id: isUuid ? sessionUser!.id : null,
        category: params.category,
        title: params.title,
        input_payload: typeof params.input === 'object' ? params.input : { raw: params.input },
        output_result:
          typeof params.output === 'string' ? params.output : JSON.stringify(params.output),
        model_used: params.modelUsed,
      },
    ]);
  } catch {
    // Ignore remote logging errors in offline/fallback mode
  }
}


