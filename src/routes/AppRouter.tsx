import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthEntryPage } from '../features/auth/pages/AuthEntryPage';
import { CheckInboxPage } from '../features/auth/pages/CheckInboxPage';
import { ExistingEmailPasswordPage } from '../features/auth/pages/ExistingEmailPasswordPage';
import { NewEmailPasswordPage } from '../features/auth/pages/NewEmailPasswordPage';
import { OtpVerificationPage } from '../features/auth/pages/OtpVerificationPage';
import { ResetPasswordRequestPage } from '../features/auth/pages/ResetPasswordRequestPage';
import { AvailabilityPage } from '../features/bookings/pages/AvailabilityPage';
import { BookingsIntroPage } from '../features/bookings/pages/BookingsIntroPage';
import { CallsDashboardPage } from '../features/bookings/pages/CallsDashboardPage';
import { LandingPage } from '../features/landing/pages/LandingPage';
import { ProfileCompletionPage } from '../features/profile/pages/ProfileCompletionPage';
import { WebsiteCustomizePage } from '../features/website/pages/WebsiteCustomizePage';
import { DashboardHomePage } from '../features/workspace/pages/DashboardHomePage';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<AuthEntryPage />} />
      <Route path="/auth/login-password" element={<ExistingEmailPasswordPage />} />
      <Route path="/auth/create-password" element={<NewEmailPasswordPage />} />
      <Route path="/auth/reset-password" element={<ResetPasswordRequestPage />} />
      <Route path="/auth/check-inbox" element={<CheckInboxPage />} />
      <Route path="/auth/otp" element={<OtpVerificationPage />} />
      <Route path="/onboarding/profile" element={<ProfileCompletionPage />} />
      <Route path="/onboarding/website" element={<WebsiteCustomizePage />} />
      <Route path="/dashboard" element={<DashboardHomePage />} />
      <Route path="/bookings" element={<BookingsIntroPage />} />
      <Route path="/bookings/calls" element={<CallsDashboardPage />} />
      <Route path="/bookings/availability" element={<AvailabilityPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
