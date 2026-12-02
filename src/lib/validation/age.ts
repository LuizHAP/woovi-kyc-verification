const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MIN_BIRTH_YEAR = 1900;
export const ADULT_AGE = 18;

function parseIsoDate(value: string): { year: number; month: number; day: number } | null {
  const match = ISO_DATE.exec(value);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return { year, month, day };
}

function isLeapYear(year: number) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function calculateAge(birthDate: string, today: Date = new Date()): number {
  const birth = parseIsoDate(birthDate);
  if (!birth) return Number.NaN;
  const year = today.getFullYear();
  let { month, day } = birth;
  if (month === 2 && day === 29 && !isLeapYear(year)) {
    month = 3;
    day = 1;
  }
  const todayMonth = today.getMonth() + 1;
  const hadBirthday = todayMonth > month || (todayMonth === month && today.getDate() >= day);
  return year - birth.year - (hadBirthday ? 0 : 1);
}

export function isValidBirthDate(value: string, today: Date = new Date()): boolean {
  const birth = parseIsoDate(value);
  if (!birth || birth.year < MIN_BIRTH_YEAR) return false;
  const birthTime = new Date(birth.year, birth.month - 1, birth.day).getTime();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  return birthTime <= todayStart;
}

export function isAdult(birthDate: string, today: Date = new Date()): boolean {
  return calculateAge(birthDate, today) >= ADULT_AGE;
}

export function latestAdultBirthDate(today: Date = new Date()): string {
  const date = new Date(today.getFullYear() - ADULT_AGE, today.getMonth(), today.getDate());
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
