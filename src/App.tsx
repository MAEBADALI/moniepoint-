import React, { useState, useEffect } from 'react';
import { User, LoanApplication } from './types';
import { db, ADMIN_EMAIL } from './services/database';

// Views
import { SplashView } from './components/user/SplashView';
import { SignUpView } from './components/user/SignUpView';
import { LoginView } from './components/user/LoginView';
import { FaceVerificationView } from './components/user/FaceVerificationView';
import { FaceSuccessView } from './components/user/FaceSuccessView';
import { UserDashboardView } from './components/user/UserDashboardView';
import { ApplyLoanView } from './components/user/ApplyLoanView';
import { UserDetailsView } from './components/user/UserDetailsView';
import { KycVerificationView } from './components/user/KycVerificationView';
import { ApplicationInfoView } from './components/user/ApplicationInfoView';
import { ApplicationSentView } from './components/user/ApplicationSentView';
import { ApplicationIdView } from './components/user/ApplicationIdView';
import { ConfirmApplicationView } from './components/user/ConfirmApplicationView';
import { SuccessView } from './components/user/SuccessView';
import { AdminDashboardView } from './components/admin/AdminDashboardView';
import { NotificationsModal } from './components/common/NotificationsModal';

type AppView =
  | 'splash'
  | 'signup'
  | 'login'
  | 'face_camera'
  | 'face_success'
  | 'user_dashboard'
  | 'apply_loan'
  | 'user_details'
  | 'kyc_verification'
  | 'application_info'
  | 'application_sent'
  | 'application_id'
  | 'confirm_application'
  | 'success';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<AppView>('splash');
  const [userLoanLimit, setUserLoanLimit] = useState<number>(20000);

  // Application flow transient state
  const [loanConfig, setLoanConfig] = useState<{
    amount: number;
    duration: string;
    interestRate: number;
    interestAmount: number;
    totalRepayment: number;
    repaymentDate: string;
  } | null>(null);

  const [activeApplication, setActiveApplication] = useState<LoanApplication | null>(null);
  const [applicationIdCode, setApplicationIdCode] = useState<string>('');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Handler for successful login: Direct entry into dashboard without face verification
  const handleLoginSuccess = (user: User, loanLimit: number) => {
    setCurrentUser(user);
    setUserLoanLimit(loanLimit);

    if (user.role === 'admin') {
      // Role is admin: AdminDashboardView will be rendered exclusively
    } else {
      // Regular user: Enter application directly
      setCurrentView('user_dashboard');
    }
  };

  // Handler for successful signup: Proceed to face verification registration
  const handleSignUpSuccess = (user: User, initialLimit: number) => {
    setCurrentUser(user);
    setUserLoanLimit(initialLimit);
    setCurrentView('face_camera');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('splash');
  };

  // STRICT ROLE ACCESS CONTROL:
  // Requirement 9:
  // After Admin login, show ONLY Admin pages.
  // After User login, show ONLY User pages.
  // Do not allow a User to access Admin pages by manually entering an Admin URL.
  if (currentUser && currentUser.role === 'admin') {
    return (
      <div className="min-h-screen bg-[#F8FAFD] font-sans text-slate-900 selection:bg-blue-200">
        <AdminDashboardView
          adminUser={currentUser}
          onLogout={handleLogout}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F9FF] font-sans text-slate-900 selection:bg-blue-200">
      {/* Screen 1: Splash */}
      {currentView === 'splash' && (
        <SplashView
          currentUser={currentUser}
          onGetStarted={() => setCurrentView('signup')}
          onLogin={() => setCurrentView('login')}
        />
      )}

      {/* Screen 2: Sign Up */}
      {currentView === 'signup' && (
        <SignUpView
          onBack={() => setCurrentView('splash')}
          onGoToLogin={() => setCurrentView('login')}
          onSignUpSuccess={handleSignUpSuccess}
        />
      )}

      {/* Screen 3: Login */}
      {currentView === 'login' && (
        <LoginView
          onBack={() => setCurrentView('splash')}
          onGoToSignUp={() => setCurrentView('signup')}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {/* Screen 4: Face Camera Verification (Signup Registration) */}
      {currentView === 'face_camera' && (
        <FaceVerificationView
          user={currentUser}
          onBack={() => setCurrentView('signup')}
          onVerified={() => setCurrentView('face_success')}
        />
      )}

      {/* Screen 5: Face Verified Successfully */}
      {currentView === 'face_success' && (
        <FaceSuccessView
          onContinue={() => setCurrentView('user_dashboard')}
        />
      )}

      {/* Screen 6: User Dashboard */}
      {currentView === 'user_dashboard' && currentUser && (
        <UserDashboardView
          user={currentUser}
          onApplyForLoan={() => setCurrentView('apply_loan')}
          onLogout={handleLogout}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
        />
      )}

      {/* Screen 7: Apply for Loan (Amount bounded by user loan limit) */}
      {currentView === 'apply_loan' && currentUser && (
        <ApplyLoanView
          user={currentUser}
          onBack={() => setCurrentView('user_dashboard')}
          onNext={(config) => {
            setLoanConfig(config);
            setCurrentView('user_details');
          }}
        />
      )}

      {/* Screen 8: User Details */}
      {currentView === 'user_details' && currentUser && loanConfig && (
        <UserDetailsView
          user={currentUser}
          onBack={() => setCurrentView('apply_loan')}
          onNext={() => setCurrentView('kyc_verification')}
        />
      )}

      {/* Screen 9: KYC Verification */}
      {currentView === 'kyc_verification' && currentUser && (
        <KycVerificationView
          user={currentUser}
          onBack={() => setCurrentView('user_details')}
          onNext={() => setCurrentView('application_info')}
        />
      )}

      {/* Screen 10: Page 4 Application Information (Account, Number, Date, House Number) */}
      {currentView === 'application_info' && currentUser && loanConfig && (
        <ApplicationInfoView
          user={currentUser}
          loanConfig={loanConfig}
          onBack={() => setCurrentView('kyc_verification')}
          onEnterSuccess={(createdApp) => {
            setActiveApplication(createdApp);
            // Requirement 3: After Page 4 submit, take user to Page 5 (Application ID)
            setCurrentView('application_id');
          }}
        />
      )}

      {/* Screen 11: Application Submitted / Sent to Admin */}
      {currentView === 'application_sent' && activeApplication && (
        <ApplicationSentView
          application={activeApplication}
          onProceedToApplicationId={() => setCurrentView('application_id')}
          onBackToDashboard={() => setCurrentView('user_dashboard')}
        />
      )}

      {/* Screen 12: Page 5 (Application ID) */}
      {currentView === 'application_id' && activeApplication && (
        <ApplicationIdView
          application={activeApplication}
          onBack={() => setCurrentView('application_info')}
          onContinue={(updatedApp) => {
            setActiveApplication(updatedApp);
            setApplicationIdCode(updatedApp.application_id_code || updatedApp.application_id || '');
            setCurrentView('confirm_application');
          }}
        />
      )}

      {/* Screen 13: Confirm Application */}
      {currentView === 'confirm_application' && currentUser && activeApplication && (
        <ConfirmApplicationView
          user={currentUser}
          application={activeApplication}
          applicationIdCode={applicationIdCode}
          onBack={() => setCurrentView('application_id')}
          onSubmitSuccess={(confirmedApp) => {
            setActiveApplication(confirmedApp);
            setCurrentView('success');
          }}
        />
      )}

      {/* Screen 15: Loan Status & Congratulations Progress Pipeline */}
      {currentView === 'success' && activeApplication && (
        <SuccessView
          application={activeApplication}
          onBackToDashboard={() => setCurrentView('user_dashboard')}
        />
      )}

      {/* Notifications Modal */}
      {currentUser && (
        <NotificationsModal
          userId={currentUser.id}
          isOpen={isNotificationsOpen}
          onClose={() => setIsNotificationsOpen(false)}
        />
      )}
    </div>
  );
}
