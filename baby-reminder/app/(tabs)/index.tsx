import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useApp } from '@/context/AppContext';
import { formatDateTime, formatTimeRemaining } from '@/lib/utils/format';

export default function HomeScreen() {
  const { baby, timer } = useApp();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const isDue = timer.nextFeedAt ? new Date(timer.nextFeedAt).getTime() <= now : false;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.greeting}>Hello, {baby?.name ?? 'baby'}</Text>
      <Text style={styles.subtitle}>Breastfeeding reminder every 2.5 hours</Text>

      <Card title="Next feeding">
        <Text style={[styles.timer, isDue && styles.timerDue]}>{formatTimeRemaining(timer.nextFeedAt)}</Text>
        {timer.nextFeedAt ? (
          <Text style={styles.meta}>Due at {formatDateTime(timer.nextFeedAt)}</Text>
        ) : (
          <Text style={styles.meta}>Log your first feeding to start the timer.</Text>
        )}
        {timer.lastFedAt ? <Text style={styles.meta}>Last fed: {formatDateTime(timer.lastFedAt)}</Text> : null}
      </Card>

      <Button title="Fed now" onPress={() => router.push('/feed-log')} />

      <Card title="Quick tips">
        <Text style={styles.tip}>Tap Fed now after each feeding to log details and reset the 2.5 hour timer.</Text>
        <Text style={styles.tip}>Partner sync is available in Settings over the same Wi-Fi network.</Text>
      </Card>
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
    gap: 12,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2D1F27',
  },
  subtitle: {
    color: '#7A6670',
    marginBottom: 8,
  },
  timer: {
    fontSize: 42,
    fontWeight: '800',
    color: '#C77D9A',
    marginBottom: 8,
  },
  timerDue: {
    color: '#D64545',
  },
  meta: {
    color: '#7A6670',
    marginBottom: 4,
  },
  tip: {
    color: '#5C3D4E',
    marginBottom: 8,
    lineHeight: 20,
  },
});
