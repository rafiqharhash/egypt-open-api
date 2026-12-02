import { findGovernorateByCode } from '../data/governorates.js';
import type {
  NationalIdCentury,
  NationalIdErrorCode,
  NationalIdGender,
  NationalIdParseResult,
} from './types.js';

const NATIONAL_ID_LENGTH = 14;
const DIGITS_ONLY_PATTERN = /^\d{14}$/;
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

function fail(code: NationalIdErrorCode, message: string): NationalIdParseResult {
  return {
    valid: false,
    error: { code, message },
  };
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function getDaysInMonth(year: number, month: number): number {
  if (month === 2 && isLeapYear(year)) {
    return 29;
  }

  return DAYS_IN_MONTH[month - 1] ?? 0;
}

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12) {
    return false;
  }

  const maxDay = getDaysInMonth(year, month);
  return day >= 1 && day <= maxDay;
}

function parseCenturyDigit(digit: string): NationalIdCentury | null {
  if (digit === '2') {
    return 2;
  }
  if (digit === '3') {
    return 3;
  }
  return null;
}

function formatIsoDate(year: number, month: number, day: number): string {
  const paddedMonth = String(month).padStart(2, '0');
  const paddedDay = String(day).padStart(2, '0');
  return `${String(year)}-${paddedMonth}-${paddedDay}`;
}

/**
 * Parses and structurally validates a 14-digit Egyptian National ID.
 *
 * Validation is strictly structural and deterministic:
 * - Verifies exact length (14 characters) and ASCII digits only (`0-9`).
 * - Verifies century digit (`2` for 1900–1999, `3` for 2000–2099).
 * - Verifies calendar birth date validity (including Gregorian leap years).
 *   Future dates within 1900–2099 are NOT rejected against the system clock.
 * - Verifies governorate code (digits 8–9) against known codes.
 * - Extracts gender from the 13th digit (odd = `'male'`, even = `'female'`).
 *
 * Limitations & Privacy:
 * - Does NOT verify the 14th check digit or whether the National ID exists in any registry.
 * - Never logs, stores, or persists the input ID.
 *
 * @param id - Candidate 14-digit Egyptian National ID string.
 * @returns A discriminated union containing parsed attributes when structurally valid, or a
 * structured error when invalid.
 */
export function parseNationalId(id: string): NationalIdParseResult {
  if (typeof id !== 'string') {
    return fail('INVALID_TYPE', 'National ID must be a string.');
  }

  if (id.length !== NATIONAL_ID_LENGTH) {
    return fail('INVALID_LENGTH', 'National ID must be exactly 14 characters long.');
  }

  if (!DIGITS_ONLY_PATTERN.test(id)) {
    return fail('INVALID_FORMAT', 'National ID must contain only 14 ASCII digits (0-9).');
  }

  const century = parseCenturyDigit(id.slice(0, 1));
  if (century === null) {
    return fail('INVALID_CENTURY', 'Century digit must be 2 (1900-1999) or 3 (2000-2099).');
  }

  const yearOffset = Number(id.slice(1, 3));
  const birthYear = (century === 2 ? 1900 : 2000) + yearOffset;
  const birthMonth = Number(id.slice(3, 5));
  const birthDay = Number(id.slice(5, 7));

  if (!isValidCalendarDate(birthYear, birthMonth, birthDay)) {
    return fail('INVALID_DATE', 'Birth date digits do not form a valid calendar date.');
  }

  const governorateCode = id.slice(7, 9);
  const governorate = findGovernorateByCode(governorateCode);
  if (governorate === undefined) {
    return fail('INVALID_GOVERNORATE', 'Governorate code is not recognized.');
  }

  const genderDigit = Number(id.slice(12, 13));
  const gender: NationalIdGender = genderDigit % 2 === 1 ? 'male' : 'female';

  return {
    valid: true,
    data: {
      birthDate: formatIsoDate(birthYear, birthMonth, birthDay),
      birthYear,
      birthMonth,
      birthDay,
      century,
      gender,
      governorate,
    },
  };
}

/**
 * Checks whether an Egyptian National ID is structurally valid.
 *
 * Performs structural and deterministic validation only (see {@link parseNationalId}):
 * does NOT verify the 14th check digit, does NOT reject future dates within 1900–2099,
 * and does NOT verify real-world existence. Never logs or stores the input ID.
 *
 * @param id - Candidate 14-digit Egyptian National ID string.
 * @returns `true` if the National ID passes structural validation; otherwise `false`.
 */
export function isValidNationalId(id: string): boolean {
  return parseNationalId(id).valid;
}
