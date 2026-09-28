export type UserRole = 'user' | 'admin';

export type LoanStatus = 'none' | 'pending_admin_review' | 'under_review' | 'approved' | 'rejected' | 'disbursed';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  account_status: 'active' | 'suspended' | 'pending';
  face_identity?: string;
  face_snapshot?: string;
  face_verified_at?: string;
  created_at: string;
}

export interface Profile {
  id: string;
  user_id: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other' | '';
  state?: string;
  lga?: string;
  address: string;
}

export interface KycVerification {
  id: string;
  user_id: string;
  nin: string;
  nin_status: 'verified' | 'pending' | 'unverified' | 'rejected';
  bvn: string;
  bvn_status: 'verified' | 'pending' | 'unverified' | 'rejected';
  email_verified: boolean;
  face_verified: boolean;
  updated_at: string;
}

export interface NextOfKin {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  relationship: string;
}

export interface EmploymentDetails {
  id: string;
  user_id: string;
  status: string;
  occupation: string;
  employer: string;
  monthly_income: number;
}

export interface LoanLimit {
  id: string;
  user_id: string;
  amount: number;
  interest_rate?: number;
  updated_by: string;
  created_at: string;
  updated_at: string;
}

export type LoanDurationOption =
  | '1 Month'
  | '2 Months'
  | '3 Months'
  | '6 Months'
  | '9 Months'
  | '1 Year'
  | '2 Years';

export interface UserLoanRecord {
  id: string;
  user_id: string;
  userName?: string;
  userEmail?: string;
  slot_number: 1 | 2 | 3;
  loan_title: 'Loan Amount 1' | 'Loan Amount 2' | 'Loan Amount 3';
  loan_amount: number;
  loan_duration: LoanDurationOption;
  interest_rate?: number;
  loan_application_at: string | null; // Exact timestamp when user applied
  repayment_at: string | null; // Calculated automatically: loan_application_at + loan_duration
  loan_status: 'active' | 'pending' | 'approved' | 'repayment_due' | 'disbursed' | 'rejected' | 'none';
  updated_at: string;
}

export interface GlobalLoanPackage {
  slot_number: 1 | 2 | 3;
  loan_title: 'Loan Amount 1' | 'Loan Amount 2' | 'Loan Amount 3';
  loan_amount: number;
  loan_duration: LoanDurationOption;
  interest_rate?: number;
  updated_at: string;
}

export interface LoanLimitAuditLog {
  id: string;
  user_id: string;
  userName?: string;
  userEmail?: string;
  admin_id: string;
  adminEmail?: string;
  previous_amount: number;
  new_amount: number;
  created_at: string;
}

export interface LoanApplication {
  id: string;
  user_id: string;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  amount: number;
  duration: string; // '7 Days' | '14 Days' | '30 Days'
  interest_rate: number;
  interest_amount: number;
  total_repayment: number;
  repayment_date: string;
  // Application Information fields (Page 4)
  account_number: string; // Max 16 digits
  number_code: string; // Max 3 digits
  dob_year?: string; // Optional legacy field
  house_number: string; // Max 4 digits
  date_mmyy: string; // MM/YY
  page?: number; // E.g. 4 for Page 4 applications
  // Verification Application ID (Page 5)
  application_id?: string;
  application_id_code?: string;
  status: LoanStatus;
  confirmation_status: 'pending' | 'completed';
  created_at: string;
  updated_at: string;
}

export interface LoanStatusHistory {
  id: string;
  application_id: string;
  status: LoanStatus;
  note: string;
  created_at: string;
}

export interface UserBankAccount {
  id: string;
  user_id: string;
  userName?: string;
  userEmail?: string;
  account_name: string;
  account_number: string;
  bank_name: string; // 'Moniepoint Microfinance Bank'
  created_at: string;
  updated_at: string;
  status: 'active' | 'verified';
}

export interface Page5Submission {
  id: string;
  user_id: string;
  application_id_ref: string;
  application_id_code: string;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  account_number?: string;
  number_code?: string;
  house_number?: string;
  date_mmyy?: string;
  amount?: number;
  duration?: string;
  status: LoanStatus;
  submitted_at: string;
  updated_at?: string;
}

export interface Page6Confirmation {
  id: string;
  user_id: string;
  application_id_ref: string;
  application_id_code: string;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  amount: number;
  total_repayment: number;
  duration: string;
  account_number: string;
  confirmation_agreed: boolean;
  confirmed_at: string;
  status: LoanStatus;
}

export interface AppNotification {
  id: string;
  user_id: string; // specific user_id or 'admin' or 'all'
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  read: boolean;
  created_at: string;
}

export interface AdminAuditLog {
  id: string;
  admin_id: string;
  action: string;
  details: string;
  created_at: string;
}

export interface AppSettings {
  admin_email: string;
  min_loan_amount: number;
  max_loan_amount: number;
  default_interest_rate: number;
  enabled_durations: string[];
  email_notifications: boolean;
  sms_notifications: boolean;
}

export type UserScreen =
  | 'splash'
  | 'signup'
  | 'login'
  | 'face_camera'
  | 'face_success'
  | 'dashboard'
  | 'apply_loan'
  | 'user_details'
  | 'kyc'
  | 'application_info'
  | 'application_sent'
  | 'application_id'
  | 'confirm_application'
  | 'success';

export type AdminView =
  | 'dashboard'
  | 'users'
  | 'loan_applications'
  | 'pending_loans'
  | 'approved_loans'
  | 'rejected_loans'
  | 'loan_limits'
  | 'transactions'
  | 'kyc'
  | 'notifications'
  | 'audit_logs'
  | 'settings';

export interface UserDetailsBundle {
  userId: string;
  user: User;
  personal: {
    fullName: string;
    phone: string;
    email: string;
    dob: string;
    gender: string;
    state: string;
    lga: string;
    address: string;
  };
  employment: {
    status: string;
    occupation: string;
    employer: string;
    monthly_income: number;
  };
  nextOfKin: {
    name: string;
    phone: string;
    relationship: string;
  };
  updatedAt?: string;
}
