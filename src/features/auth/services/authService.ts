import { apiClient } from '../../../services/apiClient';
import type { AuthUser, CreatorProfile, WebsiteAppearance } from '../../../types/auth';

interface MockAccountRecord {
  id: string;
  email?: string;
  phone?: string;
  password?: string;
  profile?: CreatorProfile;
  profileCompleted: boolean;
  websiteConfigured: boolean;
}

const STORAGE_ACCOUNTS_KEY = 'creators_mock_accounts';
const STORAGE_SESSION_KEY = 'creators_auth_user';
const STORAGE_TOKEN_KEY = 'creators_auth_token';

const DEFAULT_ACCOUNTS: MockAccountRecord[] = [
  {
    id: 'usr_aanya_001',
    email: 'aanya@example.com',
    password: 'Password1!',
    profileCompleted: true,
    websiteConfigured: true,
    profile: {
      firstName: 'Aanya',
      lastName: 'Kapoor',
      username: 'aanya',
    },
  },
  {
    id: 'usr_phone_001',
    phone: '+91 98765 43210',
    profileCompleted: true,
    websiteConfigured: true,
    profile: {
      firstName: 'Aanya',
      lastName: 'Kapoor',
      username: 'aanya',
    },
  },
];

const RESERVED_USERNAMES = new Set(['admin', 'creators', 'support', 'taken', 'root']);

function loadAccounts(): MockAccountRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_ACCOUNTS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(DEFAULT_ACCOUNTS));
      return DEFAULT_ACCOUNTS;
    }
    return JSON.parse(raw) as MockAccountRecord[];
  } catch {
    return DEFAULT_ACCOUNTS;
  }
}

function saveAccounts(accounts: MockAccountRecord[]): void {
  localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
}

function normalizePhone(phone: string): string {
  return phone.replace(/\s+/g, '').trim();
}

