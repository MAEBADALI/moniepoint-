import {
  User,
  Profile,
  KycVerification,
  NextOfKin,
  EmploymentDetails,
  LoanLimit,
  LoanLimitAuditLog,
  LoanApplication,
  LoanStatusHistory,
  AppNotification,
  AdminAuditLog,
  AppSettings,
  UserLoanRecord,
  LoanDurationOption,
  GlobalLoanPackage,
  UserBankAccount,
  Page5Submission,
  Page6Confirmation,
  UserDetailsBundle,
} from '../types';
import { calculateRepaymentAt, ALLOWED_LOAN_DURATIONS } from '../utils/loanCalculations';

export const ADMIN_EMAIL = 'abdulrauftijjani8@gmail.com';

export interface DatabaseState {
  users: User[];
  profiles: Profile[];
  kyc_verifications: KycVerification[];
  next_of_kin: NextOfKin[];
  employment_details: EmploymentDetails[];
  loan_limits: LoanLimit[];
  loan_limit_audit_logs: LoanLimitAuditLog[];
  loan_applications: LoanApplication[];
  loan_status_history: LoanStatusHistory[];
  user_loans: UserLoanRecord[];
  global_loan_packages: GlobalLoanPackage[];
  notifications: AppNotification[];
  admin_audit_logs: AdminAuditLog[];
  app_settings: AppSettings;
  user_bank_accounts: UserBankAccount[];
  page_5_submissions: Page5Submission[];
  page_6_confirmations: Page6Confirmation[];
}

const STORAGE_KEY = 'moniepoint_loan_db_v1';

