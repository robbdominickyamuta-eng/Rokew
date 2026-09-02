import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { FormField } from '@/components/FormField';
import { useApp } from '@/context/AppContext';

export default function OnboardingScreen() {
  const { setupBaby } = useApp();
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState(new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(false);

  async function handleContinue() {
    if (!name.trim()) return;
    setLoading(true);
    await setupBaby(name.trim(), new Date(birthDate).toISOString());
    setLoading(false);
    router.replace('/(tabs)');
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>Baby Reminder</Text>
        <Text style={styles.title}>Welcome</Text>
        <Text style={styles.subtitle}>
          Set up your baby profile to start feeding reminders, health records, and milestones.
        </Text>

        <FormField label="Baby name" value={name} onChangeText={setName} placeholder="Baby's name" />
        <FormField
          label="Birth date (YYYY-MM-DD)"
          value={birthDate}
          onChangeText={setBirthDate}
          placeholder="2026-01-15"
        />

        <Button title={loading ? 'Saving...' : 'Get started'} onPress={handleContinue} disabled={loading || !name.trim()} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF7FA',
  },
  content: {
    padding: 24,
    paddingTop: 80,
  },
  eyebrow: {
    color: '#C77D9A',
    fontWeight: '700',
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#2D1F27',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#7A6670',
    marginBottom: 24,
    lineHeight: 22,
  },
});
