export type AuthChannel = 'email' | 'phone';

export interface CreatorProfile {
  firstName: string;
  lastName: string;
  username: string;
  avatarUrl?: string;
}

export interface AuthUser {
  id: string;
  email?: string;
  phone?: string;
  isNewUser: boolean;
  profileCompleted: boolean;
  websiteConfigured: boolean;
  profile?: CreatorProfile;
}

export interface PendingAuthState {
  channel: AuthChannel;
  identifier: string;
  isExistingAccount: boolean;
}
