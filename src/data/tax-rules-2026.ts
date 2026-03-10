export interface TaxRules {
  TAX_YEAR: number;
  SZJA_RATE: number;
  TB_RATE: number;
  SZOCHO_RATE: number;
  MINIMUM_WAGE: number;
  UNDER25_CEILING: number;
  FAMILY_CREDIT: {
    /** Monthly tax base allowance per child (HUF) */
    allowancePerChild: {
      1: number; // 1 child
      2: number; // 2 children (per child)
      3: number; // 3+ children (per child)
    };
    /** Resulting monthly net savings per child (HUF) = allowance × SZJA_RATE */
    netSavingsPerChild: {
      1: number;
      2: number;
      3: number;
    };
  };
  /** Monthly tax base reduction for first-marriage allowance (HUF) */
  FIRST_MARRIAGE_REDUCTION: number;
}

export const TAX_RULES_2026: TaxRules = {
  TAX_YEAR: 2026,
  SZJA_RATE: 0.15,
  TB_RATE: 0.185,
  SZOCHO_RATE: 0.13,
  MINIMUM_WAGE: 322_800,
  UNDER25_CEILING: 693_740,
  FAMILY_CREDIT: {
    allowancePerChild: {
      1: 133_340,
      2: 266_660,
      3: 440_000,
    },
    netSavingsPerChild: {
      1: 20_000,
      2: 40_000,
      3: 66_000,
    },
  },
  FIRST_MARRIAGE_REDUCTION: 33_335,
};
