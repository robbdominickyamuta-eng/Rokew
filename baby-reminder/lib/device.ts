import * as SecureStore from 'expo-secure-store';

const DEVICE_ID_KEY = 'baby_reminder_device_id';

function createId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    const value = char === 'x' ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

export async function getDeviceId(): Promise<string> {
  const existing = await SecureStore.getItemAsync(DEVICE_ID_KEY);
  if (existing) {
    return existing;
  }

  const id = createId();
  await SecureStore.setItemAsync(DEVICE_ID_KEY, id);
  return id;
}

export function nowIso(): string {
  return new Date().toISOString();
}
