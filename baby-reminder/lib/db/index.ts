import * as SQLite from 'expo-sqlite';
import { WELL_BABY_CHECKUPS } from '@/lib/constants/wellBabyCheckups';
import { STANDARD_MILESTONES } from '@/lib/constants/standardMilestones';
import { getDeviceId, nowIso } from '@/lib/device';
import {
  Baby,
  BreastSide,
  Checkup,
  CustomMilestone,
  FEED_INTERVAL_MS,
  FeedLog,
  FeedingTimerState,
  GrowthRecord,
  MedicalRecord,
  Medicine,
  MedicineLog,
  StandardMilestone,
  Vaccination,
} from '@/lib/types';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('baby_reminder.db');
  }
  return dbPromise;
}

export async function initDatabase(): Promise<void> {
  const db = await getDb();

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      device_id TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS baby (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      birth_date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      device_id TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS feed_logs (
      id TEXT PRIMARY KEY NOT NULL,
      fed_at TEXT NOT NULL,
      duration_minutes INTEGER,
      breast_side TEXT NOT NULL,
      bottle_ml INTEGER,
      supplement_notes TEXT,
      diaper_wet INTEGER NOT NULL DEFAULT 0,
      diaper_dirty INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      device_id TEXT NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS medical_records (
      id TEXT PRIMARY KEY NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      notes TEXT,
      file_uri TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      device_id TEXT NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS growth_records (
      id TEXT PRIMARY KEY NOT NULL,
      date TEXT NOT NULL,
      weight_kg REAL,
      height_cm REAL,
      head_cm REAL,
      notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      device_id TEXT NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS vaccinations (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      date TEXT NOT NULL,
      dose TEXT,
      provider TEXT,
      notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      device_id TEXT NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS checkups (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      due_date TEXT NOT NULL,
      completed_date TEXT,
      is_auto INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      device_id TEXT NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS medicines (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      dosage TEXT NOT NULL,
      frequency TEXT,
      schedule_type TEXT NOT NULL,
      times_json TEXT,
      start_date TEXT,
      end_date TEXT,
      prescriber TEXT,
      reaction_notes TEXT,
      stock_notes TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      device_id TEXT NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS medicine_logs (
      id TEXT PRIMARY KEY NOT NULL,
      medicine_id TEXT NOT NULL,
      taken_at TEXT NOT NULL,
      status TEXT NOT NULL,
      notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      device_id TEXT NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS milestones_standard (
      id TEXT PRIMARY KEY NOT NULL,
      milestone_key TEXT NOT NULL,
      achieved_at TEXT,
      notes TEXT,
      photo_uri TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      device_id TEXT NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS milestones_custom (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      achieved_at TEXT NOT NULL,
      notes TEXT,
      photo_uri TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      device_id TEXT NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0
    );
  `);
}

function createId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    const value = char === 'x' ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

async function setSetting(key: string, value: string): Promise<void> {
  const db = await getDb();
  const deviceId = await getDeviceId();
  const updatedAt = nowIso();
  await db.runAsync(
    `INSERT INTO settings (key, value, updated_at, device_id) VALUES (?, ?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, device_id = excluded.device_id`,
    [key, value, updatedAt, deviceId]
  );
}

async function getSetting(key: string): Promise<string | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    [key]
  );
  return row?.value ?? null;
}

export async function getBaby(): Promise<Baby | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{
    id: string;
    name: string;
    birth_date: string;
    created_at: string;
    updated_at: string;
    device_id: string;
  }>('SELECT * FROM baby LIMIT 1');

  if (!row) return null;

  return {
    id: row.id,
    name: row.name,
    birthDate: row.birth_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deviceId: row.device_id,
  };
}

export async function saveBaby(name: string, birthDate: string): Promise<Baby> {
  const db = await getDb();
  const deviceId = await getDeviceId();
  const existing = await getBaby();
  const timestamp = nowIso();

  if (existing) {
    await db.runAsync(
      'UPDATE baby SET name = ?, birth_date = ?, updated_at = ?, device_id = ? WHERE id = ?',
      [name, birthDate, timestamp, deviceId, existing.id]
    );
    return { ...existing, name, birthDate, updatedAt: timestamp, deviceId };
  }

  const baby: Baby = {
    id: createId(),
    name,
    birthDate,
    createdAt: timestamp,
    updatedAt: timestamp,
    deviceId,
  };

  await db.runAsync(
    'INSERT INTO baby (id, name, birth_date, created_at, updated_at, device_id) VALUES (?, ?, ?, ?, ?, ?)',
    [baby.id, baby.name, baby.birthDate, baby.createdAt, baby.updatedAt, baby.deviceId]
  );

  await seedWellBabyCheckups(baby.birthDate);
  await seedStandardMilestones();

  return baby;
}

async function seedWellBabyCheckups(birthDate: string): Promise<void> {
  const db = await getDb();
  const deviceId = await getDeviceId();
  const birth = new Date(birthDate);

  for (const template of WELL_BABY_CHECKUPS) {
    const due = new Date(birth);
    due.setDate(due.getDate() + template.daysAfterBirth);
    const timestamp = nowIso();
    const id = createId();

    await db.runAsync(
      `INSERT OR IGNORE INTO checkups (id, title, due_date, completed_date, is_auto, notes, created_at, updated_at, device_id, deleted)
       SELECT ?, ?, ?, NULL, 1, NULL, ?, ?, ?, 0
       WHERE NOT EXISTS (SELECT 1 FROM checkups WHERE title = ? AND is_auto = 1 AND deleted = 0)`,
      [id, template.title, due.toISOString(), timestamp, timestamp, deviceId, template.title]
    );
  }
}

async function seedStandardMilestones(): Promise<void> {
  const db = await getDb();
  const deviceId = await getDeviceId();

  for (const milestone of STANDARD_MILESTONES) {
    const existing = await db.getFirstAsync(
      'SELECT id FROM milestones_standard WHERE milestone_key = ? AND deleted = 0',
      [milestone.key]
    );
    if (existing) continue;

    const timestamp = nowIso();
    await db.runAsync(
      `INSERT INTO milestones_standard (id, milestone_key, achieved_at, notes, photo_uri, created_at, updated_at, device_id, deleted)
       VALUES (?, ?, NULL, NULL, NULL, ?, ?, ?, 0)`,
      [createId(), milestone.key, timestamp, timestamp, deviceId]
    );
  }
}

export async function getFeedingTimer(): Promise<FeedingTimerState> {
  const lastFedAt = await getSetting('last_fed_at');
  const nextFeedAt = await getSetting('next_feed_at');
  return { lastFedAt, nextFeedAt };
}

export async function setFeedingTimer(lastFedAt: string, nextFeedAt: string): Promise<void> {
  await setSetting('last_fed_at', lastFedAt);
  await setSetting('next_feed_at', nextFeedAt);
}

export async function logFeed(input: {
  fedAt?: string;
  durationMinutes?: number | null;
  breastSide: BreastSide;
  bottleMl?: number | null;
  supplementNotes?: string | null;
  diaperWet: boolean;
  diaperDirty: boolean;
  notes?: string | null;
}): Promise<FeedLog> {
  const db = await getDb();
  const deviceId = await getDeviceId();
  const timestamp = nowIso();
  const fedAt = input.fedAt ?? timestamp;

  const feed: FeedLog = {
    id: createId(),
    fedAt,
    durationMinutes: input.durationMinutes ?? null,
    breastSide: input.breastSide,
    bottleMl: input.bottleMl ?? null,
    supplementNotes: input.supplementNotes ?? null,
    diaperWet: input.diaperWet,
    diaperDirty: input.diaperDirty,
    notes: input.notes ?? null,
    createdAt: timestamp,
    updatedAt: timestamp,
    deviceId,
    deleted: 0,
  };

  await db.runAsync(
    `INSERT INTO feed_logs (id, fed_at, duration_minutes, breast_side, bottle_ml, supplement_notes, diaper_wet, diaper_dirty, notes, created_at, updated_at, device_id, deleted)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
    [
      feed.id,
      feed.fedAt,
      feed.durationMinutes,
      feed.breastSide,
      feed.bottleMl,
      feed.supplementNotes,
      feed.diaperWet ? 1 : 0,
      feed.diaperDirty ? 1 : 0,
      feed.notes,
      feed.createdAt,
      feed.updatedAt,
      feed.deviceId,
    ]
  );

  const nextFeedAt = new Date(new Date(fedAt).getTime() + FEED_INTERVAL_MS).toISOString();
  await setFeedingTimer(fedAt, nextFeedAt);

  return feed;
}

function mapFeedRow(row: Record<string, unknown>): FeedLog {
  return {
    id: row.id as string,
    fedAt: row.fed_at as string,
    durationMinutes: row.duration_minutes as number | null,
    breastSide: row.breast_side as BreastSide,
    bottleMl: row.bottle_ml as number | null,
    supplementNotes: row.supplement_notes as string | null,
    diaperWet: Boolean(row.diaper_wet),
    diaperDirty: Boolean(row.diaper_dirty),
    notes: row.notes as string | null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    deviceId: row.device_id as string,
    deleted: row.deleted as number,
  };
}

export async function getFeedLogs(limit = 50): Promise<FeedLog[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM feed_logs WHERE deleted = 0 ORDER BY fed_at DESC LIMIT ?',
    [limit]
  );
  return rows.map(mapFeedRow);
}

export async function getMedicalRecords(): Promise<MedicalRecord[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM medical_records WHERE deleted = 0 ORDER BY date DESC'
  );
  return rows.map((row) => ({
    id: row.id as string,
    type: row.type as MedicalRecord['type'],
    title: row.title as string,
    date: row.date as string,
    notes: row.notes as string | null,
    fileUri: row.file_uri as string | null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    deviceId: row.device_id as string,
    deleted: row.deleted as number,
  }));
}

export async function addMedicalRecord(input: Omit<MedicalRecord, 'id' | 'createdAt' | 'updatedAt' | 'deviceId' | 'deleted'>): Promise<MedicalRecord> {
  const db = await getDb();
  const deviceId = await getDeviceId();
  const timestamp = nowIso();
  const record: MedicalRecord = {
    ...input,
    id: createId(),
    createdAt: timestamp,
    updatedAt: timestamp,
    deviceId,
    deleted: 0,
  };

  await db.runAsync(
    `INSERT INTO medical_records (id, type, title, date, notes, file_uri, created_at, updated_at, device_id, deleted)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
    [record.id, record.type, record.title, record.date, record.notes, record.fileUri, record.createdAt, record.updatedAt, record.deviceId]
  );

  return record;
}

export async function getGrowthRecords(): Promise<GrowthRecord[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM growth_records WHERE deleted = 0 ORDER BY date DESC'
  );
  return rows.map((row) => ({
    id: row.id as string,
    date: row.date as string,
    weightKg: row.weight_kg as number | null,
    heightCm: row.height_cm as number | null,
    headCm: row.head_cm as number | null,
    notes: row.notes as string | null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    deviceId: row.device_id as string,
    deleted: row.deleted as number,
  }));
}

export async function addGrowthRecord(input: Omit<GrowthRecord, 'id' | 'createdAt' | 'updatedAt' | 'deviceId' | 'deleted'>): Promise<GrowthRecord> {
  const db = await getDb();
  const deviceId = await getDeviceId();
  const timestamp = nowIso();
  const record: GrowthRecord = {
    ...input,
    id: createId(),
    createdAt: timestamp,
    updatedAt: timestamp,
    deviceId,
    deleted: 0,
  };

  await db.runAsync(
    `INSERT INTO growth_records (id, date, weight_kg, height_cm, head_cm, notes, created_at, updated_at, device_id, deleted)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
    [record.id, record.date, record.weightKg, record.heightCm, record.headCm, record.notes, record.createdAt, record.updatedAt, record.deviceId]
  );

  return record;
}

export async function getVaccinations(): Promise<Vaccination[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM vaccinations WHERE deleted = 0 ORDER BY date DESC'
  );
  return rows.map((row) => ({
    id: row.id as string,
    name: row.name as string,
    date: row.date as string,
    dose: row.dose as string | null,
    provider: row.provider as string | null,
    notes: row.notes as string | null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    deviceId: row.device_id as string,
    deleted: row.deleted as number,
  }));
}

export async function addVaccination(input: Omit<Vaccination, 'id' | 'createdAt' | 'updatedAt' | 'deviceId' | 'deleted'>): Promise<Vaccination> {
  const db = await getDb();
  const deviceId = await getDeviceId();
  const timestamp = nowIso();
  const record: Vaccination = {
    ...input,
    id: createId(),
    createdAt: timestamp,
    updatedAt: timestamp,
    deviceId,
    deleted: 0,
  };

  await db.runAsync(
    `INSERT INTO vaccinations (id, name, date, dose, provider, notes, created_at, updated_at, device_id, deleted)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
    [record.id, record.name, record.date, record.dose, record.provider, record.notes, record.createdAt, record.updatedAt, record.deviceId]
  );

  return record;
}

export async function getCheckups(): Promise<Checkup[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM checkups WHERE deleted = 0 ORDER BY due_date ASC'
  );
  return rows.map((row) => ({
    id: row.id as string,
    title: row.title as string,
    dueDate: row.due_date as string,
    completedDate: row.completed_date as string | null,
    isAuto: row.is_auto as number,
    notes: row.notes as string | null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    deviceId: row.device_id as string,
    deleted: row.deleted as number,
  }));
}

export async function addCheckup(input: {
  title: string;
  dueDate: string;
  notes?: string | null;
}): Promise<Checkup> {
  const db = await getDb();
  const deviceId = await getDeviceId();
  const timestamp = nowIso();
  const checkup: Checkup = {
    id: createId(),
    title: input.title,
    dueDate: input.dueDate,
    completedDate: null,
    isAuto: 0,
    notes: input.notes ?? null,
    createdAt: timestamp,
    updatedAt: timestamp,
    deviceId,
    deleted: 0,
  };

  await db.runAsync(
    `INSERT INTO checkups (id, title, due_date, completed_date, is_auto, notes, created_at, updated_at, device_id, deleted)
     VALUES (?, ?, ?, NULL, 0, ?, ?, ?, ?, 0)`,
    [checkup.id, checkup.title, checkup.dueDate, checkup.notes, checkup.createdAt, checkup.updatedAt, checkup.deviceId]
  );

  return checkup;
}

export async function completeCheckup(id: string): Promise<void> {
  const db = await getDb();
  const deviceId = await getDeviceId();
  const timestamp = nowIso();
  await db.runAsync(
    'UPDATE checkups SET completed_date = ?, updated_at = ?, device_id = ? WHERE id = ?',
    [timestamp, timestamp, deviceId, id]
  );
}

export async function getMedicines(): Promise<Medicine[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM medicines WHERE deleted = 0 ORDER BY active DESC, name ASC'
  );
  return rows.map((row) => ({
    id: row.id as string,
    name: row.name as string,
    dosage: row.dosage as string,
    frequency: row.frequency as string | null,
    scheduleType: row.schedule_type as Medicine['scheduleType'],
    timesJson: row.times_json as string | null,
    startDate: row.start_date as string | null,
    endDate: row.end_date as string | null,
    prescriber: row.prescriber as string | null,
    reactionNotes: row.reaction_notes as string | null,
    stockNotes: row.stock_notes as string | null,
    active: row.active as number,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    deviceId: row.device_id as string,
    deleted: row.deleted as number,
  }));
}

export async function addMedicine(input: Omit<Medicine, 'id' | 'createdAt' | 'updatedAt' | 'deviceId' | 'deleted'>): Promise<Medicine> {
  const db = await getDb();
  const deviceId = await getDeviceId();
  const timestamp = nowIso();
  const medicine: Medicine = {
    ...input,
    id: createId(),
    createdAt: timestamp,
    updatedAt: timestamp,
    deviceId,
    deleted: 0,
  };

  await db.runAsync(
    `INSERT INTO medicines (id, name, dosage, frequency, schedule_type, times_json, start_date, end_date, prescriber, reaction_notes, stock_notes, active, created_at, updated_at, device_id, deleted)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
    [
      medicine.id,
      medicine.name,
      medicine.dosage,
      medicine.frequency,
      medicine.scheduleType,
      medicine.timesJson,
      medicine.startDate,
      medicine.endDate,
      medicine.prescriber,
      medicine.reactionNotes,
      medicine.stockNotes,
      medicine.active,
      medicine.createdAt,
      medicine.updatedAt,
      medicine.deviceId,
    ]
  );

  return medicine;
}

export async function logMedicine(input: {
  medicineId: string;
  status: 'taken' | 'skipped';
  notes?: string | null;
}): Promise<MedicineLog> {
  const db = await getDb();
  const deviceId = await getDeviceId();
  const timestamp = nowIso();
  const log: MedicineLog = {
    id: createId(),
    medicineId: input.medicineId,
    takenAt: timestamp,
    status: input.status,
    notes: input.notes ?? null,
    createdAt: timestamp,
    updatedAt: timestamp,
    deviceId,
    deleted: 0,
  };

  await db.runAsync(
    `INSERT INTO medicine_logs (id, medicine_id, taken_at, status, notes, created_at, updated_at, device_id, deleted)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)`,
    [log.id, log.medicineId, log.takenAt, log.status, log.notes, log.createdAt, log.updatedAt, log.deviceId]
  );

  return log;
}

export async function getMedicineLogs(medicineId?: string): Promise<MedicineLog[]> {
  const db = await getDb();
  const rows = medicineId
    ? await db.getAllAsync<Record<string, unknown>>(
        'SELECT * FROM medicine_logs WHERE deleted = 0 AND medicine_id = ? ORDER BY taken_at DESC',
        [medicineId]
      )
    : await db.getAllAsync<Record<string, unknown>>(
        'SELECT * FROM medicine_logs WHERE deleted = 0 ORDER BY taken_at DESC LIMIT 100'
      );

  return rows.map((row) => ({
    id: row.id as string,
    medicineId: row.medicine_id as string,
    takenAt: row.taken_at as string,
    status: row.status as MedicineLog['status'],
    notes: row.notes as string | null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    deviceId: row.device_id as string,
    deleted: row.deleted as number,
  }));
}

export async function getStandardMilestones(): Promise<StandardMilestone[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM milestones_standard WHERE deleted = 0 ORDER BY milestone_key ASC'
  );
  return rows.map((row) => ({
    id: row.id as string,
    milestoneKey: row.milestone_key as string,
    achievedAt: row.achieved_at as string | null,
    notes: row.notes as string | null,
    photoUri: row.photo_uri as string | null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    deviceId: row.device_id as string,
    deleted: row.deleted as number,
  }));
}

export async function achieveStandardMilestone(id: string, notes?: string | null, photoUri?: string | null): Promise<void> {
  const db = await getDb();
  const deviceId = await getDeviceId();
  const timestamp = nowIso();
  await db.runAsync(
    'UPDATE milestones_standard SET achieved_at = ?, notes = ?, photo_uri = ?, updated_at = ?, device_id = ? WHERE id = ?',
    [timestamp, notes ?? null, photoUri ?? null, timestamp, deviceId, id]
  );
}

export async function getCustomMilestones(): Promise<CustomMilestone[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM milestones_custom WHERE deleted = 0 ORDER BY achieved_at DESC'
  );
  return rows.map((row) => ({
    id: row.id as string,
    title: row.title as string,
    achievedAt: row.achieved_at as string,
    notes: row.notes as string | null,
    photoUri: row.photo_uri as string | null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    deviceId: row.device_id as string,
    deleted: row.deleted as number,
  }));
}

export async function addCustomMilestone(input: {
  title: string;
  achievedAt: string;
  notes?: string | null;
  photoUri?: string | null;
}): Promise<CustomMilestone> {
  const db = await getDb();
  const deviceId = await getDeviceId();
  const timestamp = nowIso();
  const milestone: CustomMilestone = {
    id: createId(),
    title: input.title,
    achievedAt: input.achievedAt,
    notes: input.notes ?? null,
    photoUri: input.photoUri ?? null,
    createdAt: timestamp,
    updatedAt: timestamp,
    deviceId,
    deleted: 0,
  };

  await db.runAsync(
    `INSERT INTO milestones_custom (id, title, achieved_at, notes, photo_uri, created_at, updated_at, device_id, deleted)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)`,
    [milestone.id, milestone.title, milestone.achievedAt, milestone.notes, milestone.photoUri, milestone.createdAt, milestone.updatedAt, milestone.deviceId]
  );

  return milestone;
}

export async function getPairingCode(): Promise<string> {
  const existing = await getSetting('pairing_code');
  if (existing) return existing;
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  await setSetting('pairing_code', code);
  return code;
}

export async function regeneratePairingCode(): Promise<string> {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  await setSetting('pairing_code', code);
  return code;
}

export const SYNC_TABLES = [
  'baby',
  'feed_logs',
  'medical_records',
  'growth_records',
  'vaccinations',
  'checkups',
  'medicines',
  'medicine_logs',
  'milestones_standard',
  'milestones_custom',
  'settings',
] as const;

export async function exportSyncTables(): Promise<Record<string, Record<string, unknown>[]>> {
  const db = await getDb();
  const result: Record<string, Record<string, unknown>[]> = {};

  for (const table of SYNC_TABLES) {
    const rows = await db.getAllAsync<Record<string, unknown>>(`SELECT * FROM ${table}`);
    result[table] = rows;
  }

  return result;
}

function bindRowValues(row: Record<string, unknown>, columns: string[]): SQLite.SQLiteBindValue[] {
  return columns.map((col) => {
    const value = row[col];
    if (value === null || value === undefined) return null;
    if (typeof value === 'string' || typeof value === 'number') return value;
    return String(value);
  });
}

export async function mergeSyncTables(incoming: Record<string, Record<string, unknown>[]>): Promise<void> {
  const db = await getDb();

  await db.execAsync('BEGIN TRANSACTION');
  try {
    for (const table of SYNC_TABLES) {
      const rows = incoming[table] ?? [];
      for (const row of rows) {
        if (table === 'settings') {
          const key = row.key as string;
          const existing = await db.getFirstAsync<{ updated_at: string }>(
            'SELECT updated_at FROM settings WHERE key = ?',
            [key]
          );
          if (!existing || String(row.updated_at) > existing.updated_at) {
            await db.runAsync(
              `INSERT INTO settings (key, value, updated_at, device_id) VALUES (?, ?, ?, ?)
               ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, device_id = excluded.device_id`,
              [
                String(row.key),
                String(row.value),
                String(row.updated_at),
                String(row.device_id),
              ]
            );
          }
          continue;
        }

        const id = row.id as string;
        const existing = await db.getFirstAsync<{ updated_at: string }>(
          `SELECT updated_at FROM ${table} WHERE id = ?`,
          [id]
        );

        if (!existing || String(row.updated_at) > existing.updated_at) {
          const columns = Object.keys(row);
          const placeholders = columns.map(() => '?').join(', ');
          const updates = columns.filter((c) => c !== 'id').map((col) => `${col} = excluded.${col}`).join(', ');

          await db.runAsync(
            `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})
             ON CONFLICT(id) DO UPDATE SET ${updates}`,
            bindRowValues(row, columns)
          );
        }
      }
    }
    await db.execAsync('COMMIT');
  } catch (error) {
    await db.execAsync('ROLLBACK');
    throw error;
  }
}
