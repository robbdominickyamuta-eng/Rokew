import * as Network from 'expo-network';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { FormField } from '@/components/FormField';
import { useApp } from '@/context/AppContext';
import { getPairingCode, regeneratePairingCode } from '@/lib/db';
import { SYNC_PORT, isSyncServerRunning, startSyncServer, stopSyncServer, syncWithHost } from '@/lib/sync';

export default function SettingsScreen() {
  const { baby, refresh } = useApp();
  const [ipAddress, setIpAddress] = useState<string | null>(null);
  const [pairingCode, setPairingCode] = useState('');
  const [partnerIp, setPartnerIp] = useState('');
  const [partnerCode, setPartnerCode] = useState('');
  const [hosting, setHosting] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    async function load() {
      const ip = await Network.getIpAddressAsync();
      setIpAddress(ip);
      const code = await getPairingCode();
      setPairingCode(code);
    }
    void load();
  }, []);

  async function enableHost() {
    try {
      await startSyncServer();
      setHosting(true);
      Alert.alert('Host started', `Partner can connect to ${ipAddress}:${SYNC_PORT} with your pairing code.`);
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not start sync host');
    }
  }

  function disableHost() {
    stopSyncServer();
    setHosting(false);
  }

  async function rotateCode() {
    const code = await regeneratePairingCode();
    setPairingCode(code);
  }

  async function connectToPartner() {
    if (!partnerIp.trim() || !partnerCode.trim()) {
      Alert.alert('Missing info', 'Enter partner IP address and pairing code.');
      return;
    }

    setSyncing(true);
    const result = await syncWithHost(partnerIp.trim(), partnerCode.trim());
    setSyncing(false);

    if (result.ok) {
      await refresh();
      Alert.alert('Synced', 'Data synced successfully with partner device.');
    } else {
      Alert.alert('Sync failed', result.error ?? 'Unknown error');
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card title="Baby profile">
        <Text style={styles.meta}>Name: {baby?.name}</Text>
        <Text style={styles.meta}>Birth date: {baby ? new Date(baby.birthDate).toLocaleDateString() : '—'}</Text>
      </Card>

      <Card title="Partner sync (same Wi-Fi)">
        <Text style={styles.description}>
          One phone hosts, the other connects. All data stays on your devices — no cloud account.
        </Text>
        <Text style={styles.meta}>Your IP: {ipAddress ?? 'Unknown'}</Text>
        <Text style={styles.meta}>Port: {SYNC_PORT}</Text>
        <Text style={styles.meta}>Pairing code: {pairingCode}</Text>

        <View style={styles.spacer}>
          {hosting || isSyncServerRunning() ? (
            <Button title="Stop hosting" variant="danger" onPress={disableHost} />
          ) : (
            <Button title="Start as host" onPress={enableHost} />
          )}
        </View>
        <View style={styles.spacer}>
          <Button title="Generate new pairing code" variant="secondary" onPress={rotateCode} />
        </View>

        <FormField label="Partner IP address" value={partnerIp} onChangeText={setPartnerIp} placeholder="192.168.1.24" />
        <FormField label="Partner pairing code" value={partnerCode} onChangeText={setPartnerCode} placeholder="123456" />
        <Button title={syncing ? 'Syncing...' : 'Sync with partner'} onPress={connectToPartner} disabled={syncing} />
      </Card>

      <Card title="About">
        <Text style={styles.meta}>Android-only baby care app</Text>
        <Text style={styles.meta}>Feeding reminders every 2.5 hours after Fed now</Text>
        <Text style={styles.meta}>On-device storage with optional local Wi-Fi sync</Text>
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
    paddingBottom: 40,
  },
  description: {
    color: '#5C3D4E',
    marginBottom: 8,
    lineHeight: 20,
  },
  meta: {
    color: '#7A6670',
    marginBottom: 4,
  },
  spacer: {
    marginTop: 8,
  },
});
