import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { useApp } from '@/context/AppContext';
import { formatDateTime, formatDuration } from '@/lib/utils/format';

export default function HistoryScreen() {
  const { feeds } = useApp();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Feeding history</Text>
      {feeds.length === 0 ? (
        <Card>
          <Text style={styles.empty}>No feedings logged yet.</Text>
        </Card>
      ) : (
        feeds.map((feed) => (
          <Card key={feed.id}>
            <Text style={styles.feedTime}>{formatDateTime(feed.fedAt)}</Text>
            <Text style={styles.meta}>Side: {feed.breastSide}</Text>
            <Text style={styles.meta}>Duration: {formatDuration(feed.durationMinutes)}</Text>
            {feed.bottleMl ? <Text style={styles.meta}>Bottle: {feed.bottleMl} ml</Text> : null}
            {feed.supplementNotes ? <Text style={styles.meta}>Supplement: {feed.supplementNotes}</Text> : null}
            <Text style={styles.meta}>
              Diaper: {feed.diaperWet ? 'wet' : ''}
              {feed.diaperWet && feed.diaperDirty ? ' + ' : ''}
              {feed.diaperDirty ? 'dirty' : ''}
              {!feed.diaperWet && !feed.diaperDirty ? 'none' : ''}
            </Text>
            {feed.notes ? <Text style={styles.notes}>{feed.notes}</Text> : null}
          </Card>
        ))
      )}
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
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#2D1F27',
    marginBottom: 12,
  },
  empty: {
    color: '#7A6670',
  },
  feedTime: {
    fontSize: 16,
    fontWeight: '700',
    color: '#5C3D4E',
    marginBottom: 6,
  },
  meta: {
    color: '#7A6670',
    marginBottom: 2,
  },
  notes: {
    color: '#5C3D4E',
    marginTop: 6,
    fontStyle: 'italic',
  },
});
