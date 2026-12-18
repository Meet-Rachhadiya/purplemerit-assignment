import {
  BarChart2,
  BookOpen,
  Calendar,
  ChevronRight,
  ChevronsUpDown,
  Handshake,
  Home,
  Images,
  LogOut,
  Menu,
  MessageCircle,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  GlobalCallNotification,
  type NotificationMode,
} from '../../features/bookings/components/GlobalCallNotification';
import { useAuthSession } from '../../hooks/useAuthSession';

interface CreatorWorkspaceLayoutProps {
  children: React.ReactNode;
}

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  badge?: string;
  disabled?: boolean;
}

const CALL_ALERT_SNOOZE_KEY = 'purplemerit-call-alert-snoozed-until';

const OVERVIEW_ITEMS: NavItem[] = [
  { label: 'Home', to: '/dashboard', icon: Home },
  { label: 'Bookings', to: '/bookings', icon: Calendar },
  { label: 'Messages', to: '/messages', icon: MessageCircle, disabled: true },
  { label: 'Analytics', to: '/analytics', icon: BarChart2, disabled: true },
];

const MAIN_ITEMS: NavItem[] = [
  { label: 'Brands & Work', to: '/brands', icon: Handshake, badge: '3', disabled: true },
  { label: 'DM Automation', to: '/automation', icon: Zap, disabled: true },
  { label: 'Scheduling Posts', to: '/scheduling', icon: Images, disabled: true },
];

const MORE_ITEMS: NavItem[] = [
  { label: 'Wallet & Earnings', to: '/wallet', icon: Wallet, disabled: true },
  { label: 'Learn & Earn', to: '/learn', icon: BookOpen, disabled: true },
];

