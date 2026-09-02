import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Baby,
  Checkup,
  CustomMilestone,
  FeedLog,
  FeedingTimerState,
  GrowthRecord,
  MedicalRecord,
  Medicine,
  MedicineLog,
  StandardMilestone,
  Vaccination,
} from '@/lib/types';
import {
  completeCheckup,
  getBaby,
  getCheckups,
  getCustomMilestones,
  getFeedingTimer,
  getFeedLogs,
  getGrowthRecords,
  getMedicalRecords,
  getMedicineLogs,
  getMedicines,
  getStandardMilestones,
  getVaccinations,
  initDatabase,
  logFeed,
  saveBaby,
} from '@/lib/db';
import { scheduleFeedReminder, setupNotifications } from '@/lib/notifications';

interface AppContextValue {
  ready: boolean;
  baby: Baby | null;
  timer: FeedingTimerState;
  feeds: FeedLog[];
  medicalRecords: MedicalRecord[];
  growthRecords: GrowthRecord[];
  vaccinations: Vaccination[];
  checkups: Checkup[];
  medicines: Medicine[];
  medicineLogs: MedicineLog[];
  standardMilestones: StandardMilestone[];
  customMilestones: CustomMilestone[];
  refresh: () => Promise<void>;
  setupBaby: (name: string, birthDate: string) => Promise<void>;
  recordFeed: (input: Parameters<typeof logFeed>[0]) => Promise<FeedLog>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [baby, setBaby] = useState<Baby | null>(null);
  const [timer, setTimer] = useState<FeedingTimerState>({ lastFedAt: null, nextFeedAt: null });
  const [feeds, setFeeds] = useState<FeedLog[]>([]);
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);
  const [growthRecords, setGrowthRecords] = useState<GrowthRecord[]>([]);
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [checkups, setCheckups] = useState<Checkup[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [medicineLogs, setMedicineLogs] = useState<MedicineLog[]>([]);
  const [standardMilestones, setStandardMilestones] = useState<StandardMilestone[]>([]);
  const [customMilestones, setCustomMilestones] = useState<CustomMilestone[]>([]);

  const refresh = useCallback(async () => {
    const [
      babyData,
      timerData,
      feedData,
      medicalData,
      growthData,
      vaccinationData,
      checkupData,
      medicineData,
      medicineLogData,
      standardData,
      customData,
    ] = await Promise.all([
      getBaby(),
      getFeedingTimer(),
      getFeedLogs(),
      getMedicalRecords(),
      getGrowthRecords(),
      getVaccinations(),
      getCheckups(),
      getMedicines(),
      getMedicineLogs(),
      getStandardMilestones(),
      getCustomMilestones(),
    ]);

    setBaby(babyData);
    setTimer(timerData);
    setFeeds(feedData);
    setMedicalRecords(medicalData);
    setGrowthRecords(growthData);
    setVaccinations(vaccinationData);
    setCheckups(checkupData);
    setMedicines(medicineData);
    setMedicineLogs(medicineLogData);
    setStandardMilestones(standardData);
    setCustomMilestones(customData);

    if (timerData.nextFeedAt) {
      await scheduleFeedReminder(timerData.nextFeedAt);
    }
  }, []);

  useEffect(() => {
    async function bootstrap() {
      await initDatabase();
      await setupNotifications();
      await refresh();
      setReady(true);
    }

    void bootstrap();
  }, [refresh]);

  const setupBaby = useCallback(
    async (name: string, birthDate: string) => {
      await saveBaby(name, birthDate);
      await refresh();
    },
    [refresh]
  );

  const recordFeed = useCallback(
    async (input: Parameters<typeof logFeed>[0]) => {
      const feed = await logFeed(input);
      await refresh();
      return feed;
    },
    [refresh]
  );

  const value = useMemo(
    () => ({
      ready,
      baby,
      timer,
      feeds,
      medicalRecords,
      growthRecords,
      vaccinations,
      checkups,
      medicines,
      medicineLogs,
      standardMilestones,
      customMilestones,
      refresh,
      setupBaby,
      recordFeed,
    }),
    [
      ready,
      baby,
      timer,
      feeds,
      medicalRecords,
      growthRecords,
      vaccinations,
      checkups,
      medicines,
      medicineLogs,
      standardMilestones,
      customMilestones,
      refresh,
      setupBaby,
      recordFeed,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
