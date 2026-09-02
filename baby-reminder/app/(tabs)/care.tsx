import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { FormField } from '@/components/FormField';
import { useApp } from '@/context/AppContext';
import {
  addCheckup,
  addGrowthRecord,
  addMedicalRecord,
  addMedicine,
  addVaccination,
  completeCheckup,
  logMedicine,
} from '@/lib/db';
import { formatDate, formatDateTime } from '@/lib/utils/format';

type Section = 'medical' | 'growth' | 'vaccines' | 'checkups' | 'medicine';

export default function CareScreen() {
  const {
    refresh,
    medicalRecords,
    growthRecords,
    vaccinations,
    checkups,
    medicines,
    medicineLogs,
  } = useApp();
  const [section, setSection] = useState<Section>('medical');

  const [medTitle, setMedTitle] = useState('');
  const [medNotes, setMedNotes] = useState('');
  const [medFileUri, setMedFileUri] = useState<string | null>(null);

  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [head, setHead] = useState('');

  const [vaccineName, setVaccineName] = useState('');
  const [vaccineDose, setVaccineDose] = useState('');

  const [checkupTitle, setCheckupTitle] = useState('');
  const [checkupDate, setCheckupDate] = useState(new Date().toISOString().slice(0, 10));

  const [medicineName, setMedicineName] = useState('');
  const [medicineDosage, setMedicineDosage] = useState('');
  const [medicineFrequency, setMedicineFrequency] = useState('');
  const [medicinePrescriber, setMedicinePrescriber] = useState('');
  const [medicineReaction, setMedicineReaction] = useState('');

  async function pickFile() {
    const result = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (!result.canceled && result.assets[0]) {
      setMedFileUri(result.assets[0].uri);
    }
  }

  async function saveMedical() {
    if (!medTitle.trim()) return;
    await addMedicalRecord({
      type: 'visit',
      title: medTitle.trim(),
      date: new Date().toISOString(),
      notes: medNotes.trim() || null,
      fileUri: medFileUri,
    });
    setMedTitle('');
    setMedNotes('');
    setMedFileUri(null);
    await refresh();
    Alert.alert('Saved', 'Medical record added.');
  }

  async function saveGrowth() {
    await addGrowthRecord({
      date: new Date().toISOString(),
      weightKg: weight ? Number(weight) : null,
      heightCm: height ? Number(height) : null,
      headCm: head ? Number(head) : null,
      notes: null,
    });
    setWeight('');
    setHeight('');
    setHead('');
    await refresh();
    Alert.alert('Saved', 'Growth record added.');
  }

  async function saveVaccine() {
    if (!vaccineName.trim()) return;
    await addVaccination({
      name: vaccineName.trim(),
      date: new Date().toISOString(),
      dose: vaccineDose.trim() || null,
      provider: null,
      notes: null,
    });
    setVaccineName('');
    setVaccineDose('');
    await refresh();
    Alert.alert('Saved', 'Vaccination recorded.');
  }

  async function saveCheckup() {
    if (!checkupTitle.trim()) return;
    await addCheckup({
      title: checkupTitle.trim(),
      dueDate: new Date(checkupDate).toISOString(),
    });
    setCheckupTitle('');
    await refresh();
    Alert.alert('Saved', 'Check-up reminder added.');
  }

  async function saveMedicine() {
    if (!medicineName.trim() || !medicineDosage.trim()) return;
    await addMedicine({
      name: medicineName.trim(),
      dosage: medicineDosage.trim(),
      frequency: medicineFrequency.trim() || null,
      scheduleType: medicineFrequency.trim() ? 'scheduled' : 'as_needed',
      timesJson: null,
      startDate: new Date().toISOString(),
      endDate: null,
      prescriber: medicinePrescriber.trim() || null,
      reactionNotes: medicineReaction.trim() || null,
      stockNotes: null,
      active: 1,
    });
    setMedicineName('');
    setMedicineDosage('');
    setMedicineFrequency('');
    setMedicinePrescriber('');
    setMedicineReaction('');
    await refresh();
    Alert.alert('Saved', 'Medicine added.');
  }

  const sections: { key: Section; label: string }[] = [
    { key: 'medical', label: 'Medical' },
    { key: 'growth', label: 'Growth' },
    { key: 'vaccines', label: 'Vaccines' },
    { key: 'checkups', label: 'Check-ups' },
    { key: 'medicine', label: 'Medicine' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabs}>
        {sections.map((item) => (
          <Pressable
            key={item.key}
            onPress={() => setSection(item.key)}
            style={[styles.tab, section === item.key && styles.tabActive]}>
            <Text style={[styles.tabText, section === item.key && styles.tabTextActive]}>{item.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {section === 'medical' ? (
        <>
          <Card title="Add medical record">
            <FormField label="Title" value={medTitle} onChangeText={setMedTitle} placeholder="Pediatric visit" />
            <FormField label="Notes" value={medNotes} onChangeText={setMedNotes} multiline />
            <Button title={medFileUri ? 'File attached' : 'Attach photo/PDF'} onPress={pickFile} variant="secondary" />
            <View style={styles.spacer} />
            <Button title="Save record" onPress={saveMedical} />
          </Card>
          {medicalRecords.map((record) => (
            <Card key={record.id}>
              <Text style={styles.itemTitle}>{record.title}</Text>
              <Text style={styles.meta}>{formatDate(record.date)}</Text>
              {record.notes ? <Text style={styles.meta}>{record.notes}</Text> : null}
              {record.fileUri ? <Text style={styles.meta}>Attachment saved</Text> : null}
            </Card>
          ))}
        </>
      ) : null}

      {section === 'growth' ? (
        <>
          <Card title="Add growth measurement">
            <FormField label="Weight (kg)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" />
            <FormField label="Height (cm)" value={height} onChangeText={setHeight} keyboardType="decimal-pad" />
            <FormField label="Head (cm)" value={head} onChangeText={setHead} keyboardType="decimal-pad" />
            <Button title="Save growth" onPress={saveGrowth} />
          </Card>
          {growthRecords.map((record) => (
            <Card key={record.id}>
              <Text style={styles.itemTitle}>{formatDate(record.date)}</Text>
              <Text style={styles.meta}>Weight: {record.weightKg ?? '—'} kg</Text>
              <Text style={styles.meta}>Height: {record.heightCm ?? '—'} cm</Text>
              <Text style={styles.meta}>Head: {record.headCm ?? '—'} cm</Text>
            </Card>
          ))}
        </>
      ) : null}

      {section === 'vaccines' ? (
        <>
          <Card title="Add vaccination">
            <FormField label="Vaccine name" value={vaccineName} onChangeText={setVaccineName} />
            <FormField label="Dose" value={vaccineDose} onChangeText={setVaccineDose} />
            <Button title="Save vaccination" onPress={saveVaccine} />
          </Card>
          {vaccinations.map((record) => (
            <Card key={record.id}>
              <Text style={styles.itemTitle}>{record.name}</Text>
              <Text style={styles.meta}>{formatDate(record.date)}</Text>
              {record.dose ? <Text style={styles.meta}>Dose: {record.dose}</Text> : null}
            </Card>
          ))}
        </>
      ) : null}

      {section === 'checkups' ? (
        <>
          <Card title="Add custom check-up">
            <FormField label="Title" value={checkupTitle} onChangeText={setCheckupTitle} />
            <FormField label="Due date (YYYY-MM-DD)" value={checkupDate} onChangeText={setCheckupDate} />
            <Button title="Save check-up" onPress={saveCheckup} />
          </Card>
          {checkups.map((checkup) => (
            <Card key={checkup.id}>
              <Text style={styles.itemTitle}>{checkup.title}</Text>
              <Text style={styles.meta}>Due: {formatDate(checkup.dueDate)}</Text>
              {checkup.completedDate ? (
                <Text style={styles.meta}>Completed: {formatDate(checkup.completedDate)}</Text>
              ) : (
                <View style={styles.spacer}>
                  <Button
                    title="Mark completed"
                    variant="secondary"
                    onPress={async () => {
                      await completeCheckup(checkup.id);
                      await refresh();
                    }}
                  />
                </View>
              )}
            </Card>
          ))}
        </>
      ) : null}

      {section === 'medicine' ? (
        <>
          <Card title="Add medicine">
            <FormField label="Name" value={medicineName} onChangeText={setMedicineName} />
            <FormField label="Dosage" value={medicineDosage} onChangeText={setMedicineDosage} />
            <FormField label="Frequency (optional)" value={medicineFrequency} onChangeText={setMedicineFrequency} />
            <FormField label="Prescriber" value={medicinePrescriber} onChangeText={setMedicinePrescriber} />
            <FormField label="Reaction notes" value={medicineReaction} onChangeText={setMedicineReaction} multiline />
            <Button title="Save medicine" onPress={saveMedicine} />
          </Card>
          {medicines.map((medicine) => (
            <Card key={medicine.id}>
              <Text style={styles.itemTitle}>{medicine.name}</Text>
              <Text style={styles.meta}>{medicine.dosage}</Text>
              <Text style={styles.meta}>{medicine.scheduleType === 'as_needed' ? 'As needed' : medicine.frequency}</Text>
              <View style={styles.row}>
                <Button
                  title="Taken"
                  variant="secondary"
                  onPress={async () => {
                    await logMedicine({ medicineId: medicine.id, status: 'taken' });
                    await refresh();
                  }}
                />
                <Button
                  title="Skipped"
                  variant="danger"
                  onPress={async () => {
                    await logMedicine({ medicineId: medicine.id, status: 'skipped' });
                    await refresh();
                  }}
                />
              </View>
            </Card>
          ))}
          {medicineLogs.slice(0, 10).map((log) => (
            <Card key={log.id}>
              <Text style={styles.meta}>
                {formatDateTime(log.takenAt)} — {log.status}
              </Text>
            </Card>
          ))}
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF7FA',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  tabs: {
    marginBottom: 12,
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3E8EE',
    marginRight: 8,
  },
  tabActive: {
    backgroundColor: '#C77D9A',
  },
  tabText: {
    color: '#5C3D4E',
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#5C3D4E',
    marginBottom: 4,
  },
  meta: {
    color: '#7A6670',
    marginBottom: 2,
  },
  spacer: {
    marginTop: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
});
