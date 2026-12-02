/**
 * Machine-readable error codes returned by {@link parseNationalId} on structural validation failure.
 */
export type NationalIdErrorCode =
  | 'INVALID_TYPE'
  | 'INVALID_LENGTH'
  | 'INVALID_FORMAT'
  | 'INVALID_CENTURY'
  | 'INVALID_DATE'
  | 'INVALID_GOVERNORATE';

/**
 * Structured error returned when an Egyptian National ID fails structural validation.
 */
export interface NationalIdError {
  readonly code: NationalIdErrorCode;
  readonly message: string;
}

/**
 * Biological gender encoded in the 13th digit (4th sequence digit) of an Egyptian National ID.
 */
export type NationalIdGender = 'male' | 'female';

/**
 * Governorate metadata associated with the 2-digit birth governorate code (digits 8-9).
 */
export interface NationalIdGovernorate {
  readonly code: string;
  readonly nameAr: string;
  readonly nameEn: string;
}

/**
 * Birth century digit supported by Egyptian National IDs:
 * `2` for 1900–1999, `3` for 2000–2099.
 */
export type NationalIdCentury = 2 | 3;

/**
 * Parsed structural attributes extracted from a valid 14-digit Egyptian National ID.
 *
 * Note: Raw National ID strings are intentionally omitted from the parsed object to minimize
 * accidental logging or persistence of PII.
 */
export interface ParsedNationalId {
  /** ISO 8601 calendar birth date (`YYYY-MM-DD`). */
  readonly birthDate: string;
  /** Four-digit birth year (`1900`–`2099`). */
  readonly birthYear: number;
  /** Birth month (`1`–`12`). */
  readonly birthMonth: number;
  /** Birth day of month (`1`–`31`). */
  readonly birthDay: number;
  /** Century digit (`2` for 1900–1999, `3` for 2000–2099). */
  readonly century: NationalIdCentury;
  /** Gender derived from the parity of the 13th digit (odd = male, even = female). */
  readonly gender: NationalIdGender;
  /** Governorate (or abroad code `88`) corresponding to digits 8–9. */
  readonly governorate: NationalIdGovernorate;
}

/**
 * Discriminated union returned by {@link parseNationalId}.
 */
export type NationalIdParseResult =
  | { readonly valid: true; readonly data: ParsedNationalId }
  | { readonly valid: false; readonly error: NationalIdError };