export const initialDatabase: DatabaseState = {
  users: [
    {
      id: 'admin_1',
      name: 'Abdulrauf Tijjani (Admin)',
      email: 'abdulrauftijjani8@gmail.com',
      phone: '08000000000',
      role: 'admin',
      account_status: 'active',
      created_at: '2025-01-01T08:00:00Z',
    },
    {
      id: 'user_1',
      name: 'Ahmed Musa',
      email: 'ahmed@gmail.com',
      phone: '08012345678',
      role: 'user',
      account_status: 'active',
      created_at: '2025-06-15T09:30:00Z',
    },
    {
      id: 'user_2',
      name: 'Abdulrauf',
      email: 'abdulrauf@example.com',
      phone: '08098765432',
      role: 'user',
      account_status: 'active',
      created_at: '2025-06-20T10:15:00Z',
    },
    {
      id: 'user_3',
      name: 'Fatima Bello',
      email: 'fatima@gmail.com',
      phone: '08096765432',
      role: 'user',
      account_status: 'active',
      created_at: '2025-06-21T11:45:00Z',
    },
    {
      id: 'user_4',
      name: 'Salisu Ibrahim',
      email: 'salisu@gmail.com',
      phone: '07012345678',
      role: 'user',
      account_status: 'active',
      created_at: '2025-06-22T14:20:00Z',
    },
    {
      id: 'user_5',
      name: 'Aisha Lawal',
      email: 'aisha@gmail.com',
      phone: '08065432101',
      role: 'user',
      account_status: 'active',
      created_at: '2025-06-23T16:00:00Z',
    },
  ],
  profiles: [
    {
      id: 'prof_1',
      user_id: 'user_1',
      dob: '1998-05-14',
      gender: 'Male',
      address: 'Plot 12, Victoria Island, Lagos',
    },
    {
      id: 'prof_2',
      user_id: 'user_2',
      dob: '2001-08-22',
      gender: 'Male',
      address: '24 Ahmadu Bello Way, Kaduna',
    },
    {
      id: 'prof_3',
      user_id: 'user_3',
      dob: '1995-11-03',
      gender: 'Female',
      address: '15 Garki Area 2, Abuja',
    },
  ],
  kyc_verifications: [
    {
      id: 'kyc_1',
      user_id: 'user_1',
      nin: '12345678901',
      nin_status: 'verified',
      bvn: '22345678901',
      bvn_status: 'verified',
      email_verified: true,
      face_verified: true,
      updated_at: '2025-06-15T10:00:00Z',
    },
    {
      id: 'kyc_2',
      user_id: 'user_2',
      nin: '98765432109',
      nin_status: 'verified',
      bvn: '87654321098',
      bvn_status: 'pending',
      email_verified: true,
      face_verified: true,
      updated_at: '2025-06-20T10:30:00Z',
    },
    {
      id: 'kyc_3',
      user_id: 'user_3',
      nin: '54321678901',
      nin_status: 'verified',
      bvn: '54321678902',
      bvn_status: 'verified',
      email_verified: true,
      face_verified: true,
      updated_at: '2025-06-21T12:00:00Z',
    },
  ],
  next_of_kin: [
    {
      id: 'nok_1',
      user_id: 'user_1',
      name: 'Fatima Musa',
      phone: '08023456789',
      relationship: 'Sister',
    },
    {
      id: 'nok_2',
      user_id: 'user_2',
      name: 'Zainab Tijjani',
      phone: '08099887766',
      relationship: 'Mother',
    },
  ],
  employment_details: [
    {
      id: 'emp_1',
      user_id: 'user_1',
      status: 'Employed',
      occupation: 'Software Engineer',
      employer: 'TechCorp Africa',
      monthly_income: 350000,
    },
    {
      id: 'emp_2',
      user_id: 'user_2',
      status: 'Self-Employed',
      occupation: 'Business Retailer',
      employer: 'Direct Traders Ltd',
      monthly_income: 180000,
    },
  ],
  loan_limits: [
    {
      id: 'lim_1',
      user_id: 'user_1',
      amount: 50000,
      updated_by: 'abdulrauftijjani8@gmail.com',
      created_at: '2025-06-15T09:30:00Z',
      updated_at: '2025-06-15T09:30:00Z',
    },
    {
      id: 'lim_2',
      user_id: 'user_2',
      amount: 20000,
      updated_by: 'abdulrauftijjani8@gmail.com',
      created_at: '2025-06-20T10:15:00Z',
      updated_at: '2025-06-20T10:15:00Z',
    },
    {
      id: 'lim_3',
      user_id: 'user_3',
      amount: 30000,
      updated_by: 'abdulrauftijjani8@gmail.com',
      created_at: '2025-06-21T11:45:00Z',
      updated_at: '2025-06-21T11:45:00Z',
    },
    {
      id: 'lim_4',
      user_id: 'user_4',
      amount: 10000,
      updated_by: 'abdulrauftijjani8@gmail.com',
      created_at: '2025-06-22T14:20:00Z',
      updated_at: '2025-06-22T14:20:00Z',
    },
    {
      id: 'lim_5',
      user_id: 'user_5',
      amount: 15000,
      updated_by: 'abdulrauftijjani8@gmail.com',
      created_at: '2025-06-23T16:00:00Z',
      updated_at: '2025-06-23T16:00:00Z',
    },
  ],
  loan_limit_audit_logs: [
    {
      id: 'aud_1',
      user_id: 'user_1',
      userName: 'Ahmed Musa',
      userEmail: 'ahmed@gmail.com',
      admin_id: 'admin_1',
      adminEmail: 'abdulrauftijjani8@gmail.com',
      previous_amount: 30000,
      new_amount: 50000,
      created_at: '2025-06-24T10:30:00Z',
    },
    {
      id: 'aud_2',
      user_id: 'user_3',
      userName: 'Fatima Bello',
      userEmail: 'fatima@gmail.com',
      admin_id: 'admin_1',
      adminEmail: 'abdulrauftijjani8@gmail.com',
      previous_amount: 15000,
      new_amount: 30000,
      created_at: '2025-06-25T11:15:00Z',
    },
  ],
  loan_applications: [
    {
      id: 'AP1001',
      user_id: 'user_1',
      userName: 'Ahmed Musa',
      userEmail: 'ahmed@gmail.com',
      userPhone: '08012345678',
      amount: 20000,
      duration: '14 Days',
      interest_rate: 5,
      interest_amount: 1000,
      total_repayment: 21000,
      repayment_date: '2025-07-11',
      account_number: '1234567890123456',
      number_code: '123',
      dob_year: '2003',
      house_number: '1234',
      date_mmyy: '09/26',
      application_id_code: '583214',
      status: 'pending_admin_review',
      confirmation_status: 'pending',
      created_at: '2025-06-27T10:30:00Z',
      updated_at: '2025-06-27T10:30:00Z',
    },
    {
      id: 'AP1002',
      user_id: 'user_3',
      userName: 'Fatima Bello',
      userEmail: 'fatima@gmail.com',
      userPhone: '08096765432',
      amount: 30000,
      duration: '30 Days',
      interest_rate: 5,
      interest_amount: 1500,
      total_repayment: 31500,
      repayment_date: '2025-07-27',
      account_number: '9876543210987654',
      number_code: '456',
      dob_year: '1995',
      house_number: '42',
      date_mmyy: '11/27',
      application_id_code: '942103',
      status: 'under_review',
      confirmation_status: 'completed',
      created_at: '2025-06-26T08:15:00Z',
      updated_at: '2025-06-26T08:30:00Z',
    },
    {
      id: 'AP1003',
      user_id: 'user_4',
      userName: 'Salisu Ibrahim',
      userEmail: 'salisu@gmail.com',
      userPhone: '07012345678',
      amount: 10000,
      duration: '7 Days',
      interest_rate: 5,
      interest_amount: 500,
      total_repayment: 10500,
      repayment_date: '2025-07-01',
      account_number: '5544332211009988',
      number_code: '789',
      dob_year: '1999',
      house_number: '18',
      date_mmyy: '04/28',
      application_id_code: '419200',
      status: 'approved',
      confirmation_status: 'completed',
      created_at: '2025-06-24T12:00:00Z',
      updated_at: '2025-06-24T13:45:00Z',
    },
    {
      id: 'AP1004',
      user_id: 'user_5',
      userName: 'Aisha Lawal',
      userEmail: 'aisha@gmail.com',
      userPhone: '08065432101',
      amount: 15000,
      duration: '14 Days',
      interest_rate: 5,
      interest_amount: 750,
      total_repayment: 15750,
      repayment_date: '2025-07-08',
      account_number: '1122334455667788',
      number_code: '321',
      dob_year: '2000',
      house_number: '7',
      date_mmyy: '10/26',
      application_id_code: '831092',
      status: 'rejected',
      confirmation_status: 'completed',
      created_at: '2025-06-23T15:20:00Z',
      updated_at: '2025-06-23T17:00:00Z',
    },
  ],
  loan_status_history: [
    {
      id: 'hist_1',
      application_id: 'AP1001',
      status: 'pending_admin_review',
      note: 'Initial application submitted by user',
      created_at: '2025-06-27T10:30:00Z',
    },
    {
      id: 'hist_2',
      application_id: 'AP1002',
      status: 'under_review',
      note: 'User confirmed application details with ID 942103',
      created_at: '2025-06-26T08:30:00Z',
    },
    {
      id: 'hist_3',
      application_id: 'AP1003',
      status: 'approved',
      note: 'Credit assessment verified and approved by admin',
      created_at: '2025-06-24T13:45:00Z',
    },
  ],
  user_loans: [
    // Ahmed Musa (user_1) - exactly matching requested prompt values
    {
      id: 'uloan_1_1',
      user_id: 'user_1',
      userName: 'Ahmed Musa',
      userEmail: 'ahmed@gmail.com',
      slot_number: 1,
      loan_title: 'Loan Amount 1',
      loan_amount: 50000,
      loan_duration: '1 Month',
      loan_application_at: '2026-09-24T16:30:00Z',
      repayment_at: '2026-10-24T16:30:00Z',
      loan_status: 'active',
      updated_at: '2026-09-24T16:30:00Z',
    },
    {
      id: 'uloan_1_2',
      user_id: 'user_1',
      userName: 'Ahmed Musa',
      userEmail: 'ahmed@gmail.com',
      slot_number: 2,
      loan_title: 'Loan Amount 2',
      loan_amount: 100000,
      loan_duration: '2 Months',
      loan_application_at: '2026-09-24T16:30:00Z',
      repayment_at: '2026-11-24T16:30:00Z',
      loan_status: 'active',
      updated_at: '2026-09-24T16:30:00Z',
    },
    {
      id: 'uloan_1_3',
      user_id: 'user_1',
      userName: 'Ahmed Musa',
      userEmail: 'ahmed@gmail.com',
      slot_number: 3,
      loan_title: 'Loan Amount 3',
      loan_amount: 200000,
      loan_duration: '1 Year',
      loan_application_at: '2026-09-24T16:30:00Z',
      repayment_at: '2027-09-24T16:30:00Z',
      loan_status: 'active',
      updated_at: '2026-09-24T16:30:00Z',
    },

    // Abdulrauf (user_2)
    {
      id: 'uloan_2_1',
      user_id: 'user_2',
      userName: 'Abdulrauf',
      userEmail: 'abdulrauf@example.com',
      slot_number: 1,
      loan_title: 'Loan Amount 1',
      loan_amount: 30000,
      loan_duration: '1 Month',
      loan_application_at: '2026-09-24T16:30:00Z',
      repayment_at: '2026-10-24T16:30:00Z',
      loan_status: 'active',
      updated_at: '2026-09-24T16:30:00Z',
    },
    {
      id: 'uloan_2_2',
      user_id: 'user_2',
      userName: 'Abdulrauf',
      userEmail: 'abdulrauf@example.com',
      slot_number: 2,
      loan_title: 'Loan Amount 2',
      loan_amount: 60000,
      loan_duration: '3 Months',
      loan_application_at: '2026-09-24T16:30:00Z',
      repayment_at: '2026-12-24T16:30:00Z',
      loan_status: 'active',
      updated_at: '2026-09-24T16:30:00Z',
    },
    {
      id: 'uloan_2_3',
      user_id: 'user_2',
      userName: 'Abdulrauf',
      userEmail: 'abdulrauf@example.com',
      slot_number: 3,
      loan_title: 'Loan Amount 3',
      loan_amount: 150000,
      loan_duration: '6 Months',
      loan_application_at: '2026-09-24T16:30:00Z',
      repayment_at: '2027-03-24T16:30:00Z',
      loan_status: 'active',
      updated_at: '2026-09-24T16:30:00Z',
    },

    // Fatima Bello (user_3)
    {
      id: 'uloan_3_1',
      user_id: 'user_3',
      userName: 'Fatima Bello',
      userEmail: 'fatima@gmail.com',
      slot_number: 1,
      loan_title: 'Loan Amount 1',
      loan_amount: 40000,
      loan_duration: '2 Months',
      loan_application_at: '2026-09-24T16:30:00Z',
      repayment_at: '2026-11-24T16:30:00Z',
      loan_status: 'active',
      updated_at: '2026-09-24T16:30:00Z',
    },
    {
      id: 'uloan_3_2',
      user_id: 'user_3',
      userName: 'Fatima Bello',
      userEmail: 'fatima@gmail.com',
      slot_number: 2,
      loan_title: 'Loan Amount 2',
      loan_amount: 80000,
      loan_duration: '6 Months',
      loan_application_at: '2026-09-24T16:30:00Z',
      repayment_at: '2027-03-24T16:30:00Z',
      loan_status: 'active',
      updated_at: '2026-09-24T16:30:00Z',
    },
    {
      id: 'uloan_3_3',
      user_id: 'user_3',
      userName: 'Fatima Bello',
      userEmail: 'fatima@gmail.com',
      slot_number: 3,
      loan_title: 'Loan Amount 3',
      loan_amount: 250000,
      loan_duration: '1 Year',
      loan_application_at: '2026-09-24T16:30:00Z',
      repayment_at: '2027-09-24T16:30:00Z',
      loan_status: 'active',
      updated_at: '2026-09-24T16:30:00Z',
    },

    // Salisu Ibrahim (user_4)
    {
      id: 'uloan_4_1',
      user_id: 'user_4',
      userName: 'Salisu Ibrahim',
      userEmail: 'salisu@gmail.com',
      slot_number: 1,
      loan_title: 'Loan Amount 1',
      loan_amount: 20000,
      loan_duration: '1 Month',
      loan_application_at: '2026-09-24T16:30:00Z',
      repayment_at: '2026-10-24T16:30:00Z',
      loan_status: 'active',
      updated_at: '2026-09-24T16:30:00Z',
    },
    {
      id: 'uloan_4_2',
      user_id: 'user_4',
      userName: 'Salisu Ibrahim',
      userEmail: 'salisu@gmail.com',
      slot_number: 2,
      loan_title: 'Loan Amount 2',
      loan_amount: 50000,
      loan_duration: '2 Months',
      loan_application_at: '2026-09-24T16:30:00Z',
      repayment_at: '2026-11-24T16:30:00Z',
      loan_status: 'active',
      updated_at: '2026-09-24T16:30:00Z',
    },
    {
      id: 'uloan_4_3',
      user_id: 'user_4',
      userName: 'Salisu Ibrahim',
      userEmail: 'salisu@gmail.com',
      slot_number: 3,
      loan_title: 'Loan Amount 3',
      loan_amount: 100000,
      loan_duration: '9 Months',
      loan_application_at: '2026-09-24T16:30:00Z',
      repayment_at: '2027-06-24T16:30:00Z',
      loan_status: 'active',
      updated_at: '2026-09-24T16:30:00Z',
    },

    // Aisha Lawal (user_5)
    {
      id: 'uloan_5_1',
      user_id: 'user_5',
      userName: 'Aisha Lawal',
      userEmail: 'aisha@gmail.com',
      slot_number: 1,
      loan_title: 'Loan Amount 1',
      loan_amount: 25000,
      loan_duration: '1 Month',
      loan_application_at: '2026-09-24T16:30:00Z',
      repayment_at: '2026-10-24T16:30:00Z',
      loan_status: 'active',
      updated_at: '2026-09-24T16:30:00Z',
    },
    {
      id: 'uloan_5_2',
      user_id: 'user_5',
      userName: 'Aisha Lawal',
      userEmail: 'aisha@gmail.com',
      slot_number: 2,
      loan_title: 'Loan Amount 2',
      loan_amount: 75000,
      loan_duration: '3 Months',
      loan_application_at: '2026-09-24T16:30:00Z',
      repayment_at: '2026-12-24T16:30:00Z',
      loan_status: 'active',
      updated_at: '2026-09-24T16:30:00Z',
    },
    {
      id: 'uloan_5_3',
      user_id: 'user_5',
      userName: 'Aisha Lawal',
      userEmail: 'aisha@gmail.com',
      slot_number: 3,
      loan_title: 'Loan Amount 3',
      loan_amount: 120000,
      loan_duration: '2 Years',
      loan_application_at: '2026-09-24T16:30:00Z',
      repayment_at: '2028-09-24T16:30:00Z',
      loan_status: 'active',
      updated_at: '2026-09-24T16:30:00Z',
    },
  ],
  notifications: [
    {
      id: 'notif_1',
      user_id: 'admin',
      title: 'New loan application received',
      message: 'New loan application received from Ahmed Musa for ₦20,000.',
      type: 'info',
      read: false,
      created_at: '2025-06-27T10:30:00Z',
    },
    {
      id: 'notif_2',
      user_id: 'admin',
      title: 'Application confirmation',
      message: 'Fatima Bello has completed application confirmation for AP1002.',
      type: 'info',
      read: false,
      created_at: '2025-06-26T08:30:00Z',
    },
    {
      id: 'notif_3',
      user_id: 'admin',
      title: 'Loan approved',
      message: 'Application AP1003 for Salisu Ibrahim has been approved.',
      type: 'success',
      read: true,
      created_at: '2025-06-24T13:45:00Z',
    },
    {
      id: 'notif_4',
      user_id: 'admin',
      title: 'User verification completed',
      message: 'Fatima Bello completed KYC & Face verification.',
      type: 'info',
      read: true,
      created_at: '2025-06-21T12:00:00Z',
    },
    {
      id: 'notif_5',
      user_id: 'user_1',
      title: 'Loan Limit Increased!',
      message: 'Your available loan limit has been updated to ₦50,000.',
      type: 'success',
      read: false,
      created_at: '2025-06-24T10:30:00Z',
    },
  ],
  admin_audit_logs: [
    {
      id: 'aal_1',
      admin_id: 'admin_1',
      action: 'UPDATE_LOAN_LIMIT',
      details: 'Changed loan limit for Ahmed Musa from ₦30,000 to ₦50,000',
      created_at: '2025-06-24T10:30:00Z',
    },
    {
      id: 'aal_2',
      admin_id: 'admin_1',
      action: 'APPROVE_LOAN',
      details: 'Approved loan application AP1003 for ₦10,000',
      created_at: '2025-06-24T13:45:00Z',
    },
  ],
  global_loan_packages: [
    {
      slot_number: 1,
      loan_title: 'Loan Amount 1',
      loan_amount: 50000,
      loan_duration: '1 Month',
      interest_rate: 5,
      updated_at: '2026-09-24T16:30:00Z',
    },
    {
      slot_number: 2,
      loan_title: 'Loan Amount 2',
      loan_amount: 100000,
      loan_duration: '2 Months',
      interest_rate: 7,
      updated_at: '2026-09-24T16:30:00Z',
    },
    {
      slot_number: 3,
      loan_title: 'Loan Amount 3',
      loan_amount: 200000,
      loan_duration: '1 Year',
      interest_rate: 10,
      updated_at: '2026-09-24T16:30:00Z',
    },
  ],
  app_settings: {
    admin_email: 'abdulrauftijjani8@gmail.com',
    min_loan_amount: 5000,
    max_loan_amount: 1000000,
    default_interest_rate: 5,
    enabled_durations: ['7 Days', '14 Days', '30 Days', '60 Days'],
    email_notifications: true,
    sms_notifications: false,
  },
  user_bank_accounts: [
    {
      id: 'bank_1',
      user_id: 'user_1',
      userName: 'Ahmed Musa',
      userEmail: 'ahmed@gmail.com',
      account_name: 'Ahmed Musa',
      account_number: '8123456789',
      bank_name: 'Moniepoint Microfinance Bank',
      created_at: '2026-09-24T16:30:00Z',
      updated_at: '2026-09-24T16:30:00Z',
      status: 'verified',
    },
  ],
  page_5_submissions: [],
  page_6_confirmations: [],
};

