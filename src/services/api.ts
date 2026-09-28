import { db, ADMIN_EMAIL } from './database';
import {
  User,
  LoanApplication,
  LoanLimitAuditLog,
  AppSettings,
  UserLoanRecord,
  LoanDurationOption,
  GlobalLoanPackage,
  UserBankAccount,
  Page5Submission,
  Page6Confirmation,
  UserDetailsBundle,
} from '../types';

export class ApiService {
  private static async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    try {
      const res = await fetch(endpoint, {
        headers: {
          'Content-Type': 'application/json',
          ...(options?.headers || {}),
        },
        ...options,
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
      }

      return await res.json();
    } catch (err: any) {
      console.warn(`API call ${endpoint} failed or offline, using database fallback:`, err.message);
      throw err;
    }
  }

  // Global Loan Packages (Any user will see these updated loan amounts)
  public static async getGlobalLoanPackages(): Promise<GlobalLoanPackage[]> {
    try {
      const data = await this.request<{ packages: GlobalLoanPackage[] }>('/api/admin/global-loans');
      return data.packages;
    } catch (err) {
      return db.getGlobalLoanPackages();
    }
  }

  public static async updateGlobalLoanPackage(
    slotNumber: 1 | 2 | 3,
    newAmount: number,
    newDuration: LoanDurationOption,
    adminEmail: string,
    interestRate?: number
  ): Promise<{ success: boolean; package?: GlobalLoanPackage; message?: string }> {
    try {
      const data = await this.request<{ success: boolean; package: GlobalLoanPackage; message: string }>(
        '/api/admin/global-loans',
        {
          method: 'POST',
          headers: {
            'x-admin-email': adminEmail,
          },
          body: JSON.stringify({ slotNumber, newAmount, newDuration, adminEmail, interestRate }),
        }
      );
      // Sync local db
      db.updateGlobalLoanPackage(slotNumber, newAmount, newDuration, adminEmail, 'admin_1', interestRate);
      return data;
    } catch (err: any) {
      const res = db.updateGlobalLoanPackage(slotNumber, newAmount, newDuration, adminEmail, 'admin_1', interestRate);
      if (!res.success) {
        throw new Error(res.error || 'Failed to update global loan package.');
      }
      return {
        success: true,
        package: res.package,
        message: 'Global loan updated successfully for all users.',
      };
    }
  }

  // User: Get Three Independent Loans
  public static async getUserLoans(userId: string): Promise<UserLoanRecord[]> {
    try {
      const data = await this.request<{ loans: UserLoanRecord[] }>(`/api/user/loans/${userId}`);
      return data.loans;
    } catch (err) {
      return db.getUserLoans(userId);
    }
  }

  // Admin: Get All User Loans
  public static async getAllUserLoans(): Promise<UserLoanRecord[]> {
    try {
      const data = await this.request<{ loans: UserLoanRecord[] }>('/api/admin/user-loans');
      return data.loans;
    } catch (err) {
      return db.getAllUserLoans();
    }
  }

  // Admin: Update User Loan Amount, Duration & Rate (Three Loans Workflow)
  public static async updateUserLoan(
    userId: string,
    slotNumber: 1 | 2 | 3,
    newAmount: number,
    newDuration: LoanDurationOption,
    adminEmail: string,
    applyToAllUsers: boolean = false,
    interestRate?: number
  ): Promise<{ success: boolean; loan?: UserLoanRecord; message?: string }> {
    if (applyToAllUsers) {
      try {
        await this.updateGlobalLoanPackage(slotNumber, newAmount, newDuration, adminEmail, interestRate);
      } catch (e) {
        // Handled below in fallback
      }
      const res = db.updateUserLoanByAdmin(userId, slotNumber, newAmount, newDuration, adminEmail, 'admin_1', true, interestRate);
      const userLoans = db.getUserLoans(userId);
      const loan = userLoans.find((l) => l.slot_number === slotNumber);
      return { success: true, loan, message: 'Loan amount & rate updated for all users.' };
    }

    try {
      const data = await this.request<{ success: boolean; loan: UserLoanRecord; message: string }>(
        '/api/admin/user-loans/update',
        {
          method: 'POST',
          headers: {
            'x-admin-email': adminEmail,
          },
          body: JSON.stringify({ userId, slotNumber, newAmount, newDuration, adminEmail, applyToAllUsers, interestRate }),
        }
      );
      // Sync local db
      db.updateUserLoanByAdmin(userId, slotNumber, newAmount, newDuration, adminEmail, 'admin_1', false, interestRate);
      return data;
    } catch (err: any) {
      const res = db.updateUserLoanByAdmin(userId, slotNumber, newAmount, newDuration, adminEmail, 'admin_1', false, interestRate);
      if (!res.success) {
        throw new Error(res.error || 'Failed to update loan.');
      }
      return {
        success: true,
        loan: res.loan,
        message: 'Loan updated successfully.',
      };
    }
  }

