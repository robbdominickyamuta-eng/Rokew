export type BreastSide = 'left' | 'right' | 'both' | 'bottle';

export interface Baby {
  id: string;
  name: string;
  birthDate: string;
  createdAt: string;
  updatedAt: string;
  deviceId: string;
}

export interface FeedLog {
  id: string;
  fedAt: string;
  durationMinutes: number | null;
  breastSide: BreastSide;
  bottleMl: number | null;
  supplementNotes: string | null;
  diaperWet: boolean;
  diaperDirty: boolean;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  deviceId: string;
  deleted: number;
}

export interface MedicalRecord {
  id: string;
  type: 'visit' | 'allergy' | 'condition' | 'other';
  title: string;
  date: string;
  notes: string | null;
  fileUri: string | null;
  createdAt: string;
  updatedAt: string;
  deviceId: string;
  deleted: number;
}

export interface GrowthRecord {
  id: string;
  date: string;
  weightKg: number | null;
  heightCm: number | null;
  headCm: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  deviceId: string;
  deleted: number;
}

export interface Vaccination {
  id: string;
  name: string;
  date: string;
  dose: string | null;
  provider: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  deviceId: string;
  deleted: number;
}

export interface Checkup {
  id: string;
  title: string;
  dueDate: string;
  completedDate: string | null;
  isAuto: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  deviceId: string;
  deleted: number;
}

export type MedicineScheduleType = 'scheduled' | 'as_needed';

export interface Medicine {
  id: string;
  name: string;
  dosage: string;
  frequency: string | null;
  scheduleType: MedicineScheduleType;
  timesJson: string | null;
  startDate: string | null;
  endDate: string | null;
  prescriber: string | null;
  reactionNotes: string | null;
  stockNotes: string | null;
  active: number;
  createdAt: string;
  updatedAt: string;
  deviceId: string;
  deleted: number;
}

export interface MedicineLog {
  id: string;
  medicineId: string;
  takenAt: string;
  status: 'taken' | 'skipped';
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  deviceId: string;
  deleted: number;
}

export interface StandardMilestone {
  id: string;
  milestoneKey: string;
  achievedAt: string | null;
  notes: string | null;
  photoUri: string | null;
  createdAt: string;
  updatedAt: string;
  deviceId: string;
  deleted: number;
}

export interface CustomMilestone {
  id: string;
  title: string;
  achievedAt: string;
  notes: string | null;
  photoUri: string | null;
  createdAt: string;
  updatedAt: string;
  deviceId: string;
  deleted: number;
}

export interface FeedingTimerState {
  lastFedAt: string | null;
  nextFeedAt: string | null;
}

export const FEED_INTERVAL_MS = 2.5 * 60 * 60 * 1000;

export type SyncTableName =
  | 'baby'
  | 'feed_logs'
  | 'medical_records'
  | 'growth_records'
  | 'vaccinations'
  | 'checkups'
  | 'medicines'
  | 'medicine_logs'
  | 'milestones_standard'
  | 'milestones_custom'
  | 'settings';

export interface SyncPayload {
  deviceId: string;
  pairingCode: string;
  tables: Partial<Record<SyncTableName, Record<string, unknown>[]>>;
}
