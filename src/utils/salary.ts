import { TAX_RULES_2026 } from '../data/tax-rules-2026';

export interface TaxOptions {
  childCount: number;
  isUnder25: boolean;
  isMotherUnder30: boolean;
  isMotherOf2Plus: boolean;
  isNETAK: boolean; // NÉTAK: lifetime SZJA exemption for mothers of 3+ children (extended from 4+ in Oct 2025)
  taxYear: number;  // informational; branching not needed while only one year is supported
}

export interface SalaryBreakdown {
  brutto: number;
  szja: number;
  tbJarulekek: number;
  netto: number;
  munkaaltatoiKoltseg: number;
  szocho: number;
  adokedvezmeny: number;
  effektivAdo: number; // decimal 0–1
}

const RULES = TAX_RULES_2026;

function computeFamilyCreditSzja(brutto: number, childCount: number): number {
  if (childCount <= 0) return 0;
  const tier = childCount === 1 ? 1 : childCount === 2 ? 2 : 3;
  const allowancePerChild = RULES.FAMILY_CREDIT.allowancePerChild[tier];
  const totalAllowance = allowancePerChild * childCount;
  // Credit cannot reduce SZJA below 0
  const maxSzja = Math.round(brutto * RULES.SZJA_RATE);
  return Math.min(Math.round(totalAllowance * RULES.SZJA_RATE), maxSzja);
}

function computeFamilyCreditTb(brutto: number, childCount: number, szjaAlreadySaved: number): number {
  if (childCount <= 0) return 0;
  const tier = childCount === 1 ? 1 : childCount === 2 ? 2 : 3;
  const allowancePerChild = RULES.FAMILY_CREDIT.allowancePerChild[tier];
  const totalAllowance = allowancePerChild * childCount;
  const totalCredit = Math.round(totalAllowance * RULES.SZJA_RATE);
  // Any credit exceeding SZJA spills over to TB
  const spillover = Math.max(0, totalCredit - szjaAlreadySaved);
  const maxTb = Math.round(brutto * RULES.TB_RATE);
  return Math.min(spillover, maxTb);
}

export function calculateFromBrutto(brutto: number, options: TaxOptions): SalaryBreakdown {
  brutto = Math.max(0, Math.round(brutto));
  if (brutto === 0) return zeroBreakdown();

  const { childCount, isUnder25, isMotherUnder30, isMotherOf2Plus, isNETAK } = options;

  // SZJA base
  let szjaBase = brutto;

  // Under-25 exemption: full SZJA exemption up to the ceiling
  const hasSzjaExemption = isNETAK || isMotherUnder30 || isMotherOf2Plus || isUnder25;
  if (isUnder25 && !isMotherUnder30 && !isNETAK && !isMotherOf2Plus) {
    szjaBase = Math.max(0, brutto - Math.min(brutto, RULES.UNDER25_CEILING));
  }

  let szja = hasSzjaExemption && !isUnder25 ? 0 : Math.round(szjaBase * RULES.SZJA_RATE);

  // Family credit
  let familyCreditSzja = computeFamilyCreditSzja(brutto, childCount);
  familyCreditSzja = Math.min(familyCreditSzja, szja);
  szja = Math.max(0, szja - familyCreditSzja);

  let tbJarulekek = Math.round(brutto * RULES.TB_RATE);
  let familyCreditTb = computeFamilyCreditTb(brutto, childCount, familyCreditSzja);
  familyCreditTb = Math.min(familyCreditTb, tbJarulekek);
  tbJarulekek = Math.max(0, tbJarulekek - familyCreditTb);

  const adokedvezmeny = familyCreditSzja + familyCreditTb;
  const szocho = Math.round(brutto * RULES.SZOCHO_RATE);
  const netto = brutto - szja - tbJarulekek;
  const munkaaltatoiKoltseg = brutto + szocho;
  const totalTax = szja + tbJarulekek;
  const effektivAdo = brutto > 0 ? totalTax / brutto : 0;

  return {
    brutto,
    szja,
    tbJarulekek,
    netto,
    munkaaltatoiKoltseg,
    szocho,
    adokedvezmeny,
    effektivAdo,
  };
}

export function calculateFromNetto(netto: number, options: TaxOptions): SalaryBreakdown {
  netto = Math.max(0, Math.round(netto));
  if (netto === 0) return zeroBreakdown();

  // For the simple no-credits case: netto = brutto × 0.665, so brutto = netto / 0.665
  // For cases with credits, use iterative approximation
  const totalRate = 1 - RULES.SZJA_RATE - RULES.TB_RATE; // 0.665
  let bruttoEstimate = Math.round(netto / totalRate);

  // Refine with up to 10 iterations
  for (let i = 0; i < 10; i++) {
    const result = calculateFromBrutto(bruttoEstimate, options);
    const diff = netto - result.netto;
    if (Math.abs(diff) <= 1) break;
    bruttoEstimate += diff;
  }

  return calculateFromBrutto(bruttoEstimate, options);
}

function zeroBreakdown(): SalaryBreakdown {
  return {
    brutto: 0,
    szja: 0,
    tbJarulekek: 0,
    netto: 0,
    munkaaltatoiKoltseg: 0,
    szocho: 0,
    adokedvezmeny: 0,
    effektivAdo: 0,
  };
}
