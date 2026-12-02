import governoratesFile from './governorates.json' with { type: 'json' };
import type { NationalIdGovernorate } from '../national-id/types.js';

// TODO(verify): Confirm all 28 governorate codes (including 88 for births abroad) and
// official Arabic/English names against Civil Status Organization (قطاع الأحوال المدنية) / CAPMAS.

const GOVERNORATE_BY_CODE: ReadonlyMap<string, NationalIdGovernorate> = new Map(
  governoratesFile.governorates.map((entry) => [
    entry.code,
    {
      code: entry.code,
      nameAr: entry.nameAr,
      nameEn: entry.nameEn,
    },
  ]),
);

/**
 * Looks up a governorate entry by its 2-digit National ID governorate code.
 *
 * @param code - Two-digit governorate code extracted from digits 8-9 of the National ID.
 * @returns The matching governorate metadata, or `undefined` if unrecognized.
 */
export function findGovernorateByCode(code: string): NationalIdGovernorate | undefined {
  return GOVERNORATE_BY_CODE.get(code);
}
