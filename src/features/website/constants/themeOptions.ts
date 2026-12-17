import type { WebsiteFontFamily, WebsiteThemeColor } from '../../../types/auth';

export interface ThemeColorPreset {
  id: WebsiteThemeColor;
  label: string;
  primary: string;
  primaryHover: string;
  softBg: string;
  softBorder: string;
  bannerBg: string;
  heroGradient: string;
}

export const THEME_COLOR_PRESETS: ThemeColorPreset[] = [
  {
    id: 'purple',
    label: 'Purple',
    primary: '#592eff',
    primaryHover: '#4820db',
    softBg: '#efebff',
    softBorder: '#d8ceff',
    bannerBg: 'linear-gradient(135deg, #592eff 0%, #8b5cf6 100%)',
    heroGradient: 'linear-gradient(135deg, #e7defd 0%, #d4c4fb 100%)',
  },
  {
    id: 'charcoal',
    label: 'Charcoal',
    primary: '#18171d',
    primaryHover: '#2b2a33',
    softBg: '#f1f0ec',
    softBorder: '#dcd9d2',
    bannerBg: 'linear-gradient(135deg, #18171d 0%, #353241 100%)',
    heroGradient: 'linear-gradient(135deg, #e5e4e7 0%, #cfced4 100%)',
  },
  {
    id: 'orange',
    label: 'Orange',
    primary: '#ea580c',
    primaryHover: '#c2410c',
    softBg: '#fff1e6',
    softBorder: '#ffd9bd',
    bannerBg: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
    heroGradient: 'linear-gradient(135deg, #ffe8cc 0%, #ffd2a3 100%)',
  },
  {
    id: 'red',
    label: 'Red',
    primary: '#db332e',
    primaryHover: '#b82520',
    softBg: '#fdecec',
    softBorder: '#f9c7c5',
    bannerBg: 'linear-gradient(135deg, #db332e 0%, #ef4444 100%)',
    heroGradient: 'linear-gradient(135deg, #fde2e2 0%, #fbc6c6 100%)',
  },
];

export interface FontOption {
  id: WebsiteFontFamily;
  label: string;
  cssFamily: string;
}

export const FONT_OPTIONS: FontOption[] = [
  { id: 'Geist', label: 'Geist', cssFamily: "'Geist', sans-serif" },
  { id: 'Figtree', label: 'Figtree', cssFamily: "'Figtree', sans-serif" },
  { id: 'DM Sans', label: 'DM Sans', cssFamily: "'DM Sans', sans-serif" },
  { id: 'Urbanist', label: 'Urbanist', cssFamily: "'Urbanist', sans-serif" },
];
