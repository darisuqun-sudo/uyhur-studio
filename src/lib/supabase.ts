import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function createBrowserClient(): SupabaseClient | null {
  if (typeof window === 'undefined' || !supabaseUrl || !anonKey) return null;
  try {
    const endpoint = new URL(supabaseUrl);
    const isLoopback = ['localhost', '127.0.0.1', '[::1]'].includes(endpoint.hostname);
    if (endpoint.protocol !== 'https:' && !(endpoint.protocol === 'http:' && isLoopback)) return null;
    return createClient(supabaseUrl, anonKey);
  } catch {
    return null;
  }
}

export const supabase = createBrowserClient();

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

const reservedIdentifiers = new Set(['admin', 'administrator', 'root', 'superadmin', 'owner', 'system']);

export function isReservedAdminIdentifier(value?: string): boolean {
  const identifier = value?.trim().toLowerCase().split('@')[0];
  return !!identifier && reservedIdentifiers.has(identifier);
}

export function visitorProfile(user?: User | null): UserProfile | null {
  const email = user?.email;
  if (!user || !email || isReservedAdminIdentifier(email)) return null;
  return {
    id: user.id,
    email,
    username: user.user_metadata?.username || email.split('@')[0],
    fullName: user.user_metadata?.full_name || email.split('@')[0],
    role: 'user',
    createdAt: user.created_at,
  };
}

const authUnavailable = 'ھېسابات مۇلازىمىتى تېخى تەڭشەلمىگەن ياكى ئۇلىنىش مەغلۇپ بولدى.';

export async function registerVisitorUser(params: {
  email: string;
  password?: string;
  fullName: string;
  username: string;
}): Promise<{ user: UserProfile | null; error: string | null; needsConfirmation?: boolean }> {
  if (!supabase) return { user: null, error: authUnavailable };
  const email = params.email.trim().toLowerCase();
  const username = params.username.trim().toLowerCase();
  const fullName = params.fullName.trim();
  const password = params.password || '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { user: null, error: 'ئىناۋەتلىك ئېلخەت ئادرېسى كىرگۈزۈڭ.' };
  }
  if (isReservedAdminIdentifier(email) || isReservedAdminIdentifier(username)) {
    return { user: null, error: 'باشقۇرغۇچى نامىنى ئىشلىتىشكە بولمايدۇ.' };
  }
  if (username.length < 3 || username.length > 40 || fullName.length > 80 || password.length < 6 || password.length > 72) {
    return { user: null, error: 'ئەزا نامى 3–40 ھەرپ، پارول 6–72 ھەرپ بولۇشى كېرەك.' };
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username, full_name: fullName || username }, emailRedirectTo: window.location.origin },
    });
    if (error) {
      const message = error.status === 429
        ? 'بەك كۆپ قېتىم سىناپ باقتىڭىز. سەل ساقلاپ قايتا سىناڭ.'
        : 'تىزىملىتىش مەغلۇپ بولدى. ئېلخەت، ئەزا نامى ۋە پارولنى تەكشۈرۈڭ.';
      return { user: null, error: message };
    }
    if (!data.session) return { user: null, error: null, needsConfirmation: true };
    return { user: visitorProfile(data.session.user), error: null };
  } catch {
    return { user: null, error: authUnavailable };
  }
}

export async function loginVisitorUser({ email: input, password }: { email: string; password?: string }) {
  if (!supabase) return { user: null, error: authUnavailable };
  const email = input.trim().toLowerCase();
  if (!email || !password || isReservedAdminIdentifier(email)) {
    return { user: null, error: 'ئىناۋەتلىك ئېلخەت ۋە پارول كىرگۈزۈڭ.' };
  }
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return {
        user: null,
        error: error.code === 'email_not_confirmed'
          ? 'ئېلخەتتىكى جەزملەشتۈرۈش ئۇلانمىسىنى ئېچىڭ.'
          : error.status === 429
            ? 'بەك كۆپ قېتىم سىناپ باقتىڭىز. سەل ساقلاپ قايتا سىناڭ.'
            : 'كىرىش مەغلۇپ بولدى. ئېلخەت ۋە پارولنى تەكشۈرۈڭ.',
      };
    }
    return { user: visitorProfile(data.user), error: null };
  } catch {
    return { user: null, error: authUnavailable };
  }
}
