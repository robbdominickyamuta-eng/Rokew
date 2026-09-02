export interface WellBabyTemplate {
  title: string;
  daysAfterBirth: number;
}

export const WELL_BABY_CHECKUPS: WellBabyTemplate[] = [
  { title: 'Newborn check (3–5 days)', daysAfterBirth: 4 },
  { title: '2-week well-baby visit', daysAfterBirth: 14 },
  { title: '1-month well-baby visit', daysAfterBirth: 30 },
  { title: '2-month well-baby visit', daysAfterBirth: 60 },
  { title: '4-month well-baby visit', daysAfterBirth: 120 },
  { title: '6-month well-baby visit', daysAfterBirth: 180 },
  { title: '9-month well-baby visit', daysAfterBirth: 270 },
  { title: '12-month well-baby visit', daysAfterBirth: 365 },
  { title: '15-month well-baby visit', daysAfterBirth: 456 },
  { title: '18-month well-baby visit', daysAfterBirth: 548 },
  { title: '24-month well-baby visit', daysAfterBirth: 730 },
];
