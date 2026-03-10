export interface BudgetProfile {
  housing: number;    // monthly rent HUF
  utilities: number;  // electricity, gas, water, internet
  groceries: number;  // food shopping
  transport: number;  // monthly pass or fuel equivalent
  leisure: number;    // dining out, entertainment, hobbies
}

export interface CityData {
  id: string;
  name: string;
  costIndex: number;  // Budapest = 100
  single: BudgetProfile;
  family: BudgetProfile;  // 2-person, 1-2BR apartment
}

export const CITIES_2026: CityData[] = [
  {
    id: 'budapest', name: 'Budapest', costIndex: 100,
    single: { housing: 185_000, utilities: 35_000, groceries: 70_000, transport: 9_500, leisure: 40_000 },
    family: { housing: 280_000, utilities: 50_000, groceries: 130_000, transport: 19_000, leisure: 60_000 },
  },
  {
    id: 'gyor', name: 'Győr', costIndex: 82,
    single: { housing: 140_000, utilities: 30_000, groceries: 63_000, transport: 8_000, leisure: 28_000 },
    family: { housing: 210_000, utilities: 43_000, groceries: 118_000, transport: 16_000, leisure: 44_000 },
  },
  {
    id: 'sopron', name: 'Sopron', costIndex: 78,
    single: { housing: 130_000, utilities: 29_000, groceries: 61_000, transport: 7_500, leisure: 26_000 },
    family: { housing: 195_000, utilities: 42_000, groceries: 115_000, transport: 15_000, leisure: 41_000 },
  },
  {
    id: 'szekesfehervar', name: 'Székesfehérvár', costIndex: 74,
    single: { housing: 110_000, utilities: 28_000, groceries: 60_000, transport: 7_500, leisure: 24_000 },
    family: { housing: 170_000, utilities: 40_000, groceries: 112_000, transport: 15_000, leisure: 38_000 },
  },
  {
    id: 'debrecen', name: 'Debrecen', costIndex: 65,
    single: { housing: 110_000, utilities: 27_000, groceries: 59_000, transport: 7_000, leisure: 22_000 },
    family: { housing: 165_000, utilities: 39_000, groceries: 110_000, transport: 14_000, leisure: 35_000 },
  },
  {
    id: 'szeged', name: 'Szeged', costIndex: 63,
    single: { housing: 105_000, utilities: 27_000, groceries: 58_000, transport: 7_000, leisure: 21_000 },
    family: { housing: 160_000, utilities: 39_000, groceries: 108_000, transport: 14_000, leisure: 34_000 },
  },
  {
    id: 'pecs', name: 'Pécs', costIndex: 62,
    single: { housing: 100_000, utilities: 27_000, groceries: 57_000, transport: 7_000, leisure: 20_000 },
    family: { housing: 155_000, utilities: 38_000, groceries: 106_000, transport: 14_000, leisure: 33_000 },
  },
  {
    id: 'veszprem', name: 'Veszprém', costIndex: 70,
    single: { housing: 100_000, utilities: 27_000, groceries: 60_000, transport: 7_500, leisure: 23_000 },
    family: { housing: 155_000, utilities: 39_000, groceries: 112_000, transport: 15_000, leisure: 36_000 },
  },
  {
    id: 'kecskemet', name: 'Kecskemét', costIndex: 68,
    single: { housing: 100_000, utilities: 27_000, groceries: 59_000, transport: 7_000, leisure: 22_000 },
    family: { housing: 155_000, utilities: 39_000, groceries: 110_000, transport: 14_000, leisure: 35_000 },
  },
  {
    id: 'szombathely', name: 'Szombathely', costIndex: 66,
    single: { housing: 95_000, utilities: 27_000, groceries: 58_000, transport: 7_000, leisure: 21_000 },
    family: { housing: 148_000, utilities: 38_000, groceries: 108_000, transport: 14_000, leisure: 33_000 },
  },
  {
    id: 'tatabanya', name: 'Tatabánya', costIndex: 68,
    single: { housing: 95_000, utilities: 27_000, groceries: 59_000, transport: 7_500, leisure: 22_000 },
    family: { housing: 148_000, utilities: 38_000, groceries: 110_000, transport: 15_000, leisure: 35_000 },
  },
  {
    id: 'eger', name: 'Eger', costIndex: 61,
    single: { housing: 90_000, utilities: 26_000, groceries: 57_000, transport: 6_500, leisure: 20_000 },
    family: { housing: 140_000, utilities: 37_000, groceries: 106_000, transport: 13_000, leisure: 32_000 },
  },
  {
    id: 'nyiregyhaza', name: 'Nyíregyháza', costIndex: 57,
    single: { housing: 85_000, utilities: 26_000, groceries: 56_000, transport: 6_500, leisure: 18_000 },
    family: { housing: 132_000, utilities: 37_000, groceries: 104_000, transport: 13_000, leisure: 29_000 },
  },
  {
    id: 'szolnok', name: 'Szolnok', costIndex: 56,
    single: { housing: 80_000, utilities: 25_000, groceries: 55_000, transport: 6_500, leisure: 17_000 },
    family: { housing: 125_000, utilities: 36_000, groceries: 102_000, transport: 13_000, leisure: 27_000 },
  },
  {
    id: 'miskolc', name: 'Miskolc', costIndex: 54,
    single: { housing: 75_000, utilities: 25_000, groceries: 55_000, transport: 6_000, leisure: 16_000 },
    family: { housing: 118_000, utilities: 36_000, groceries: 102_000, transport: 12_000, leisure: 26_000 },
  },
];