export function CreatorWorkspaceLayout({ children }: CreatorWorkspaceLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [notificationMode, setNotificationMode] = useState<NotificationMode>('none');
  const showCallStatePreview = new URLSearchParams(window.location.search).get('preview') === 'calls';
  const [snoozedUntil, setSnoozedUntil] = useState<number | null>(() => {
    const storedUntil = Number(window.sessionStorage.getItem(CALL_ALERT_SNOOZE_KEY));
    return storedUntil > Date.now() ? storedUntil : null;
  });

  useEffect(() => {
    if (snoozedUntil === null) return;

    const timeoutId = window.setTimeout(() => {
      window.sessionStorage.removeItem(CALL_ALERT_SNOOZE_KEY);
      setNotificationMode('upcoming_10m');
      setSnoozedUntil(null);
    }, Math.max(0, snoozedUntil - Date.now()));

    return () => window.clearTimeout(timeoutId);
  }, [snoozedUntil]);

  const displayName = user?.profile
    ? `${user.profile.firstName} ${user.profile.lastName}`.trim()
    : 'Aanya Kapoor';
  const initials = displayName
    .split(/\s+/)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('') || 'AK';
  const username = user?.profile?.username || 'aanya';
  const contactLabel = user?.email || user?.phone || 'aanya@example.com';

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const renderNavSection = (title: string, items: NavItem[]) => (
    <div className="workspace-sidebar__nav-section flex flex-col gap-[2px]">
      <div className="workspace-sidebar__nav-heading h-[26px] px-[10px] flex items-center">
        <span className="text-[11px] font-semibold tracking-[0.04em] text-[#6c6c77] uppercase">
          {title}
        </span>
      </div>

      {items.map((item) => {
        const Icon = item.icon;
        if (item.disabled) {
          return (
            <button
              key={item.label}
              type="button"
              disabled
              title="Coming soon"
              className="workspace-sidebar__nav-item h-[44px] w-full px-[10px] rounded-[8px] flex items-center justify-between text-[#5f5f69] opacity-75 cursor-not-allowed"
            >
              <span className="flex items-center gap-[10px]">
                <Icon className="size-[16px] shrink-0 text-[#5f5f69]" strokeWidth={1.75} />
                <span className="text-[14px] font-medium leading-[24px]">{item.label}</span>
              </span>
              {item.badge && (
                <span className="size-[18px] rounded-full border bg-[#E5484D] text-[#F5F6F9] text-[11px] font-semibold flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          );
        }

        return (
          <NavLink
            key={item.label}
            to={item.to}
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `workspace-sidebar__nav-item h-[44px] w-full px-[11px] rounded-[8px] flex items-center justify-between transition-colors ${
                isActive
                  ? 'bg-[#f1f0ec] text-[#18171d] font-semibold'
                  : 'text-[#5f5f69] hover:bg-[#fafaf8] hover:text-[#353241] font-medium'
              }`
            }
          >
            {({ isActive }) => (
              <span className="flex items-center gap-[10px]">
                <Icon
                  className={`size-[16px] shrink-0 ${
                    isActive ? 'text-[#18171d]' : 'text-[#5f5f69]'
                  }`}
                  strokeWidth={1.85}
                />
                <span className="text-[14px] leading-[24px]">{item.label}</span>
              </span>
            )}
          </NavLink>
        );
      })}
    </div>
  );

  const sidebarContent = (
    <div className="workspace-sidebar flex min-h-0 h-full w-[266px] flex-col overflow-y-auto bg-white border-r border-[#f0eeeb] px-[21px] py-[25px] select-none">
      <div className="workspace-sidebar__content flex shrink-0 flex-col gap-[20px]">
        {/* Brand Row */}
        <div className="flex items-center gap-[8px] h-[24px]">
          <span className="size-[24px] rounded-[6px] bg-[#18171d] shrink-0 block" />
          <span className="text-[16px] font-semibold leading-[24px] text-[#18171d]">
            Creators.app
          </span>
        </div>

        {/* YOUR WEBSITE Pill */}
        <div className="workspace-sidebar__website flex flex-col gap-[8px]">
          <div className="workspace-sidebar__website-label h-[26px] flex items-center">
            <span className="text-[11px] font-semibold tracking-[0.04em] text-[#6c6c77] uppercase">
              YOUR WEBSITE
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              navigate('/onboarding/website');
            }}
            className="workspace-sidebar__website-link h-[56px] w-full px-[12px] rounded-full border border-[#e2e0e6] bg-white hover:bg-[#fafaf8] transition-colors flex items-center justify-between gap-[10px]"
          >
            <span className="flex items-center gap-[10px] min-w-0">
              <span className="size-[32px] rounded-full bg-[#18171d] text-white text-[12px] font-semibold overflow-hidden flex items-center justify-center shrink-0">
                {user?.profile?.avatarUrl ? (
                  <img
                    src={user.profile.avatarUrl}
                    alt={displayName}
                    className="size-full object-cover"
                  />
                ) : (
                  initials
                )}
              </span>
              <span className="text-[13px] font-medium text-[#353241] truncate">
                creators.app/{username}
              </span>
            </span>
            <ChevronRight className="size-[16px] text-[#5f5f69] shrink-0" />
          </button>
        </div>

        {/* Nav Sections */}
        <nav className="workspace-sidebar__nav flex flex-col gap-[20px]" aria-label="Creator workspace">
          {renderNavSection('OVERVIEW', OVERVIEW_ITEMS)}
          {renderNavSection('MAIN', MAIN_ITEMS)}
          {renderNavSection('MORE', MORE_ITEMS)}
        </nav>
      </div>

      {/* Bottom Account Block (224x63) */}
      <div className="workspace-sidebar__account relative mt-auto shrink-0 pt-4">
        {accountMenuOpen && (
          <div className="absolute bottom-[70px] left-0 right-0 bg-white border border-[#e2e0e6] rounded-[12px] shadow-[0px_4px_12px_0px_rgba(0,0,0,0.08)] p-1.5 z-20">
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen(false);
                navigate('/onboarding/profile', {
                  state: {
                    returnTo: `${location.pathname}${location.search}${location.hash}`,
                  },
                });
              }}
              className="w-full px-3 py-2 rounded-[8px] text-left text-[13px] font-medium text-[#353241] hover:bg-[#fafaf8]"
            >
              Edit Profile
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full px-3 py-2 rounded-[8px] text-left text-[13px] font-medium text-[#db332e] hover:bg-[#fdecec] flex items-center gap-2"
            >
              <LogOut className="size-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setAccountMenuOpen((p) => !p)}
          className="workspace-sidebar__account-button h-[63px] w-full px-[11px] rounded-[12px] hover:bg-[#fafaf8] transition-colors flex items-center justify-between gap-[10px]"
        >
          <span className="flex items-center gap-[12px] min-w-0">
            <span className="size-[32px] rounded-full bg-[#18171d] text-white text-[12px] font-semibold overflow-hidden flex items-center justify-center shrink-0">
              {user?.profile?.avatarUrl ? (
                <img
                  src={user.profile.avatarUrl}
                  alt={displayName}
                  className="size-full object-cover"
                />
              ) : (
                initials
              )}
            </span>
            <span className="flex flex-col items-start min-w-0">
              <span className="text-[14px] font-semibold leading-[20px] text-[#353241] truncate max-w-[130px]">
                {displayName}
              </span>
              <span className="text-[12px] font-normal leading-[16px] text-[#6c6c77] truncate max-w-[130px]">
                {contactLabel}
              </span>
            </span>
          </span>
          <ChevronsUpDown className="size-[16px] text-[#5f5f69] shrink-0" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#fafaf8] flex flex-col lg:flex-row text-[#353241]">
      {/* Mobile Top Bar */}
      <header className="lg:hidden h-[56px] bg-white border-b border-[#f0eeeb] px-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <span className="size-6 rounded-[6px] bg-[#18171d] block" />
          <span className="text-[16px] font-semibold text-[#18171d]">Creators.app</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((p) => !p)}
          aria-label="Toggle navigation"
          className="p-2 rounded-[8px] text-[#353241] hover:bg-[#f1f0ec]"
        >
          {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </header>

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block sticky top-0 h-screen shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-50 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 bg-white relative">
        {children}

        {/* Subtle global notification preview switcher for C51 / C51b */}
        {showCallStatePreview && (
          <div className="fixed bottom-4 left-4 lg:left-[282px] z-30 hidden sm:flex items-center gap-1.5 bg-white/95 backdrop-blur border border-[#e2e0e6] rounded-full px-3 py-1.5 shadow-sm text-[11px] text-[#5f5f69]">
          <span>Call alert:</span>
          <button
            type="button"
            onClick={() => {
              window.sessionStorage.removeItem(CALL_ALERT_SNOOZE_KEY);
              setSnoozedUntil(null);
              setNotificationMode((m) => (m === 'upcoming_10m' ? 'none' : 'upcoming_10m'))
            }}
            className={`px-2 py-0.5 rounded-full font-medium ${
              notificationMode === 'upcoming_10m'
                ? 'bg-[#18171d] text-white'
                : 'bg-[#f1f0ec] text-[#353241] hover:bg-[#e5e4e7]'
            }`}
          >
            10m before
          </button>
          <button
            type="button"
            onClick={() => {
              window.sessionStorage.removeItem(CALL_ALERT_SNOOZE_KEY);
              setSnoozedUntil(null);
              setNotificationMode((m) => (m === 'live_now' ? 'none' : 'live_now'))
            }}
            className={`px-2 py-0.5 rounded-full font-medium ${
              notificationMode === 'live_now'
                ? 'bg-[#18171d] text-white'
                : 'bg-[#f1f0ec] text-[#353241] hover:bg-[#e5e4e7]'
            }`}
          >
            Live now
          </button>
          </div>
        )}

        <GlobalCallNotification
          mode={notificationMode}
          onDismiss={() => {
            window.sessionStorage.removeItem(CALL_ALERT_SNOOZE_KEY);
            setSnoozedUntil(null);
            setNotificationMode('none');
          }}
          onSnooze={() => {
            setNotificationMode('none');
            const resumeAt = Date.now() + 5 * 60 * 1000;
            window.sessionStorage.setItem(CALL_ALERT_SNOOZE_KEY, String(resumeAt));
            setSnoozedUntil(resumeAt);
          }}
        />
      </main>
    </div>
  );
}
