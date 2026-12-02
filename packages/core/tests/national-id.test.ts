import { describe, expect, it, vi } from 'vitest';
import governoratesFile from '../src/data/governorates.json' with { type: 'json' };
import { isValidNationalId, parseNationalId } from '../src/index.js';

describe('parseNationalId', () => {
  it('parses a valid 20th-century male national ID', () => {
    const result = parseNationalId('29508150100137');

    expect(result).toEqual({
      valid: true,
      data: {
        birthDate: '1995-08-15',
        birthYear: 1995,
        birthMonth: 8,
        birthDay: 15,
        century: 2,
        gender: 'male',
        governorate: {
          code: '01',
          nameAr: 'القاهرة',
          nameEn: 'Cairo',
        },
      },
    });
  });

  it('parses a valid 21st-century female national ID', () => {
    const result = parseNationalId('30411030200248');

    expect(result).toEqual({
      valid: true,
      data: {
        birthDate: '2004-11-03',
        birthYear: 2004,
        birthMonth: 11,
        birthDay: 3,
        century: 3,
        gender: 'female',
        governorate: {
          code: '02',
          nameAr: 'الإسكندرية',
          nameEn: 'Alexandria',
        },
      },
    });
  });

  it('derives gender accurately from all possible 13th digits (0-9)', () => {
    for (let digit = 0; digit <= 9; digit += 1) {
      const id = `299010101001${String(digit)}5`;
      const result = parseNationalId(id);

      expect(result.valid).toBe(true);
      if (result.valid) {
        expect(result.data.gender).toBe(digit % 2 === 1 ? 'male' : 'female');
      }
    }
  });

  it('validates leap years deterministically (2000 and 2024 valid, 1900 and 2023 invalid)', () => {
    const leap2000 = parseNationalId('30002290100115');
    expect(leap2000.valid).toBe(true);
    if (leap2000.valid) {
      expect(leap2000.data.birthDate).toBe('2000-02-29');
    }

    const leap2024 = parseNationalId('32402290100125');
    expect(leap2024.valid).toBe(true);
    if (leap2024.valid) {
      expect(leap2024.data.birthDate).toBe('2024-02-29');
    }

    const nonLeap1900 = parseNationalId('20002290100115');
    expect(nonLeap1900).toEqual({
      valid: false,
      error: {
        code: 'INVALID_DATE',
        message: 'Birth date digits do not form a valid calendar date.',
      },
    });

    const nonLeap2023 = parseNationalId('32302290100115');
    expect(nonLeap2023.valid).toBe(false);
    if (!nonLeap2023.valid) {
      expect(nonLeap2023.error.code).toBe('INVALID_DATE');
    }
  });

  it('accepts valid future dates within 1900-2099 deterministically', () => {
    const futureResult = parseNationalId('39912310100115');
    expect(futureResult.valid).toBe(true);
    if (futureResult.valid) {
      expect(futureResult.data.birthDate).toBe('2099-12-31');
    }
  });

  it('resolves every governorate code in governorates.json including 88 (abroad)', () => {
    for (const gov of governoratesFile.governorates) {
      const id = `2900510${gov.code}00115`;
      const result = parseNationalId(id);

      expect(result.valid).toBe(true);
      if (result.valid) {
        expect(result.data.governorate).toEqual(gov);
      }
    }
  });

  it.each(['00', '05', '10', '20', '30', '36', '99'])(
    'rejects unrecognized governorate code %s with INVALID_GOVERNORATE',
    (govCode) => {
      const result = parseNationalId(`2900510${govCode}00115`);
      expect(result).toEqual({
        valid: false,
        error: {
          code: 'INVALID_GOVERNORATE',
          message: 'Governorate code is not recognized.',
        },
      });
    },
  );

  it.each(['0', '1', '4', '5', '6', '7', '8', '9'])(
    'rejects invalid century digit %s with INVALID_CENTURY',
    (centuryDigit) => {
      const result = parseNationalId(`${centuryDigit}9005100100115`);
      expect(result).toEqual({
        valid: false,
        error: {
          code: 'INVALID_CENTURY',
          message: 'Century digit must be 2 (1900-1999) or 3 (2000-2099).',
        },
      });
    },
  );

  it.each([
    '29000100100115', // month 00
    '29013100100115', // month 13
    '29001000100115', // day 00
    '29001320100115', // Jan 32
    '29004310100115', // Apr 31
    '29006310100115', // Jun 31
    '29009310100115', // Sep 31
    '29011310100115', // Nov 31
  ])('rejects impossible calendar date %s with INVALID_DATE', (id) => {
    const result = parseNationalId(id);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error.code).toBe('INVALID_DATE');
    }
  });

  it.each(['', '2950815010013', '295081501001370', ' 29508150100137', '29508150100137 '])(
    'rejects incorrect length %j with INVALID_LENGTH',
    (id) => {
      const result = parseNationalId(id);
      expect(result.valid).toBe(false);
      if (!result.valid) {
        expect(result.error.code).toBe('INVALID_LENGTH');
      }
    },
  );

  it.each([
    '2950815010013a',
    '2950815-010013',
    '2950815 010013',
    '٢٩٥٠٨١٥٠١٠٠١٣٧', // Arabic-Indic digits
  ])('rejects non-ASCII-digit 14-char input %j with INVALID_FORMAT', (id) => {
    const result = parseNationalId(id);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error.code).toBe('INVALID_FORMAT');
    }
  });

  it.each([null, undefined, 29508150100137, {}, []])(
    'rejects non-string input %j with INVALID_TYPE',
    (input) => {
      // @ts-expect-error Testing runtime guard for untyped callers
      const result = parseNationalId(input);
      expect(result).toEqual({
        valid: false,
        error: {
          code: 'INVALID_TYPE',
          message: 'National ID must be a string.',
        },
      });
    },
  );

  it('never logs or leaks the raw National ID in outputs or error messages', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const validId = '29508150100137';
    const invalidId = '29508159900137';

    const validResult = parseNationalId(validId);
    const invalidResult = parseNationalId(invalidId);

    expect(JSON.stringify(validResult)).not.toContain(validId);
    expect(JSON.stringify(invalidResult)).not.toContain(invalidId);
    expect(logSpy).not.toHaveBeenCalled();
    expect(infoSpy).not.toHaveBeenCalled();
    expect(warnSpy).not.toHaveBeenCalled();
    expect(errorSpy).not.toHaveBeenCalled();

    vi.restoreAllMocks();
  });
});

describe('isValidNationalId', () => {
  it('returns true for structurally valid National IDs regardless of check digit', () => {
    expect(isValidNationalId('29508150100130')).toBe(true);
    expect(isValidNationalId('29508150100139')).toBe(true);
    expect(isValidNationalId('30411038800241')).toBe(true);
  });

  it('returns false for structurally invalid National IDs', () => {
    expect(isValidNationalId('19508150100137')).toBe(false);
    expect(isValidNationalId('29502300100137')).toBe(false);
    expect(isValidNationalId('29508159900137')).toBe(false);
    expect(isValidNationalId('2950815010013')).toBe(false);
  });
});
