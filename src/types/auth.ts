export type AuthChannel = 'email' | 'phone';

export type WebsiteThemeColor = 'purple' | 'charcoal' | 'orange' | 'red';
export type WebsiteFontFamily = 'Geist' | 'Figtree' | 'DM Sans' | 'Urbanist';

export interface WebsiteAppearance {
  color: WebsiteThemeColor;
  font: WebsiteFontFamily;
}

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
  websiteAppearance?: WebsiteAppearance;
}

export interface PendingAuthState {
  channel: AuthChannel;
  identifier: string;
  isExistingAccount: boolean;
}
