import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { FormField } from '@/components/FormField';
import { useApp } from '@/context/AppContext';
import { STANDARD_MILESTONES } from '@/lib/constants/standardMilestones';
import { achieveStandardMilestone, addCustomMilestone } from '@/lib/db';
import { formatDate } from '@/lib/utils/format';

export default function MilestonesScreen() {
  const { refresh, standardMilestones, customMilestones } = useApp();
  const [customTitle, setCustomTitle] = useState('');
  const [customNotes, setCustomNotes] = useState('');

  async function markAchieved(id: string) {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    let photoUri: string | null = null;

    if (permission.granted) {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        photoUri = result.assets[0].uri;
      }
    }

    await achieveStandardMilestone(id, null, photoUri);
    await refresh();
    Alert.alert('Saved', 'Milestone marked as achieved.');
  }

  async function saveCustom() {
    if (!customTitle.trim()) return;
    await addCustomMilestone({
      title: customTitle.trim(),
      achievedAt: new Date().toISOString(),
      notes: customNotes.trim() || null,
    });
    setCustomTitle('');
    setCustomNotes('');
    await refresh();
    Alert.alert('Saved', 'Custom milestone added.');
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Standard milestones</Text>
      {standardMilestones.map((milestone) => {
        const template = STANDARD_MILESTONES.find((item) => item.key === milestone.milestoneKey);
        return (
          <Card key={milestone.id}>
            <Text style={styles.itemTitle}>{template?.label ?? milestone.milestoneKey}</Text>
            <Text style={styles.meta}>Typical around month {template?.typicalMonth ?? '—'}</Text>
            {milestone.achievedAt ? (
              <Text style={styles.achieved}>Achieved {formatDate(milestone.achievedAt)}</Text>
            ) : (
              <View style={styles.spacer}>
                <Button title="Mark achieved" variant="secondary" onPress={() => markAchieved(milestone.id)} />
              </View>
            )}
          </Card>
        );
      })}

      <Text style={styles.title}>Custom milestones</Text>
      <Card title="Add custom milestone">
        <FormField label="Title" value={customTitle} onChangeText={setCustomTitle} placeholder="First laugh" />
        <FormField label="Notes" value={customNotes} onChangeText={setCustomNotes} multiline />
        <Button title="Save milestone" onPress={saveCustom} />
      </Card>

      {customMilestones.map((milestone) => (
        <Card key={milestone.id}>
          <Text style={styles.itemTitle}>{milestone.title}</Text>
          <Text style={styles.meta}>{formatDate(milestone.achievedAt)}</Text>
          {milestone.notes ? <Text style={styles.meta}>{milestone.notes}</Text> : null}
        </Card>
      ))}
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
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#2D1F27',
    marginBottom: 12,
    marginTop: 8,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#5C3D4E',
    marginBottom: 4,
  },
  meta: {
    color: '#7A6670',
    marginBottom: 4,
  },
  achieved: {
    color: '#4E8A5C',
    fontWeight: '600',
  },
  spacer: {
    marginTop: 8,
  },
});