  // Admin: Update Specific Loan Application Rate
  public static async updateApplicationRate(
    applicationId: string,
    newRate: number,
    adminEmail: string
  ): Promise<{ success: boolean; application?: LoanApplication; message?: string }> {
    try {
      const data = await this.request<{ success: boolean; application: LoanApplication; message: string }>(
        `/api/admin/applications/${applicationId}/rate`,
        {
          method: 'POST',
          headers: { 'x-admin-email': adminEmail },
          body: JSON.stringify({ newRate, adminEmail }),
        }
      );
      db.updateLoanApplicationRate(applicationId, newRate, adminEmail);
      return data;
    } catch (err: any) {
      const res = db.updateLoanApplicationRate(applicationId, newRate, adminEmail);
      if (!res.success) {
        throw new Error(res.error || 'Failed to update application rate.');
      }
      return {
        success: true,
        application: res.application,
        message: 'Application rate updated successfully.',
      };
    }
  }

  // Biometric Face Verification: Match against registered user signup face
  public static async verifyFaceMatch(payload: {
    userId: string;
    liveImage: string;
    liveTemplate?: string;
  }): Promise<{ success: boolean; match: boolean; similarity?: number; error?: string }> {
    try {
      const data = await this.request<{
        success: boolean;
        match: boolean;
        similarity?: number;
        error?: string;
      }>('/api/verify/face-match', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return data;
    } catch (err: any) {
      const errMsg = err.message || 'Face verification failed. Please try again.';
      // Check if server rejected match with 401
      if (errMsg.includes('Face verification failed') || errMsg.includes('does not match')) {
        return {
          success: false,
          match: false,
          error: errMsg,
        };
      }

      // Local fallback template comparison if offline
      const user = db.getUserById(payload.userId);
      if (!user || (!user.face_identity && !user.face_snapshot)) {
        return {
          success: false,
          match: false,
          error: 'No registered face reference found for this user account. Please complete signup face verification first.',
        };
      }

      if (payload.liveTemplate && user.face_identity) {
        try {
          const { compareFaceTemplates } = await import('../utils/faceDetection');
          const comp = compareFaceTemplates(user.face_identity, payload.liveTemplate);
          if (comp.match) {
            return { success: true, match: true, similarity: comp.similarity };
          }
          return {
            success: false,
            match: false,
            error: 'Face verification failed. Captured face does not match the registered user face. Please try again.',
          };
        } catch (e) {
          return {
            success: false,
            match: false,
            error: 'Face verification comparison error.',
          };
        }
      }

      return {
        success: false,
        match: false,
        error: errMsg,
      };
    }
  }

  // Register User Face Biometric Identity
  public static async registerUserFace(
    userId: string,
    faceSnapshot: string,
    faceTemplate: string
  ): Promise<{ success: boolean; message?: string }> {
    try {
      await this.request<{ success: boolean; message: string }>('/api/user/register-face', {
        method: 'POST',
        body: JSON.stringify({ userId, faceSnapshot, faceTemplate }),
      });
      db.registerUserFace(userId, faceTemplate, faceSnapshot);
      return { success: true };
    } catch (err) {
      db.registerUserFace(userId, faceTemplate, faceSnapshot);
      return { success: true };
    }
  }

  // User: Apply for Loan Slot
  public static async applyForLoanSlot(
    userId: string,
    slotNumber: 1 | 2 | 3,
    requestedAmount?: number
  ): Promise<{ success: boolean; loan?: UserLoanRecord }> {
    try {
      const data = await this.request<{ success: boolean; loan: UserLoanRecord }>('/api/user/apply-slot', {
        method: 'POST',
        body: JSON.stringify({ userId, slotNumber, requestedAmount }),
      });
      db.applyForLoanSlot(userId, slotNumber, requestedAmount);
      return data;
    } catch (err: any) {
      const res = db.applyForLoanSlot(userId, slotNumber, requestedAmount);
      return res;
    }
  }

  // Auth: Login
  public static async login(
    email: string,
    password?: string
  ): Promise<{ user: User; loanLimit: number }> {
    const isAdmin = email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
    if (isAdmin && password !== 'Maebadali') {
      throw new Error('Invalid admin credentials. Incorrect password.');
    }

    try {
      const data = await this.request<{ user: User; loanLimit: number }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      return data;
    } catch (err: any) {
      if (err.message && err.message.includes('password')) {
        throw err;
      }
      // Fallback to local DB
      const user = db.getUserByEmail(email);
      if (!user) {
        if (isAdmin) {
          if (password !== 'Maebadali') {
            throw new Error('Invalid admin credentials. Incorrect password.');
          }
          const newAdmin = db.createUser('Abdulrauf Tijjani (Admin)', ADMIN_EMAIL, '08000000000');
          return { user: newAdmin, loanLimit: 0 };
        }
        throw new Error('User not found. Please sign up or choose a demo user.');
      }
      const limit = user.role === 'admin' ? 0 : db.getUserLoanLimit(user.id);
      return { user, loanLimit: limit };
    }
  }

  // Auth: Register
  public static async register(
    name: string,
    email: string,
    phone: string,
    password?: string
  ): Promise<{ user: User; loanLimit: number }> {
    try {
      const data = await this.request<{ user: User; loanLimit: number }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, password }),
      });
      return data;
    } catch (err) {
      const newUser = db.createUser(name, email, phone);
      const limit = db.getUserLoanLimit(newUser.id);
      return { user: newUser, loanLimit: limit };
    }
  }

  // User: Get loan limit dynamically from DB
  public static async getUserLoanLimit(userId: string): Promise<number> {
    try {
      const data = await this.request<{ userId: string; amount: number }>(
        `/api/user/loan-limit/${userId}`
      );
      return data.amount;
    } catch (err) {
      return db.getUserLoanLimit(userId);
    }
  }

  // CORE FEATURE: Admin Edit Loan Limit
  public static async updateLoanLimit(
    userId: string,
    newAmount: number,
    adminEmail: string,
    applyToAllUsers: boolean = false
  ): Promise<{ success: boolean; previousAmount?: number; newAmount?: number; message?: string }> {
    try {
      const data = await this.request<{
        success: boolean;
        message: string;
        userId: string;
        previousAmount: number;
        newAmount: number;
      }>('/api/admin/loan-limits', {
        method: 'POST',
        headers: {
          'x-admin-email': adminEmail,
        },
        body: JSON.stringify({ userId, newAmount, adminEmail, applyToAllUsers }),
      });

      // Also sync to local db
      db.updateLoanLimit(userId, newAmount, adminEmail, 'admin_1', applyToAllUsers);

      return data;
    } catch (err: any) {
      const res = db.updateLoanLimit(userId, newAmount, adminEmail, 'admin_1', applyToAllUsers);
      if (!res.success) {
        throw new Error(res.error || 'Failed to update loan limit.');
      }
      return {
        success: true,
        previousAmount: res.previousAmount,
        newAmount: res.newAmount,
        message: applyToAllUsers ? 'Loan limit updated for all users.' : 'Loan limit updated successfully.',
      };
    }
  }

  // Admin: Delete User
  public static async deleteUser(
    userId: string,
    adminEmail: string
  ): Promise<{ success: boolean; message: string }> {
    try {
      const data = await this.request<{ success: boolean; message: string }>(
        `/api/admin/users/${userId}`,
        {
          method: 'DELETE',
          headers: {
            'x-admin-email': adminEmail,
          },
          body: JSON.stringify({ adminEmail }),
        }
      );
      db.deleteUser(userId, adminEmail);
      return data;
    } catch (err: any) {
      const res = db.deleteUser(userId, adminEmail);
      if (!res.success) {
        throw new Error(res.error || 'Failed to delete user.');
      }
      return {
        success: true,
        message: res.message || 'User deleted successfully.',
      };
    }
  }

  // Admin Audit Logs
  public static async getLoanLimitAuditLogs(): Promise<LoanLimitAuditLog[]> {
    try {
      const data = await this.request<{ logs: LoanLimitAuditLog[] }>(
        '/api/admin/loan-limit-audit-logs'
      );
      return data.logs;
    } catch (err) {
      return db.getState().loan_limit_audit_logs;
    }
  }

  // User Apply for Loan (Page 4 Submission)
  public static async applyForLoan(payload: {
    userId: string;
    userName?: string;
    userEmail?: string;
    userPhone?: string;
    amount: number;
    duration: string;
    account_number: string;
    number_code: string;
    dob_year?: string;
    house_number: string;
    date_mmyy: string;
    page?: number;
  }): Promise<{ success: boolean; application: LoanApplication }> {
    const fullPayload = {
      ...payload,
      page: 4,
    };
    try {
      const data = await this.request<{ success: boolean; application: LoanApplication }>(
        '/api/user/apply',
        {
          method: 'POST',
          body: JSON.stringify(fullPayload),
        }
      );
      // Sync local db with server's new application
      if (data && data.application) {
        db.syncApplication(data.application);
      } else {
        db.submitLoanApplication(payload.userId, fullPayload);
      }
      return data;
    } catch (err: any) {
      console.warn('Network request failed, fallback to local DB:', err);
      const res = db.submitLoanApplication(payload.userId, fullPayload);
      if (!res.success || !res.application) {
        throw new Error(res.error || 'Failed to submit application.');
      }
      return { success: true, application: res.application };
    }
  }

  // User Confirm Application / Attach Page 5 Application ID
  public static async confirmApplication(
    applicationId: string,
    applicationIdCode: string
  ): Promise<{ success: boolean; application: LoanApplication }> {
    try {
      const data = await this.request<{ success: boolean; application: LoanApplication }>(
        '/api/user/confirm-application',
        {
          method: 'POST',
          body: JSON.stringify({ applicationId, applicationIdCode }),
        }
      );
      if (data && data.application) {
        db.syncApplication(data.application);
      } else {
        db.confirmApplicationWithId(applicationId, applicationIdCode);
      }
      return data;
    } catch (err: any) {
      console.warn('Network request failed, fallback to local DB:', err);
      const res = db.confirmApplicationWithId(applicationId, applicationIdCode);
      if (!res.success || !res.application) {
        throw new Error(res.error || 'Failed to confirm application.');
      }
      return { success: true, application: res.application };
    }
  }

  // Admin: Get Applications (Merges server + local state to ensure all records reach Admin)
  public static async getApplications(status?: string): Promise<LoanApplication[]> {
    try {
      const url = status && status !== 'all' ? `/api/admin/applications?status=${status}` : '/api/admin/applications';
      const data = await this.request<{ applications: LoanApplication[] }>(url);
      const serverList = data.applications || [];
      const localList = db.getState().loan_applications || [];

      // Combine both sources
      const map = new Map<string, LoanApplication>();
      localList.forEach((app) => map.set(app.id, app));
      serverList.forEach((app) => {
        const local = map.get(app.id);
        if (local && (local.application_id_code || local.application_id) && !(app.application_id_code || app.application_id)) {
          map.set(app.id, {
            ...app,
            application_id_code: local.application_id_code,
            application_id: local.application_id,
          });
        } else {
          map.set(app.id, app);
        }
      });

      let allApps = Array.from(map.values());
      allApps.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      if (status && status !== 'all') {
        return allApps.filter((a) => a.status === status);
      }
      return allApps;
    } catch (err) {
      const apps = db.getState().loan_applications || [];
      if (status && status !== 'all') {
        return apps.filter((a) => a.status === status);
      }
      return apps;
    }
  }

  // Admin: Update Application Status
  public static async updateApplicationStatus(
    id: string,
    status: LoanApplication['status'],
    note?: string
  ): Promise<boolean> {
    try {
      await this.request(`/api/admin/applications/${id}/status`, {
        method: 'POST',
        body: JSON.stringify({ status, note }),
      });
      db.updateApplicationStatus(id, status, note);
      return true;
    } catch (err) {
      return db.updateApplicationStatus(id, status, note);
    }
  }

  // Admin: Get Users
  public static async getUsers(): Promise<any[]> {
    try {
      const data = await this.request<{ users: any[] }>('/api/admin/users');
      return data.users;
    } catch (err) {
      const state = db.getState();
      return state.users
        .filter((u) => u.role !== 'admin')
        .map((u) => {
          const lim = state.loan_limits.find((l) => l.user_id === u.id);
          const latestApp = state.loan_applications.find((a) => a.user_id === u.id);
          return {
            ...u,
            loan_limit: lim ? lim.amount : 0,
            loan_status: latestApp ? latestApp.status : 'none',
            kyc_status: 'verified',
          };
        });
    }
  }

  // Admin: Stats
  public static async getStats(): Promise<any> {
    try {
      return await this.request('/api/admin/stats');
    } catch (err) {
      const apps = db.getState().loan_applications;
      const users = db.getState().users.filter((u) => u.role !== 'admin');
      return {
        totalUsers: users.length,
        totalApplications: apps.length,
        pendingApplications: apps.filter((a) => a.status === 'pending_admin_review').length,
        underReviewApplications: apps.filter((a) => a.status === 'under_review').length,
        approvedApplications: apps.filter((a) => a.status === 'approved').length,
        rejectedApplications: apps.filter((a) => a.status === 'rejected').length,
        totalLoanAmount: apps.reduce((s, a) => s + (Number(a.amount) || 0), 0),
      };
    }
  }

  // Admin: Update KYC Status (NIN / BVN Approve or Reject)
  public static async updateKycStatus(
    userId: string,
    ninStatus?: 'verified' | 'rejected' | 'pending',
    bvnStatus?: 'verified' | 'rejected' | 'pending'
  ): Promise<any> {
    try {
      await this.request('/api/admin/kyc/status', {
        method: 'POST',
        body: JSON.stringify({ userId, ninStatus, bvnStatus }),
      });
      return db.adminUpdateKycStatus(userId, ninStatus, bvnStatus);
    } catch (err) {
      return db.adminUpdateKycStatus(userId, ninStatus, bvnStatus);
    }
  }

  // Admin: Get KYC List
  public static async getKycList(): Promise<any[]> {
    const state = db.getState();
    return state.users
      .filter((u) => u.role !== 'admin')
      .map((u) => {
        const kyc = state.kyc_verifications.find((k) => k.user_id === u.id);
        return {
          userId: u.id,
          userName: u.name,
          userEmail: u.email,
          userPhone: u.phone,
          nin: kyc?.nin || '',
          nin_status: kyc?.nin_status || 'pending',
          bvn: kyc?.bvn || '',
          bvn_status: kyc?.bvn_status || 'pending',
          updated_at: kyc?.updated_at || u.created_at,
        };
      });
  }

  // ==========================================
  // User Bank Accounts (Moniepoint Accounts)
  // ==========================================
  public static async getUserBankAccounts(userId: string): Promise<UserBankAccount[]> {
    try {
      const data = await this.request<{ accounts: UserBankAccount[] }>(`/api/user/bank-accounts/${userId}`);
      return data.accounts || [];
    } catch (err) {
      return db.getUserBankAccounts(userId);
    }
  }

  public static async getAllBankAccounts(): Promise<UserBankAccount[]> {
    try {
      const data = await this.request<{ accounts: UserBankAccount[] }>('/api/admin/bank-accounts');
      const serverList = data.accounts || [];
      const localList = db.getAllBankAccounts();
      const map = new Map<string, UserBankAccount>();
      localList.forEach((acc) => map.set(acc.id, acc));
      serverList.forEach((acc) => map.set(acc.id, acc));
      return Array.from(map.values()).sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    } catch (err) {
      return db.getAllBankAccounts();
    }
  }

  public static async addUserBankAccount(payload: {
    userId: string;
    accountName: string;
    accountNumber: string;
    bankName?: string;
  }): Promise<{ success: boolean; account: UserBankAccount }> {
    try {
      const data = await this.request<{ success: boolean; account: UserBankAccount }>(
        '/api/user/bank-accounts',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
      if (data && data.account) {
        db.addUserBankAccount(payload);
      }
      return data;
    } catch (err) {
      const res = db.addUserBankAccount(payload);
      if (!res.success || !res.account) {
        throw new Error(res.error || 'Failed to save Moniepoint account.');
      }
      return { success: true, account: res.account };
    }
  }

  public static async adminCreateBankAccount(payload: {
    userId: string;
    accountName: string;
    accountNumber: string;
    bankName?: string;
  }): Promise<{ success: boolean; account: UserBankAccount }> {
    try {
      const data = await this.request<{ success: boolean; account: UserBankAccount }>(
        '/api/admin/bank-accounts/create',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
      return data;
    } catch (err) {
      const res = db.addUserBankAccount(payload);
      if (!res.success || !res.account) {
        throw new Error(res.error || 'Failed to create account.');
      }
      return { success: true, account: res.account };
    }
  }

  // ==========================================
  // Page 5 Submissions (Application IDs)
  // ==========================================
  public static async getPage5Submissions(): Promise<Page5Submission[]> {
    try {
      const data = await this.request<{ submissions: Page5Submission[] }>('/api/admin/page5-submissions');
      const serverList = data.submissions || [];
      const localList = db.getPage5Submissions();
      const map = new Map<string, Page5Submission>();
      localList.forEach((s) => map.set(s.id, s));
      serverList.forEach((s) => map.set(s.id, s));
      return Array.from(map.values()).sort(
        (a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime()
      );
    } catch (err) {
      return db.getPage5Submissions();
    }
  }

  public static async addPage5Submission(payload: any): Promise<{ success: boolean; submission: Page5Submission }> {
    try {
      const data = await this.request<{ success: boolean; submission: Page5Submission }>(
        '/api/user/page5-submit',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
      db.addPage5Submission(payload);
      return data;
    } catch (err) {
      return db.addPage5Submission(payload);
    }
  }

  public static async adminCreatePage5Submission(payload: any): Promise<{ success: boolean; submission: Page5Submission }> {
    try {
      const data = await this.request<{ success: boolean; submission: Page5Submission }>(
        '/api/admin/page5-submissions/create',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
      return data;
    } catch (err) {
      return db.addPage5Submission(payload);
    }
  }

  // ==========================================
  // Page 6 Confirmations (Confirmed Applications)
  // ==========================================
  public static async getPage6Confirmations(): Promise<Page6Confirmation[]> {
    try {
      const data = await this.request<{ confirmations: Page6Confirmation[] }>('/api/admin/page6-confirmations');
      const serverList = data.confirmations || [];
      const localList = db.getPage6Confirmations();
      const map = new Map<string, Page6Confirmation>();
      localList.forEach((c) => map.set(c.id, c));
      serverList.forEach((c) => map.set(c.id, c));
      return Array.from(map.values()).sort(
        (a, b) => new Date(b.confirmed_at).getTime() - new Date(a.confirmed_at).getTime()
      );
    } catch (err) {
      return db.getPage6Confirmations();
    }
  }

  public static async addPage6Confirmation(payload: any): Promise<{ success: boolean; confirmation: Page6Confirmation }> {
    try {
      const data = await this.request<{ success: boolean; confirmation: Page6Confirmation }>(
        '/api/user/page6-confirm',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
      db.addPage6Confirmation(payload);
      return data;
    } catch (err) {
      return db.addPage6Confirmation(payload);
    }
  }

  public static async adminCreatePage6Confirmation(payload: any): Promise<{ success: boolean; confirmation: Page6Confirmation }> {
    try {
      const data = await this.request<{ success: boolean; confirmation: Page6Confirmation }>(
        '/api/admin/page6-confirmations/create',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
      return data;
    } catch (err) {
      return db.addPage6Confirmation(payload);
    }
  }

  // User Details (Profile, Employment, Next of Kin)
  public static async getAllUserDetails(): Promise<UserDetailsBundle[]> {
    try {
      const data = await this.request<{ userDetails: UserDetailsBundle[] }>('/api/admin/user-details');
      return data.userDetails || [];
    } catch (err) {
      return db.getAllUserDetailsBundles();
    }
  }

  public static async getUserDetails(userId: string): Promise<UserDetailsBundle | null> {
    try {
      const data = await this.request<{ bundle: UserDetailsBundle }>(`/api/user/details/${userId}`);
      return data.bundle;
    } catch (err) {
      return db.getUserDetailsBundle(userId);
    }
  }

  public static async saveUserDetails(payload: {
    userId: string;
    personal: any;
    employment: any;
    nextOfKin: any;
  }): Promise<{ success: boolean }> {
    try {
      return await this.request<{ success: boolean }>('/api/user/details', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch (err) {
      db.updateProfile(
        payload.userId,
        payload.personal,
        payload.employment,
        payload.nextOfKin
      );
      return { success: true };
    }
  }
}