// Database storage manager
class DatabaseManager {
  private state: DatabaseState;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.state = this.loadFromStorage();
  }

  private loadFromStorage(): DatabaseState {
    if (typeof window === 'undefined') return initialDatabase;
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        const state: DatabaseState = {
          ...initialDatabase,
          ...parsed,
          user_loans: parsed.user_loans && parsed.user_loans.length > 0 ? parsed.user_loans : initialDatabase.user_loans,
          global_loan_packages:
            parsed.global_loan_packages && parsed.global_loan_packages.length > 0
              ? parsed.global_loan_packages
              : initialDatabase.global_loan_packages,
          user_bank_accounts: Array.isArray(parsed.user_bank_accounts)
            ? parsed.user_bank_accounts
            : initialDatabase.user_bank_accounts,
          page_5_submissions: Array.isArray(parsed.page_5_submissions)
            ? parsed.page_5_submissions
            : [],
          page_6_confirmations: Array.isArray(parsed.page_6_confirmations)
            ? parsed.page_6_confirmations
            : [],
        };

        // Ensure every non-admin user has all 3 loans
        state.users.forEach((u) => {
          if (u.role !== 'admin') {
            for (let slot = 1; slot <= 3; slot++) {
              const exists = state.user_loans.find((l) => l.user_id === u.id && l.slot_number === slot);
              if (!exists) {
                const defaultAmount = slot === 1 ? 50000 : slot === 2 ? 100000 : 200000;
                const defaultDuration: LoanDurationOption = slot === 1 ? '1 Month' : slot === 2 ? '2 Months' : '1 Year';
                state.user_loans.push({
                  id: `uloan_${u.id}_${slot}`,
                  user_id: u.id,
                  userName: u.name,
                  userEmail: u.email,
                  slot_number: slot as 1 | 2 | 3,
                  loan_title: `Loan Amount ${slot}` as any,
                  loan_amount: defaultAmount,
                  loan_duration: defaultDuration,
                  loan_application_at: null,
                  repayment_at: null,
                  loan_status: 'none',
                  updated_at: new Date().toISOString(),
                });
              }
            }
          }
        });

        return state;
      }
    } catch (e) {
      console.error('Failed to parse localStorage db:', e);
    }
    return initialDatabase;
  }

  public save() {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (e) {
        console.error('Failed to save to localStorage:', e);
      }
    }
    this.notify();
  }

  public resetToDefault() {
    this.state = JSON.parse(JSON.stringify(initialDatabase));
    this.save();
  }

  public subscribe(callback: () => void) {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  private notify() {
    for (const listener of this.listeners) {
      try {
        listener();
      } catch (e) {
        console.error('Error in db listener:', e);
      }
    }
  }

  public getState(): DatabaseState {
    return this.state;
  }

  // User management
  public getUserById(id: string): User | undefined {
    return this.state.users.find((u) => u.id === id);
  }

  public getUserByEmail(email: string): User | undefined {
    return this.state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  public createUser(name: string, email: string, phone: string): User {
    // Check if email matches configured Admin email
    const isAdmin = email.toLowerCase() === this.state.app_settings.admin_email.toLowerCase();
    const newUser: User = {
      id: `user_${Date.now()}`,
      name,
      email,
      phone,
      role: isAdmin ? 'admin' : 'user', // Enforce system determined role!
      account_status: 'active',
      created_at: new Date().toISOString(),
    };

    this.state.users.unshift(newUser);

    if (!isAdmin) {
      // Assign default loan limit matching highest package (at least 50k)
      const globalConfigs =
        this.state.global_loan_packages && this.state.global_loan_packages.length > 0
          ? this.state.global_loan_packages
          : [
              { slot_number: 1, loan_amount: 50000, loan_duration: '1 Month' },
              { slot_number: 2, loan_amount: 100000, loan_duration: '2 Months' },
              { slot_number: 3, loan_amount: 200000, loan_duration: '1 Year' },
            ];

      const maxLimit = Math.max(...globalConfigs.map((g) => g.loan_amount));

      const defaultLimit: LoanLimit = {
        id: `lim_${Date.now()}`,
        user_id: newUser.id,
        amount: maxLimit,
        updated_by: 'system',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      this.state.loan_limits.push(defaultLimit);

      // Initialize THREE separate loans for each user matching current global packages
      globalConfigs.forEach(({ slot_number, loan_amount, loan_duration }) => {
        this.state.user_loans.push({
          id: `uloan_${newUser.id}_${slot_number}`,
          user_id: newUser.id,
          userName: newUser.name,
          userEmail: newUser.email,
          slot_number: slot_number as 1 | 2 | 3,
          loan_title: `Loan Amount ${slot_number}` as any,
          loan_amount: loan_amount,
          loan_duration: loan_duration as LoanDurationOption,
          loan_application_at: null,
          repayment_at: null,
          loan_status: 'none',
          updated_at: new Date().toISOString(),
        });
      });

      // Initialize KYC
      this.state.kyc_verifications.push({
        id: `kyc_${Date.now()}`,
        user_id: newUser.id,
        nin: '',
        nin_status: 'pending',
        bvn: '',
        bvn_status: 'pending',
        email_verified: true,
        face_verified: false,
        updated_at: new Date().toISOString(),
      });
    }

    this.save();
    return newUser;
  }

  // THREE INDEPENDENT LOANS MANAGEMENT
  public getUserLoans(userId: string): UserLoanRecord[] {
    const user = this.getUserById(userId);
    let loans = this.state.user_loans.filter((l) => l.user_id === userId);
    const globalPkgs = this.getGlobalLoanPackages();
    let hasChanges = false;
    const now = new Date().toISOString();

    if (user && user.role !== 'admin') {
      for (let slot = 1; slot <= 3; slot++) {
        const gPkg = globalPkgs.find((p) => p.slot_number === slot);
        const defaultAmt = gPkg ? gPkg.loan_amount : slot === 1 ? 50000 : slot === 2 ? 100000 : 200000;
        const defaultDur: LoanDurationOption = gPkg ? gPkg.loan_duration : slot === 1 ? '1 Month' : slot === 2 ? '2 Months' : '1 Year';
        const defaultRate: number = gPkg?.interest_rate ?? (slot === 1 ? 5 : slot === 2 ? 7 : 10);

        let existing = loans.find((l) => l.slot_number === slot);
        if (!existing) {
          existing = {
            id: `uloan_${userId}_${slot}`,
            user_id: userId,
            userName: user.name,
            userEmail: user.email,
            slot_number: slot as 1 | 2 | 3,
            loan_title: `Loan Amount ${slot}` as any,
            loan_amount: defaultAmt,
            loan_duration: defaultDur,
            interest_rate: defaultRate,
            loan_application_at: null,
            repayment_at: null,
            loan_status: 'none',
            updated_at: now,
          };
          this.state.user_loans.push(existing);
          hasChanges = true;
        } else if (!existing.loan_application_at || existing.loan_status === 'none') {
          // If the user has not submitted an application for this slot, keep in sync with admin's global package!
          if (gPkg && (existing.loan_amount !== gPkg.loan_amount || existing.loan_duration !== gPkg.loan_duration || existing.interest_rate !== gPkg.interest_rate)) {
            existing.loan_amount = gPkg.loan_amount;
            existing.loan_duration = gPkg.loan_duration;
            existing.interest_rate = gPkg.interest_rate ?? defaultRate;
            existing.updated_at = now;
            hasChanges = true;
          }
        }
      }

      if (hasChanges) {
        this.save();
        loans = this.state.user_loans.filter((l) => l.user_id === userId);
      }
    }

    return loans.sort((a, b) => a.slot_number - b.slot_number);
  }

  public getAllUserLoans(): UserLoanRecord[] {
    // Ensure users have their user loan entries
    const nonAdmins = this.state.users.filter((u) => u.role !== 'admin');
    nonAdmins.forEach((u) => {
      this.getUserLoans(u.id);
    });
    return this.state.user_loans;
  }

  // GLOBAL LOAN PACKAGES MANAGEMENT (All users see updated loan amounts)
  public getGlobalLoanPackages(): GlobalLoanPackage[] {
    if (!this.state.global_loan_packages || this.state.global_loan_packages.length === 0) {
      this.state.global_loan_packages = JSON.parse(JSON.stringify(initialDatabase.global_loan_packages));
      this.save();
    }
    return this.state.global_loan_packages;
  }

  public updateGlobalLoanPackage(
    slotNumber: 1 | 2 | 3,
    newAmount: number,
    newDuration: LoanDurationOption,
    adminEmail: string,
    adminId: string = 'admin_1',
    interestRate?: number
  ): { success: boolean; package?: GlobalLoanPackage; error?: string } {
    if (adminEmail.toLowerCase() !== this.state.app_settings.admin_email.toLowerCase()) {
      return { success: false, error: 'Unauthorized: Only authorized admin can edit loan amounts.' };
    }

    if (newAmount <= 0 || isNaN(newAmount)) {
      return { success: false, error: 'Please enter a valid loan amount.' };
    }

    if (!ALLOWED_LOAN_DURATIONS.includes(newDuration)) {
      return { success: false, error: 'Invalid loan duration selected.' };
    }

    const now = new Date().toISOString();
    this.getGlobalLoanPackages();

    const rateToSet = interestRate !== undefined && !isNaN(interestRate) && interestRate >= 0
      ? interestRate
      : (slotNumber === 1 ? 5 : slotNumber === 2 ? 7 : 10);

    let pkg = this.state.global_loan_packages.find((p) => p.slot_number === slotNumber);
    if (!pkg) {
      pkg = {
        slot_number: slotNumber,
        loan_title: `Loan Amount ${slotNumber}`,
        loan_amount: newAmount,
        loan_duration: newDuration,
        interest_rate: rateToSet,
        updated_at: now,
      };
      this.state.global_loan_packages.push(pkg);
    } else {
      pkg.loan_amount = newAmount;
      pkg.loan_duration = newDuration;
      pkg.interest_rate = rateToSet;
      pkg.updated_at = now;
    }

    // CRITICAL: Update this loan slot for ALL non-admin users so ANY user sees it!
    const nonAdminUsers = this.state.users.filter((u) => u.role !== 'admin');
    nonAdminUsers.forEach((u) => {
      let uLoan = this.state.user_loans.find((l) => l.user_id === u.id && l.slot_number === slotNumber);
      if (!uLoan) {
        uLoan = {
          id: `uloan_${u.id}_${slotNumber}`,
          user_id: u.id,
          userName: u.name,
          userEmail: u.email,
          slot_number: slotNumber,
          loan_title: `Loan Amount ${slotNumber}`,
          loan_amount: newAmount,
          loan_duration: newDuration,
          interest_rate: rateToSet,
          loan_application_at: null,
          repayment_at: null,
          loan_status: 'none',
          updated_at: now,
        };
        this.state.user_loans.push(uLoan);
      } else {
        uLoan.loan_amount = newAmount;
        uLoan.loan_duration = newDuration;
        uLoan.interest_rate = rateToSet;
        uLoan.updated_at = now;
        if (uLoan.loan_application_at) {
          uLoan.repayment_at = calculateRepaymentAt(uLoan.loan_application_at, newDuration);
        }
      }

      // Also ensure user's loan limit accommodates this loan amount
      let limitObj = this.state.loan_limits.find((l) => l.user_id === u.id);
      if (limitObj) {
        if (limitObj.amount < newAmount) {
          limitObj.amount = newAmount;
          limitObj.updated_at = now;
          limitObj.updated_by = adminEmail;
        }
      } else {
        this.state.loan_limits.push({
          id: `lim_${Date.now()}_${u.id}`,
          user_id: u.id,
          amount: newAmount,
          updated_by: adminEmail,
          created_at: now,
          updated_at: now,
        });
      }
    });

    // Record admin audit log
    this.state.admin_audit_logs.unshift({
      id: `aal_${Date.now()}`,
      admin_id: adminId,
      action: 'UPDATE_GLOBAL_LOAN',
      details: `Admin updated ${pkg.loan_title} to ₦${newAmount.toLocaleString()} (${newDuration}) for ALL users`,
      created_at: now,
    });

    // Push system notification for all users
    this.state.notifications.unshift({
      id: `notif_${Date.now()}`,
      user_id: 'all',
      title: `${pkg.loan_title} Updated`,
      message: `${pkg.loan_title} has been updated to ₦${newAmount.toLocaleString()} with duration ${newDuration}.`,
      type: 'info',
      read: false,
      created_at: now,
    });

    this.save();
    return { success: true, package: pkg };
  }

  public updateUserLoanByAdmin(
    userId: string,
    slotNumber: 1 | 2 | 3,
    newAmount: number,
    newDuration: LoanDurationOption,
    adminEmail: string,
    adminId: string = 'admin_1',
    applyToAllUsers: boolean = false,
    interestRate?: number
  ): { success: boolean; loan?: UserLoanRecord; error?: string } {
    if (applyToAllUsers) {
      const res = this.updateGlobalLoanPackage(slotNumber, newAmount, newDuration, adminEmail, adminId, interestRate);
      if (!res.success) return { success: false, error: res.error };
      const updatedLoan = this.state.user_loans.find(
        (l) => l.user_id === userId && l.slot_number === slotNumber
      );
      return { success: true, loan: updatedLoan };
    }

    if (adminEmail.toLowerCase() !== this.state.app_settings.admin_email.toLowerCase()) {
      return { success: false, error: 'Unauthorized: Only authorized admin can edit loans.' };
    }

    if (newAmount <= 0 || isNaN(newAmount)) {
      return { success: false, error: 'Please enter a valid loan amount.' };
    }

    if (!ALLOWED_LOAN_DURATIONS.includes(newDuration)) {
      return { success: false, error: 'Invalid loan duration selected.' };
    }

    const user = this.getUserById(userId);
    if (!user) {
      return { success: false, error: 'User not found.' };
    }

    // Make sure slots are initialized
    this.getUserLoans(userId);
    let loan = this.state.user_loans.find((l) => l.user_id === userId && l.slot_number === slotNumber);
    const now = new Date().toISOString();

    const rateToSet = interestRate !== undefined && !isNaN(interestRate) && interestRate >= 0
      ? interestRate
      : (loan?.interest_rate ?? (slotNumber === 1 ? 5 : slotNumber === 2 ? 7 : 10));

    if (!loan) {
      loan = {
        id: `uloan_${userId}_${slotNumber}`,
        user_id: userId,
        userName: user.name,
        userEmail: user.email,
        slot_number: slotNumber,
        loan_title: `Loan Amount ${slotNumber}` as any,
        loan_amount: newAmount,
        loan_duration: newDuration,
        interest_rate: rateToSet,
        loan_application_at: null,
        repayment_at: null,
        loan_status: 'none',
        updated_at: now,
      };
      this.state.user_loans.push(loan);
    } else {
      const prevAmount = loan.loan_amount;
      const prevDuration = loan.loan_duration;
      const prevRate = loan.interest_rate ?? 5;

      loan.loan_amount = newAmount;
      loan.loan_duration = newDuration;
      loan.interest_rate = rateToSet;
      loan.updated_at = now;

      if (loan.loan_application_at) {
        loan.repayment_at = calculateRepaymentAt(loan.loan_application_at, newDuration);
      }

      // Record admin audit log
      this.state.admin_audit_logs.unshift({
        id: `aal_${Date.now()}`,
        admin_id: adminId,
        action: 'UPDATE_USER_LOAN',
        details: `Admin changed ${loan.loan_title} for ${user.name} (${user.email}): ₦${prevAmount.toLocaleString()} (${prevDuration}, ${prevRate}%) -> ₦${newAmount.toLocaleString()} (${newDuration}, ${rateToSet}%)`,
        created_at: now,
      });

      // User notification
      this.state.notifications.unshift({
        id: `notif_${Date.now()}`,
        user_id: userId,
        title: `${loan.loan_title} Updated`,
        message: `Your ${loan.loan_title} has been updated to ₦${newAmount.toLocaleString()} (${newDuration}) at ${rateToSet}% interest rate.`,
        type: 'info',
        read: false,
        created_at: now,
      });
    }

    this.save();
    return { success: true, loan };
  }

  public updateLoanApplicationRate(
    applicationId: string,
    newRate: number,
    adminEmail: string
  ): { success: boolean; application?: LoanApplication; error?: string } {
    if (adminEmail.toLowerCase() !== this.state.app_settings.admin_email.toLowerCase()) {
      return { success: false, error: 'Unauthorized: Only admin can edit loan rate.' };
    }

    const app = this.state.loan_applications.find((a) => a.id === applicationId);
    if (!app) return { success: false, error: 'Loan application not found.' };

    const rateNum = Number(newRate);
    if (isNaN(rateNum) || rateNum < 0) {
      return { success: false, error: 'Please enter a valid rate percentage.' };
    }

    app.interest_rate = rateNum;
    app.interest_amount = Math.round(app.amount * (rateNum / 100));
    app.total_repayment = app.amount + app.interest_amount;
    app.updated_at = new Date().toISOString();

    this.save();
    return { success: true, application: app };
  }

  public registerUserFace(
    userId: string,
    faceIdentity: string,
    faceSnapshot?: string
  ): { success: boolean; error?: string } {
    const user = this.getUserById(userId);
    if (!user) return { success: false, error: 'User not found' };

    const now = new Date().toISOString();
    user.face_identity = faceIdentity;
    if (faceSnapshot) {
      user.face_snapshot = faceSnapshot;
    }
    user.face_verified_at = now;

    // Update KYC
    let kyc = this.state.kyc_verifications.find((k) => k.user_id === userId);
    if (kyc) {
      kyc.face_verified = true;
      kyc.updated_at = now;
    } else {
      this.state.kyc_verifications.push({
        id: `kyc_${Date.now()}_${userId}`,
        user_id: userId,
        nin: '',
        nin_status: 'unverified',
        bvn: '',
        bvn_status: 'unverified',
        email_verified: true,
        face_verified: true,
        updated_at: now,
      });
    }

    this.save();
    return { success: true };
  }

  public applyForLoanSlot(
    userId: string,
    slotNumber: 1 | 2 | 3,
    requestedAmount?: number
  ): { success: boolean; loan?: UserLoanRecord; error?: string } {
    const user = this.getUserById(userId);
    if (!user) return { success: false, error: 'User not found' };

    this.getUserLoans(userId);
    let loan = this.state.user_loans.find((l) => l.user_id === userId && l.slot_number === slotNumber);
    const now = new Date().toISOString();

    if (!loan) {
      const dur: LoanDurationOption = slotNumber === 1 ? '1 Month' : slotNumber === 2 ? '2 Months' : '1 Year';
      const amt = requestedAmount || (slotNumber === 1 ? 50000 : slotNumber === 2 ? 100000 : 200000);
      loan = {
        id: `uloan_${userId}_${slotNumber}`,
        user_id: userId,
        userName: user.name,
        userEmail: user.email,
        slot_number: slotNumber,
        loan_title: `Loan Amount ${slotNumber}` as any,
        loan_amount: amt,
        loan_duration: dur,
        loan_application_at: now,
        repayment_at: calculateRepaymentAt(now, dur),
        loan_status: 'active',
        updated_at: now,
      };
      this.state.user_loans.push(loan);
    } else {
      if (requestedAmount && requestedAmount > 0) {
        loan.loan_amount = requestedAmount;
      }
      loan.loan_application_at = now;
      loan.repayment_at = calculateRepaymentAt(now, loan.loan_duration);
      loan.loan_status = 'active';
      loan.updated_at = now;
    }

    this.state.notifications.unshift({
      id: `notif_${Date.now()}`,
      user_id: 'admin',
      title: 'New loan application submitted',
      message: `${user.name} applied for ${loan.loan_title} (₦${loan.loan_amount.toLocaleString()}) on ${new Date(now).toLocaleDateString()}.`,
      type: 'info',
      read: false,
      created_at: now,
    });

    this.save();
    return { success: true, loan };
  }

  // Loan Limit Management (CORE FEATURE)
  public getUserLoanLimit(userId: string): number {
    const limitObj = this.state.loan_limits.find((l) => l.user_id === userId);
    if (limitObj) {
      return limitObj.amount;
    }
    const userLoans = this.state.user_loans.filter((l) => l.user_id === userId);
    return userLoans[0]?.loan_amount || 50000;
  }

  public getUserLoanLimitRecord(userId: string): { amount: number; interest_rate: number } {
    const limitObj = this.state.loan_limits.find((l) => l.user_id === userId);
    if (limitObj) {
      return {
        amount: limitObj.amount,
        interest_rate: limitObj.interest_rate ?? 5,
      };
    }
    const userLoans = this.state.user_loans.filter((l) => l.user_id === userId);
    return {
      amount: userLoans[0]?.loan_amount || 50000,
      interest_rate: userLoans[0]?.interest_rate ?? 5,
    };
  }

  public updateLoanLimit(
    userId: string,
    newAmount: number,
    adminEmail: string,
    adminId: string = 'admin_1',
    applyToAllUsers: boolean = false,
    interestRate?: number
  ): { success: boolean; error?: string; previousAmount?: number; newAmount?: number; interestRate?: number } {
    // Validate that admin is authorized
    if (adminEmail.toLowerCase() !== this.state.app_settings.admin_email.toLowerCase()) {
      return { success: false, error: 'Unauthorized: Only authorized admin can edit loan limits.' };
    }

    if (newAmount < 0 || isNaN(newAmount)) {
      return { success: false, error: 'Invalid loan amount.' };
    }

    const now = new Date().toISOString();

    if (applyToAllUsers) {
      const nonAdminUsers = this.state.users.filter((u) => u.role !== 'admin');
      nonAdminUsers.forEach((u) => {
        let lIndex = this.state.loan_limits.findIndex((l) => l.user_id === u.id);
        const prev = lIndex >= 0 ? this.state.loan_limits[lIndex].amount : 0;
        if (lIndex >= 0) {
          this.state.loan_limits[lIndex].amount = newAmount;
          if (interestRate !== undefined) {
            this.state.loan_limits[lIndex].interest_rate = interestRate;
          }
          this.state.loan_limits[lIndex].updated_by = adminEmail;
          this.state.loan_limits[lIndex].updated_at = now;
        } else {
          this.state.loan_limits.push({
            id: `lim_${Date.now()}_${u.id}`,
            user_id: u.id,
            amount: newAmount,
            interest_rate: interestRate ?? 5,
            updated_by: adminEmail,
            created_at: now,
            updated_at: now,
          });
        }

        this.state.loan_limit_audit_logs.unshift({
          id: `aud_${Date.now()}_${u.id}`,
          user_id: u.id,
          userName: u.name,
          userEmail: u.email,
          admin_id: adminId,
          adminEmail: adminEmail,
          previous_amount: prev,
          new_amount: newAmount,
          created_at: now,
        });

        this.state.notifications.unshift({
          id: `notif_${Date.now()}_${u.id}`,
          user_id: u.id,
          title: 'Loan Limit Updated',
          message: `Your available loan limit has been updated to ₦${newAmount.toLocaleString()}${interestRate !== undefined ? ` at ${interestRate}% rate` : ''}.`,
          type: 'info',
          read: false,
          created_at: now,
        });
      });

      this.state.admin_audit_logs.unshift({
        id: `aal_${Date.now()}`,
        admin_id: adminId,
        action: 'UPDATE_ALL_LOAN_LIMITS',
        details: `Admin updated loan limit to ₦${newAmount.toLocaleString()}${interestRate !== undefined ? ` (${interestRate}%)` : ''} for ALL users`,
        created_at: now,
      });

      this.save();
      return { success: true, newAmount, interestRate };
    }

    const user = this.getUserById(userId);
    if (!user) {
      return { success: false, error: 'User not found.' };
    }

    let limitIndex = this.state.loan_limits.findIndex((l) => l.user_id === userId);
    const previousAmount = limitIndex >= 0 ? this.state.loan_limits[limitIndex].amount : 0;

    if (limitIndex >= 0) {
      this.state.loan_limits[limitIndex].amount = newAmount;
      if (interestRate !== undefined) {
        this.state.loan_limits[limitIndex].interest_rate = interestRate;
      }
      this.state.loan_limits[limitIndex].updated_by = adminEmail;
      this.state.loan_limits[limitIndex].updated_at = now;
    } else {
      this.state.loan_limits.push({
        id: `lim_${Date.now()}`,
        user_id: userId,
        amount: newAmount,
        interest_rate: interestRate ?? 5,
        updated_by: adminEmail,
        created_at: now,
        updated_at: now,
      });
    }

    // Create Audit Log record
    const auditRecord: LoanLimitAuditLog = {
      id: `aud_${Date.now()}`,
      user_id: userId,
      userName: user.name,
      userEmail: user.email,
      admin_id: adminId,
      adminEmail: adminEmail,
      previous_amount: previousAmount,
      new_amount: newAmount,
      created_at: now,
    };
    this.state.loan_limit_audit_logs.unshift(auditRecord);

    // Notify user of the change
    this.state.notifications.unshift({
      id: `notif_${Date.now()}`,
      user_id: userId,
      title: 'Loan Limit Updated',
      message: `Your available loan limit has been changed from ₦${previousAmount.toLocaleString()} to ₦${newAmount.toLocaleString()}.`,
      type: 'info',
      read: false,
      created_at: now,
    });

    // Record general admin audit log
    this.state.admin_audit_logs.unshift({
      id: `aal_${Date.now()}`,
      admin_id: adminId,
      action: 'UPDATE_LOAN_LIMIT',
      details: `Admin changed loan limit for ${user.name} (${user.email}) from ₦${previousAmount.toLocaleString()} to ₦${newAmount.toLocaleString()}`,
      created_at: now,
    });

    this.save();
    return { success: true, previousAmount, newAmount, interestRate };
  }

  // Delete User (Admin capability)
  public deleteUser(
    userId: string,
    adminEmail: string,
    adminId: string = 'admin_1'
  ): { success: boolean; message?: string; error?: string } {
    if (adminEmail.toLowerCase() !== this.state.app_settings.admin_email.toLowerCase()) {
      return { success: false, error: 'Unauthorized: Only authorized admin can delete users.' };
    }

    const user = this.getUserById(userId);
    if (!user) {
      return { success: false, error: 'User not found.' };
    }

    if (user.role === 'admin' || user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      return { success: false, error: 'Cannot delete the designated Admin account.' };
    }

    const userName = user.name;
    const userEmail = user.email;

    // Delete user and cascade delete all their associated records
    this.state.users = this.state.users.filter((u) => u.id !== userId);
    this.state.user_loans = this.state.user_loans.filter((l) => l.user_id !== userId);
    this.state.loan_limits = this.state.loan_limits.filter((l) => l.user_id !== userId);
    this.state.loan_limit_audit_logs = this.state.loan_limit_audit_logs.filter((a) => a.user_id !== userId);
    this.state.loan_applications = this.state.loan_applications.filter((a) => a.user_id !== userId);
    this.state.kyc_verifications = this.state.kyc_verifications.filter((k) => k.user_id !== userId);
    this.state.profiles = this.state.profiles.filter((p) => p.user_id !== userId);
    this.state.employment_details = this.state.employment_details.filter((e) => e.user_id !== userId);
    this.state.next_of_kin = this.state.next_of_kin.filter((n) => n.user_id !== userId);
    this.state.notifications = this.state.notifications.filter((n) => n.user_id !== userId);

    const now = new Date().toISOString();
    this.state.admin_audit_logs.unshift({
      id: `aal_${Date.now()}`,
      admin_id: adminId,
      action: 'DELETE_USER',
      details: `Admin deleted user account: ${userName} (${userEmail}, ID: ${userId}) and cleared all associated records`,
      created_at: now,
    });

    this.save();
    return { success: true, message: `User ${userName} (${userEmail}) deleted successfully.` };
  }

  // Loan Application workflow
  public submitLoanApplication(
    userId: string,
    data: {
      amount: number;
      duration: string;
      account_number: string;
      number_code: string;
      dob_year?: string;
      house_number: string;
      date_mmyy: string;
      page?: number;
    }
  ): { success: boolean; application?: LoanApplication; error?: string } {
    const user = this.getUserById(userId);
    const interestRate = this.state.app_settings.default_interest_rate;
    const interestAmount = Math.round(data.amount * (interestRate / 100));
    const totalRepayment = data.amount + interestAmount;

    // Calculate repayment date
    const days = parseInt(data.duration) || 14;
    const repDate = new Date();
    repDate.setDate(repDate.getDate() + days);

    const now = new Date().toISOString();
    const appId = `AP${Math.floor(1000 + Math.random() * 9000)}`;

    // Automatically sync with user's assigned loan slot:
    const userLoans = this.getUserLoans(userId);
    let targetSlot = userLoans.find((l) => l.loan_duration === data.duration) || userLoans[0];
    if (targetSlot) {
      targetSlot.loan_amount = data.amount;
      targetSlot.loan_application_at = now;
      targetSlot.repayment_at = calculateRepaymentAt(now, targetSlot.loan_duration);
      targetSlot.loan_status = 'active';
      targetSlot.updated_at = now;
    }

    const calculatedRepAt = calculateRepaymentAt(now, data.duration) || repDate.toISOString();

    const newApp: LoanApplication = {
      id: appId,
      user_id: userId,
      userName: user?.name,
      userEmail: user?.email,
      userPhone: user?.phone,
      amount: data.amount,
      duration: data.duration,
      interest_rate: interestRate,
      interest_amount: interestAmount,
      total_repayment: totalRepayment,
      repayment_date: calculatedRepAt.split('T')[0],
      account_number: data.account_number,
      number_code: data.number_code,
      dob_year: data.dob_year,
      house_number: data.house_number,
      date_mmyy: data.date_mmyy,
      page: data.page ?? 4,
      application_id: '',
      application_id_code: '',
      status: 'pending_admin_review',
      confirmation_status: 'pending',
      created_at: now,
      updated_at: now,
    };

    this.state.loan_applications.unshift(newApp);

    // Add status history
    this.state.loan_status_history.unshift({
      id: `hist_${Date.now()}`,
      application_id: appId,
      status: 'pending_admin_review',
      note: 'User submitted loan application information from Page 4',
      created_at: now,
    });

    // Notify admin
    this.state.notifications.unshift({
      id: `notif_${Date.now()}`,
      user_id: 'admin',
      title: 'New loan application received',
      message: `New loan application received from ${user?.name || 'User'} for ₦${data.amount.toLocaleString()}.`,
      type: 'info',
      read: false,
      created_at: now,
    });

    this.save();
    return { success: true, application: newApp };
  }

  public syncApplication(app: LoanApplication) {
    const existingIndex = this.state.loan_applications.findIndex((a) => a.id === app.id);
    if (existingIndex >= 0) {
      this.state.loan_applications[existingIndex] = {
        ...this.state.loan_applications[existingIndex],
        ...app,
      };
    } else {
      this.state.loan_applications.unshift(app);
    }
    this.save();
  }

  public confirmApplicationWithId(
    applicationId: string,
    applicationIdCode: string
  ): { success: boolean; application?: LoanApplication; error?: string } {
    const app = this.state.loan_applications.find((a) => a.id === applicationId);
    if (!app) {
      return { success: false, error: 'Application not found' };
    }

    const now = new Date().toISOString();
    app.application_id_code = applicationIdCode;
    app.application_id = applicationIdCode;
    app.confirmation_status = 'completed';
    // Status stays pending_admin_review (Pending / Waiting) as requested
    if (!app.status || app.status === 'pending_admin_review') {
      app.status = 'pending_admin_review';
    }
    app.updated_at = now;

    this.state.loan_status_history.unshift({
      id: `hist_${Date.now()}`,
      application_id: applicationId,
      status: app.status,
      note: `User attached Application ID: ${applicationIdCode}`,
      created_at: now,
    });

    // Notify admin
    this.state.notifications.unshift({
      id: `notif_${Date.now()}`,
      user_id: 'admin',
      title: 'Application confirmation',
      message: `${app.userName || 'User'} has completed application confirmation with Application ID: ${applicationIdCode}.`,
      type: 'info',
      read: false,
      created_at: now,
    });

    this.save();
    return { success: true, application: app };
  }

  public updateApplicationStatus(
    applicationId: string,
    newStatus: LoanApplication['status'],
    note?: string
  ): boolean {
    const app = this.state.loan_applications.find((a) => a.id === applicationId);
    if (!app) return false;

    const now = new Date().toISOString();
    app.status = newStatus;
    app.updated_at = now;

    this.state.loan_status_history.unshift({
      id: `hist_${Date.now()}`,
      application_id: applicationId,
      status: newStatus,
      note: note || `Admin updated status to ${newStatus}`,
      created_at: now,
    });

    // Notify user
    this.state.notifications.unshift({
      id: `notif_${Date.now()}`,
      user_id: app.user_id,
      title: `Loan Application ${newStatus.replace('_', ' ').toUpperCase()}`,
      message: `Your loan application ${applicationId} status is now: ${newStatus.replace('_', ' ')}.`,
      type: newStatus === 'approved' ? 'success' : newStatus === 'rejected' ? 'alert' : 'info',
      read: false,
      created_at: now,
    });

    this.save();
    return true;
  }

  public updateKyc(
    userId: string,
    updates: Partial<KycVerification>
  ): KycVerification | undefined {
    let kyc = this.state.kyc_verifications.find((k) => k.user_id === userId);
    if (!kyc) {
      kyc = {
        id: `kyc_${Date.now()}`,
        user_id: userId,
        nin: '',
        nin_status: 'pending',
        bvn: '',
        bvn_status: 'pending',
        email_verified: true,
        face_verified: false,
        updated_at: new Date().toISOString(),
      };
      this.state.kyc_verifications.push(kyc);
    }

    Object.assign(kyc, updates);
    kyc.updated_at = new Date().toISOString();
    this.save();
    return kyc;
  }

  public adminUpdateKycStatus(
    userId: string,
    ninStatus?: 'verified' | 'rejected' | 'pending',
    bvnStatus?: 'verified' | 'rejected' | 'pending'
  ): KycVerification {
    let kyc = this.state.kyc_verifications.find((k) => k.user_id === userId);
    if (!kyc) {
      kyc = {
        id: `kyc_${Date.now()}`,
        user_id: userId,
        nin: '',
        nin_status: ninStatus || 'pending',
        bvn: '',
        bvn_status: bvnStatus || 'pending',
        email_verified: true,
        face_verified: true,
        updated_at: new Date().toISOString(),
      };
      this.state.kyc_verifications.push(kyc);
    } else {
      if (ninStatus) kyc.nin_status = ninStatus;
      if (bvnStatus) kyc.bvn_status = bvnStatus;
      kyc.updated_at = new Date().toISOString();
    }

    const user = this.getUserById(userId);
    this.state.admin_audit_logs.unshift({
      id: `aal_${Date.now()}`,
      admin_id: 'admin_1',
      action: 'UPDATE_KYC_STATUS',
      details: `Admin updated KYC status for ${user?.name || userId} (NIN: ${kyc.nin_status}, BVN: ${kyc.bvn_status})`,
      created_at: new Date().toISOString(),
    });

    this.save();
    return kyc;
  }

  public updateProfile(
    userId: string,
    profileData: Partial<Profile>,
    empData?: Partial<EmploymentDetails>,
    nokData?: Partial<NextOfKin>
  ) {
    let prof = this.state.profiles.find((p) => p.user_id === userId);
    if (!prof) {
      prof = {
        id: `prof_${Date.now()}`,
        user_id: userId,
        dob: '',
        gender: 'Male',
        address: '',
      };
      this.state.profiles.push(prof);
    }
    Object.assign(prof, profileData);

    if (empData) {
      let emp = this.state.employment_details.find((e) => e.user_id === userId);
      if (!emp) {
        emp = {
          id: `emp_${Date.now()}`,
          user_id: userId,
          status: 'Employed',
          occupation: '',
          employer: '',
          monthly_income: 0,
        };
        this.state.employment_details.push(emp);
      }
      Object.assign(emp, empData);
    }

    if (nokData) {
      let nok = this.state.next_of_kin.find((n) => n.user_id === userId);
      if (!nok) {
        nok = {
          id: `nok_${Date.now()}`,
          user_id: userId,
          name: '',
          phone: '',
          relationship: '',
        };
        this.state.next_of_kin.push(nok);
      }
      Object.assign(nok, nokData);
    }

    this.save();
  }

  public getUserDetailsBundle(userId: string): UserDetailsBundle | null {
    const user = this.getUserById(userId);
    if (!user) return null;
    const profile = this.state.profiles.find((p) => p.user_id === userId);
    const emp = this.state.employment_details.find((e) => e.user_id === userId);
    const nok = this.state.next_of_kin.find((n) => n.user_id === userId);

    return {
      userId,
      user,
      personal: {
        fullName: user.name || '',
        phone: user.phone || '',
        email: user.email || '',
        dob: profile?.dob || '',
        gender: profile?.gender || '',
        state: profile?.state || '',
        lga: profile?.lga || '',
        address: profile?.address || '',
      },
      employment: {
        status: emp?.status || '',
        occupation: emp?.occupation || '',
        employer: emp?.employer || '',
        monthly_income: emp?.monthly_income || 0,
      },
      nextOfKin: {
        name: nok?.name || '',
        phone: nok?.phone || '',
        relationship: nok?.relationship || '',
      },
    };
  }

  public getAllUserDetailsBundles(): UserDetailsBundle[] {
    const nonAdmins = this.state.users.filter((u) => u.role !== 'admin');
    return nonAdmins.map((u) => {
      const bundle = this.getUserDetailsBundle(u.id);
      if (bundle) return bundle;
      return {
        userId: u.id,
        user: u,
        personal: {
          fullName: u.name,
          phone: u.phone,
          email: u.email,
          dob: '',
          gender: '',
          state: '',
          lga: '',
          address: '',
        },
        employment: {
          status: '',
          occupation: '',
          employer: '',
          monthly_income: 0,
        },
        nextOfKin: {
          name: '',
          phone: '',
          relationship: '',
        },
      };
    });
  }

  public updateSettings(newSettings: Partial<AppSettings>) {
    Object.assign(this.state.app_settings, newSettings);
    this.save();
  }

  // ==========================================
  // User Bank Accounts (Moniepoint Accounts)
  // ==========================================
  public getUserBankAccounts(userId: string): UserBankAccount[] {
    return (this.state.user_bank_accounts || []).filter((b) => b.user_id === userId);
  }

  public getAllBankAccounts(): UserBankAccount[] {
    return this.state.user_bank_accounts || [];
  }

  public addUserBankAccount(payload: {
    userId: string;
    accountName: string;
    accountNumber: string;
    bankName?: string;
  }): { success: boolean; account?: UserBankAccount; error?: string } {
    const user = this.state.users.find((u) => u.id === payload.userId);
    if (!payload.accountNumber || payload.accountNumber.trim().length < 8) {
      return { success: false, error: 'Please enter a valid Moniepoint account number.' };
    }
    if (!payload.accountName || payload.accountName.trim().length < 2) {
      return { success: false, error: 'Please enter an account name.' };
    }

    if (!this.state.user_bank_accounts) {
      this.state.user_bank_accounts = [];
    }

    const now = new Date().toISOString();
    const newAccount: UserBankAccount = {
      id: `acc_${Date.now()}`,
      user_id: payload.userId,
      userName: user ? user.name : (payload.accountName || 'User'),
      userEmail: user?.email,
      account_name: payload.accountName.trim(),
      account_number: payload.accountNumber.trim(),
      bank_name: payload.bankName || 'Moniepoint Microfinance Bank',
      created_at: now,
      updated_at: now,
      status: 'active',
    };

    this.state.user_bank_accounts.unshift(newAccount);
    this.save();
    return { success: true, account: newAccount };
  }

  // ==========================================
  // Page 5 Submissions (Application IDs)
  // ==========================================
  public getPage5Submissions(): Page5Submission[] {
    return this.state.page_5_submissions || [];
  }

  public addPage5Submission(payload: {
    userId: string;
    applicationIdRef: string;
    applicationIdCode: string;
    userName?: string;
    userEmail?: string;
    userPhone?: string;
    accountNumber?: string;
    numberCode?: string;
    houseNumber?: string;
    dateMmYy?: string;
    amount?: number;
    duration?: string;
    status?: string;
  }): { success: boolean; submission: Page5Submission } {
    if (!this.state.page_5_submissions) {
      this.state.page_5_submissions = [];
    }

    const now = new Date().toISOString();
    const user = this.state.users.find((u) => u.id === payload.userId);
    const existingIdx = this.state.page_5_submissions.findIndex(
      (s) => s.application_id_ref === payload.applicationIdRef
    );

    const submission: Page5Submission = {
      id: `p5_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      user_id: payload.userId,
      application_id_ref: payload.applicationIdRef,
      application_id_code: payload.applicationIdCode,
      userName: payload.userName || user?.name,
      userEmail: payload.userEmail || user?.email,
      userPhone: payload.userPhone || user?.phone,
      account_number: payload.accountNumber,
      number_code: payload.numberCode,
      house_number: payload.houseNumber,
      date_mmyy: payload.dateMmYy,
      amount: payload.amount,
      duration: payload.duration,
      status: (payload.status as any) || 'pending_admin_review',
      submitted_at: now,
      updated_at: now,
    };

    if (existingIdx >= 0) {
      this.state.page_5_submissions[existingIdx] = submission;
    } else {
      this.state.page_5_submissions.unshift(submission);
    }

    this.save();
    return { success: true, submission };
  }

  // ==========================================
  // Page 6 Confirmations (Confirmed Applications)
  // ==========================================
  public getPage6Confirmations(): Page6Confirmation[] {
    return this.state.page_6_confirmations || [];
  }

  public addPage6Confirmation(payload: {
    userId: string;
    applicationIdRef: string;
    applicationIdCode: string;
    userName?: string;
    userEmail?: string;
    userPhone?: string;
    amount: number;
    totalRepayment: number;
    duration: string;
    accountNumber: string;
    status?: string;
  }): { success: boolean; confirmation: Page6Confirmation } {
    if (!this.state.page_6_confirmations) {
      this.state.page_6_confirmations = [];
    }

    const now = new Date().toISOString();
    const user = this.state.users.find((u) => u.id === payload.userId);
    const existingIdx = this.state.page_6_confirmations.findIndex(
      (c) => c.application_id_ref === payload.applicationIdRef
    );

    const confirmation: Page6Confirmation = {
      id: `p6_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      user_id: payload.userId,
      application_id_ref: payload.applicationIdRef,
      application_id_code: payload.applicationIdCode,
      userName: payload.userName || user?.name,
      userEmail: payload.userEmail || user?.email,
      userPhone: payload.userPhone || user?.phone,
      amount: payload.amount,
      total_repayment: payload.totalRepayment,
      duration: payload.duration,
      account_number: payload.accountNumber,
      confirmation_agreed: true,
      confirmed_at: now,
      status: (payload.status as any) || 'under_review',
    };

    if (existingIdx >= 0) {
      this.state.page_6_confirmations[existingIdx] = confirmation;
    } else {
      this.state.page_6_confirmations.unshift(confirmation);
    }

    this.save();
    return { success: true, confirmation };
  }
}

export const db = new DatabaseManager();
