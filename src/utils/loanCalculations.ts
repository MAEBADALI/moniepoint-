export type LoanDurationOption =
  | '1 Month'
  | '2 Months'
  | '3 Months'
  | '6 Months'
  | '9 Months'
  | '1 Year'
  | '2 Years';

export const ALLOWED_LOAN_DURATIONS: LoanDurationOption[] = [
  '1 Month',
  '2 Months',
  '3 Months',
  '6 Months',
  '9 Months',
  '1 Year',
  '2 Years',
];

/**
 * Calculates repayment date and time by adding duration to loan_application_at.
 * Formula: repayment_at = loan_application_at + selected_duration
 * The original application time (hour, minute, second) remains unchanged.
 */
export function calculateRepaymentAt(
  applicationAt: string | Date | null | undefined,
  duration: string
): string | null {
  if (!applicationAt) return null;
  const d = new Date(applicationAt);
  if (isNaN(d.getTime())) return null;

  const originalDay = d.getDate();
  const hours = d.getHours();
  const minutes = d.getMinutes();
  const seconds = d.getSeconds();
  const ms = d.getMilliseconds();

  let monthsToAdd = 0;
  if (duration === '1 Month') monthsToAdd = 1;
  else if (duration === '2 Months') monthsToAdd = 2;
  else if (duration === '3 Months') monthsToAdd = 3;
  else if (duration === '6 Months') monthsToAdd = 6;
  else if (duration === '9 Months') monthsToAdd = 9;
  else if (duration === '1 Year') monthsToAdd = 12;
  else if (duration === '2 Years') monthsToAdd = 24;
  else {
    // Fallback if days duration
    const days = parseInt(duration, 10) || 30;
    const res = new Date(d.getTime());
    res.setDate(res.getDate() + days);
    return res.toISOString();
  }

  const currentYear = d.getFullYear();
  const currentMonth = d.getMonth();
  const totalMonths = currentMonth + monthsToAdd;
  const targetYear = currentYear + Math.floor(totalMonths / 12);
  const targetMonth = totalMonths % 12;

  // Max days in the target month (e.g. 28, 30, 31)
  const daysInTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
  const targetDay = Math.min(originalDay, daysInTargetMonth);

  const resultDate = new Date(targetYear, targetMonth, targetDay, hours, minutes, seconds, ms);
  return resultDate.toISOString();
}

/**
 * Formats full Date & Time:
 * Example: "24 September 2026, 4:30 PM"
 */
export function formatLoanDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return 'Not Applied Yet';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return 'Not Applied Yet';

  const day = d.getDate();
  const month = d.toLocaleString('en-US', { month: 'long' });
  const year = d.getFullYear();

  let hours = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // 0 becomes 12

  return `${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`;
}

/**
 * Formats Date only:
 * Example: "24 September 2026"
 */
export function formatLoanDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '—';

  const day = d.getDate();
  const month = d.toLocaleString('en-US', { month: 'long' });
  const year = d.getFullYear();

  return `${day} ${month} ${year}`;
}

/**
 * Formats Time only:
 * Example: "4:30 PM"
 */
export function formatLoanTime(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '—';

  let hours = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;

  return `${hours}:${minutes} ${ampm}`;
}

/**
 * Live Countdown calculation until repayment_at.
 * If now >= repayment_at: returns 'Repayment Due'
 * Otherwise returns: e.g. "29 Days 04 Hours 25 Minutes"
 */
export function getLiveCountdown(repaymentAt: string | null | undefined): {
  isDue: boolean;
  text: string;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
} {
  if (!repaymentAt) {
    return { isDue: false, text: 'Not Active', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const target = new Date(repaymentAt).getTime();
  if (isNaN(target)) {
    return { isDue: false, text: 'Not Active', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    return {
      isDue: true,
      text: 'Repayment Due',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / (3600 * 24));
  const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const formattedHours = hours.toString().padStart(2, '0');
  const formattedMinutes = minutes.toString().padStart(2, '0');

  return {
    isDue: false,
    text: `${days} Days ${formattedHours} Hours ${formattedMinutes} Minutes`,
    days,
    hours,
    minutes,
    seconds,
  };
}