function delay(ms = 350): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const authService = {
  async checkAccountExists(channel: 'email' | 'phone', identifier: string): Promise<{ exists: boolean }> {
    // Prepare request shape for backend integration via apiClient while serving mock data locally
    void apiClient.defaults.baseURL;
    await delay(250);

    const accounts = loadAccounts();
    if (channel === 'email') {
      const normalized = identifier.trim().toLowerCase();
      return {
        exists: accounts.some((acc) => acc.email?.toLowerCase() === normalized),
      };
    }

    const normalized = normalizePhone(identifier);
    return {
      exists: accounts.some((acc) => acc.phone && normalizePhone(acc.phone) === normalized),
    };
  },

  async loginWithEmail(email: string, password: string): Promise<AuthUser> {
    await delay(350);
    const accounts = loadAccounts();
    const normalized = email.trim().toLowerCase();
    const account = accounts.find((acc) => acc.email?.toLowerCase() === normalized);

    if (!account || account.password !== password) {
      throw new Error('Incorrect password. Try again or reset it.');
    }

    const user: AuthUser = {
      id: account.id,
      email: account.email,
      isNewUser: false,
      profileCompleted: account.profileCompleted,
      websiteConfigured: account.websiteConfigured,
      profile: account.profile,
    };

    localStorage.setItem(STORAGE_TOKEN_KEY, `mock-jwt-${account.id}`);
    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(user));
    return user;
  },

  async registerWithEmail(email: string, password: string): Promise<AuthUser> {
    await delay(350);
    const accounts = loadAccounts();
    const normalized = email.trim().toLowerCase();
    const existing = accounts.find((acc) => acc.email?.toLowerCase() === normalized);
    if (existing) {
      throw new Error('An account with this email already exists.');
    }

    const newAccount: MockAccountRecord = {
      id: `usr_${Date.now()}`,
      email: normalized,
      password,
      profileCompleted: false,
      websiteConfigured: false,
    };
    saveAccounts([...accounts, newAccount]);

    const user: AuthUser = {
      id: newAccount.id,
      email: newAccount.email,
      isNewUser: true,
      profileCompleted: false,
      websiteConfigured: false,
    };

    localStorage.setItem(STORAGE_TOKEN_KEY, `mock-jwt-${newAccount.id}`);
    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(user));
    return user;
  },

  async sendOtp(phone: string): Promise<{ sent: boolean }> {
    await delay(300);
    void phone;
    return { sent: true };
  },

  async verifyOtp(phone: string, code: string): Promise<AuthUser> {
    await delay(350);
    // Reject obvious invalid demo code '000000' to demonstrate error state; accept any other 6 digits
    if (code === '000000') {
      throw new Error('Incorrect verification code. Please check and try again.');
    }

    const accounts = loadAccounts();
    const normalized = normalizePhone(phone);
    let account = accounts.find((acc) => acc.phone && normalizePhone(acc.phone) === normalized);
    let isNewUser = false;

    if (!account) {
      isNewUser = true;
      account = {
        id: `usr_${Date.now()}`,
        phone: phone.trim(),
        profileCompleted: false,
        websiteConfigured: false,
      };
      saveAccounts([...accounts, account]);
    }

    const user: AuthUser = {
      id: account.id,
      phone: account.phone,
      isNewUser,
      profileCompleted: account.profileCompleted,
      websiteConfigured: account.websiteConfigured,
      profile: account.profile,
    };

    localStorage.setItem(STORAGE_TOKEN_KEY, `mock-jwt-${account.id}`);
    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(user));
    return user;
  },

  async requestPasswordReset(email: string): Promise<{ sent: boolean }> {
    await delay(300);
    void email;
    return { sent: true };
  },

  async signInWithSocial(provider: 'google' | 'apple'): Promise<AuthUser> {
    await delay(350);
    const email = provider === 'google' ? 'creator.google@example.com' : 'creator.apple@example.com';
    const accounts = loadAccounts();
    let account = accounts.find((acc) => acc.email === email);
    let isNewUser = false;

    if (!account) {
      isNewUser = true;
      account = {
        id: `usr_${provider}_${Date.now()}`,
        email,
        profileCompleted: false,
        websiteConfigured: false,
      };
      saveAccounts([...accounts, account]);
    }

    const user: AuthUser = {
      id: account.id,
      email: account.email,
      isNewUser,
      profileCompleted: account.profileCompleted,
      websiteConfigured: account.websiteConfigured,
      profile: account.profile,
    };

    localStorage.setItem(STORAGE_TOKEN_KEY, `mock-jwt-${account.id}`);
    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(user));
    return user;
  },

  async completeProfile(userId: string, profile: CreatorProfile): Promise<AuthUser> {
    await delay(350);
    const normalizedUsername = profile.username.trim().toLowerCase();
    const accounts = loadAccounts();

    const usernameConflict = accounts.some(
      (acc) =>
        acc.id !== userId &&
        acc.profile?.username.toLowerCase() === normalizedUsername
    );

    if (RESERVED_USERNAMES.has(normalizedUsername) || usernameConflict) {
      throw new Error('This username is already taken. Please choose another.');
    }

    const updatedAccounts = accounts.map((acc) =>
      acc.id === userId
        ? {
            ...acc,
            profile: { ...profile, username: normalizedUsername },
            profileCompleted: true,
          }
        : acc
    );
    saveAccounts(updatedAccounts);

    const currentSession = this.getStoredUser();
    const updatedUser: AuthUser = {
      ...(currentSession ?? {
        id: userId,
        isNewUser: true,
        websiteConfigured: false,
      }),
      profileCompleted: true,
      profile: { ...profile, username: normalizedUsername },
    };

    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(updatedUser));
    return updatedUser;
  },

  async saveWebsiteAppearance(userId: string, appearance: WebsiteAppearance): Promise<AuthUser> {
    await delay(250);
    const accounts = loadAccounts();
    const updatedAccounts = accounts.map((acc) =>
      acc.id === userId ? { ...acc, websiteConfigured: true } : acc
    );
    saveAccounts(updatedAccounts);

    const currentSession = this.getStoredUser();
    const updatedUser: AuthUser = {
      ...(currentSession ?? {
        id: userId,
        isNewUser: false,
        profileCompleted: true,
      }),
      websiteConfigured: true,
      websiteAppearance: appearance,
    };

    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(updatedUser));
    return updatedUser;
  },

  getStoredUser(): AuthUser | null {
    try {
      const raw = localStorage.getItem(STORAGE_SESSION_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  },

  logout(): void {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_SESSION_KEY);
  },
};
