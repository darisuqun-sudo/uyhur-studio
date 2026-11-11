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
  passwordHash?: string;
  createdAt: string;
  lastActive?: string;
  generationsCount?: number;
}

// Reserved administrator identifiers — blocked from visitor registration/login modal
const RESERVED_ADMIN_IDENTIFIERS = [
  'admin@aqil.ai',
  'admin',
  'administrator',
  'root',
  'superadmin',
  'owner',
  'system',
];

export function isReservedAdminIdentifier(value?: string): boolean {
  if (!value) return false;
  const normalized = value.trim().toLowerCase();
  const localPart = normalized.split('@')[0];
  return (
    RESERVED_ADMIN_IDENTIFIERS.includes(normalized) ||
    RESERVED_ADMIN_IDENTIFIERS.includes(localPart)
  );
}

export function isAuthorizedAdminEmail(email?: string): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const envAdmins = process.env.NEXT_PUBLIC_ADMIN_EMAILS
    ? process.env.NEXT_PUBLIC_ADMIN_EMAILS.split(',').map((e) => e.trim().toLowerCase())
    : [];
  return envAdmins.includes(normalized);
}

function sanitizeText(input: string, maxLength = 80): string {
  return input
    .replace(/[<>"'`]/g, '')
    .trim()
    .slice(0, maxLength);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/**
 * Hashes visitor password with SHA-256 + domain salt so plain-text passwords are never stored locally.
 */
async function hashVisitorPassword(email: string, password: string): Promise<string> {
  const payload = `aqil-visitor-v1:${email.trim().toLowerCase()}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(payload);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash if Web Crypto unavailable
  let hash = 5381;
  for (let i = 0; i < payload.length; i++) {
    hash = (hash * 33) ^ payload.charCodeAt(i);
  }
  return `h_${(hash >>> 0).toString(16)}`;
}

const LOCAL_USERS_KEY = 'aqil_supabase_mock_users';
const LOCAL_SESSION_KEY = 'aqil_current_user_session';

export function getLocalUsers(): UserProfile[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        // Filter out legacy unauthenticated admin-001 mock entry
        return parsed.filter(
          (u: UserProfile) => u && u.email && u.id !== 'admin-001' && u.email !== 'admin@aqil.ai'
        );
      }
    }
  } catch {}
  return [];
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
  const cleanEmail = sanitizeText(params.email, 120).toLowerCase();
  const cleanUsername = sanitizeText(params.username || cleanEmail.split('@')[0], 40).toLowerCase();
  const cleanFullName = sanitizeText(params.fullName || cleanUsername, 80);
  const rawPassword = (params.password || '').trim();

  if (!isValidEmail(cleanEmail)) {
    return { user: null, error: 'ئىناۋەتلىك ئېلخەت ئادرېسى كىرگۈزۈڭ.' };
  }

  if (isReservedAdminIdentifier(cleanEmail) || isReservedAdminIdentifier(cleanUsername)) {
    return {
      user: null,
      error: 'بۇ كۆزنەك پەقەت زىيارەتچى ئەزالارنىڭ تىزىملىتىشى ئۈچۈنلا ئىشلىتىلىدۇ. باشقۇرغۇچى نامىنى ئىشلىتىشكە بولمايدۇ.',
    };
  }

  if (cleanUsername.length < 3) {
    return { user: null, error: 'ئەزا نامى ئاز دېگەندە 3 ھەرپ بولۇشى كېرەك.' };
  }

  if (rawPassword.length < 6) {
    return { user: null, error: 'بىخەتەرلىك ئۈچۈن پارول ئاز دېگەندە 6 خانە بولۇشى شەرت.' };
  }

  const passwordHash = await hashVisitorPassword(cleanEmail, rawPassword);

  // 1. Try real Supabase auth
  try {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: cleanEmail,
      password: rawPassword,
      options: {
        data: {
          full_name: cleanFullName,
          username: cleanUsername,
        },
      },
    });

    if (!authError && authData.user) {
      const newProfile: UserProfile = {
        id: authData.user.id,
        email: cleanEmail,
        username: cleanUsername,
        fullName: cleanFullName,
        role: 'user', // Visitor accounts are strictly role 'user'
        createdAt: new Date().toISOString(),
        lastActive: new Date().toISOString(),
        generationsCount: 0,
      };

      await supabase.from('profiles').upsert([
        {
          id: newProfile.id,
          email: newProfile.email,
          username: newProfile.username,
          full_name: newProfile.fullName,
          role: 'user',
        },
      ]);

      saveCurrentUserSession(newProfile);
      return { user: newProfile, error: null };
    }
  } catch (e: any) {
    console.warn('Supabase remote sign-up warning (using local visitor store):', e?.message);
  }

  // 2. Resilient local visitor registration
  const existingUsers = getLocalUsers();
  const alreadyExists = existingUsers.find(
    (u) =>
      u.email.toLowerCase() === cleanEmail ||
      u.username.toLowerCase() === cleanUsername
  );

  if (alreadyExists) {
    return { user: null, error: 'بۇ ئېلخەت ياكى ئەزا نامى بىلەن بۇرۇن تىزىملىتىلغان!' };
  }

  const newLocalUser: UserProfile = {
    id: 'usr_' + Math.random().toString(36).substring(2, 10),
    email: cleanEmail,
    username: cleanUsername,
    fullName: cleanFullName,
    role: 'user', // Strictly visitor role
    passwordHash,
    createdAt: new Date().toISOString(),
    lastActive: new Date().toISOString(),
    generationsCount: 0,
  };

  existingUsers.push(newLocalUser);
  saveLocalUsers(existingUsers);

  const sessionProfile: UserProfile = { ...newLocalUser };
  delete sessionProfile.passwordHash;
  saveCurrentUserSession(sessionProfile);

  return { user: sessionProfile, error: null };
}

export async function loginVisitorUser(params: {
  email: string;
  password?: string;
}): Promise<{ user: UserProfile | null; error: string | null }> {
  const cleanEmail = sanitizeText(params.email, 120).toLowerCase();
  const rawPassword = (params.password || '').trim();

  if (!cleanEmail) {
    return { user: null, error: 'ئېلخەت ئادرېسىنى كىرگۈزۈڭ.' };
  }

  if (isReservedAdminIdentifier(cleanEmail)) {
    return {
      user: null,
      error: 'بۇ كۆزنەك پەقەت زىيارەتچى ئەزالار ئۈچۈن مەخسۇسلاشتۇرۇلغان. باشقۇرغۇچى بۇ يەردىن كىرمەيدۇ.',
    };
  }

  if (!rawPassword || rawPassword.length < 6) {
    return { user: null, error: 'پارول خاتا (ئاز دېگەندە 6 خانىلىق پارول كىرگۈزۈڭ).' };
  }

  // 1. Try real Supabase login
  try {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: rawPassword,
    });

    if (!authError && authData.user) {
      const userProfile: UserProfile = {
        id: authData.user.id,
        email: authData.user.email || cleanEmail,
        username: authData.user.user_metadata?.username || cleanEmail.split('@')[0],
        fullName: authData.user.user_metadata?.full_name || cleanEmail.split('@')[0],
        role: 'user', // Strictly visitor role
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

  // 2. Local visitor store verification with strict password hash check
  const users = getLocalUsers();
  const matched = users.find(
    (u) =>
      u.email.toLowerCase() === cleanEmail ||
      u.username.toLowerCase() === cleanEmail
  );

  if (!matched) {
    return {
      user: null,
      error: 'بۇ ئېلخەت بىلەن تىزىملاتقان ئەزا تېپىلمىدى. ئالدى بىلەن «تىزىملىتىش» كۆزنىكىدىن ھېسابات قۇرۇڭ.',
    };
  }

  const inputHash = await hashVisitorPassword(matched.email, rawPassword);
  if (!matched.passwordHash || matched.passwordHash !== inputHash) {
    return { user: null, error: 'ئېلخەت ياكى پارول خاتا كىرگۈزۈلدى.' };
  }

  matched.lastActive = new Date().toISOString();
  matched.role = 'user';
  saveLocalUsers(users);

  const sessionProfile: UserProfile = { ...matched, role: 'user' };
  delete sessionProfile.passwordHash;
  saveCurrentUserSession(sessionProfile);

  return { user: sessionProfile, error: null };
}

export function saveCurrentUserSession(user: UserProfile | null) {
  if (typeof window === 'undefined') return;
  try {
    if (user) {
      const sanitized: UserProfile = {
        ...user,
        role: 'user', // Visitor session in localStorage can NEVER hold admin role
      };
      delete sanitized.passwordHash;
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(sanitized));
    } else {
      localStorage.removeItem(LOCAL_SESSION_KEY);
    }
  } catch {}
}

export function getCurrentUserSession(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LOCAL_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserProfile;
    if (!parsed || !parsed.email) return null;

    // Immediately purge any legacy/tampered admin session from visitor storage
    if (
      isReservedAdminIdentifier(parsed.email) ||
      isReservedAdminIdentifier(parsed.username) ||
      parsed.id === 'admin-001'
    ) {
      localStorage.removeItem(LOCAL_SESSION_KEY);
      return null;
    }

    // Enforce visitor role
    parsed.role = 'user';
    delete parsed.passwordHash;
    return parsed;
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
