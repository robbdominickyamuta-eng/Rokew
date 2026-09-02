import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { FormField } from '@/components/FormField';
import { useApp } from '@/context/AppContext';
import { BreastSide } from '@/lib/types';

const SIDES: BreastSide[] = ['left', 'right', 'both', 'bottle'];

export default function FeedLogScreen() {
  const { recordFeed } = useApp();
  const [duration, setDuration] = useState('20');
  const [breastSide, setBreastSide] = useState<BreastSide>('left');
  const [bottleMl, setBottleMl] = useState('');
  const [supplementNotes, setSupplementNotes] = useState('');
  const [diaperWet, setDiaperWet] = useState(false);
  const [diaperDirty, setDiaperDirty] = useState(false);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    await recordFeed({
      durationMinutes: duration ? Number(duration) : null,
      breastSide,
      bottleMl: bottleMl ? Number(bottleMl) : null,
      supplementNotes: supplementNotes.trim() || null,
      diaperWet,
      diaperDirty,
      notes: notes.trim() || null,
    });
    setSaving(false);
    Alert.alert('Logged', 'Feeding recorded. Next reminder in 2.5 hours.');
    router.back();
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Breast side</Text>
      <View style={styles.row}>
        {SIDES.map((side) => (
          <Pressable
            key={side}
            onPress={() => setBreastSide(side)}
            style={[styles.chip, breastSide === side && styles.chipActive]}>
            <Text style={[styles.chipText, breastSide === side && styles.chipTextActive]}>{side}</Text>
          </Pressable>
        ))}
      </View>

      <FormField label="Duration (minutes)" value={duration} onChangeText={setDuration} keyboardType="numeric" />
      <FormField label="Bottle amount (ml)" value={bottleMl} onChangeText={setBottleMl} keyboardType="numeric" />
      <FormField label="Supplement notes" value={supplementNotes} onChangeText={setSupplementNotes} multiline />
      <FormField label="Notes" value={notes} onChangeText={setNotes} multiline />

      <Text style={styles.label}>Diaper</Text>
      <View style={styles.row}>
        <Pressable onPress={() => setDiaperWet((value) => !value)} style={[styles.chip, diaperWet && styles.chipActive]}>
          <Text style={[styles.chipText, diaperWet && styles.chipTextActive]}>Wet</Text>
        </Pressable>
        <Pressable
          onPress={() => setDiaperDirty((value) => !value)}
          style={[styles.chip, diaperDirty && styles.chipActive]}>
          <Text style={[styles.chipText, diaperDirty && styles.chipTextActive]}>Dirty</Text>
        </Pressable>
      </View>

      <View style={styles.spacer} />
      <Button title={saving ? 'Saving...' : 'Save & reset timer'} onPress={handleSave} disabled={saving} />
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
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5C3D4E',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3E8EE',
  },
  chipActive: {
    backgroundColor: '#C77D9A',
  },
  chipText: {
    color: '#5C3D4E',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  spacer: {
    marginTop: 12,
  },
});
