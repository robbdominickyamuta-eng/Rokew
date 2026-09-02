import TcpSocket from 'react-native-tcp-socket';
import { getDeviceId } from '@/lib/device';
import { exportSyncTables, getPairingCode, mergeSyncTables } from '@/lib/db';
import { SyncPayload } from '@/lib/types';

export const SYNC_PORT = 8765;

type SyncSocket = {
  on: (event: string, listener: (...args: unknown[]) => void) => void;
  write: (data: string) => void;
  destroy: () => void;
};

let server: ReturnType<typeof TcpSocket.createServer> | null = null;

function toText(data: unknown): string {
  if (typeof data === 'string') return data;
  if (data instanceof Uint8Array) {
    return new TextDecoder().decode(data);
  }
  return String(data);
}

function sendMessage(socket: { write: (data: string) => void }, payload: unknown): void {
  socket.write(`${JSON.stringify(payload)}\n`);
}

async function handleSyncRequest(socket: { write: (data: string) => void }, message: SyncPayload): Promise<void> {
  const localCode = await getPairingCode();
  if (message.pairingCode !== localCode) {
    sendMessage(socket, { ok: false, error: 'Invalid pairing code' });
    return;
  }

  await mergeSyncTables(message.tables);
  const tables = await exportSyncTables();
  const deviceId = await getDeviceId();

  sendMessage(socket, {
    ok: true,
    deviceId,
    tables,
  });
}

export function startSyncServer(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (server) {
      resolve();
      return;
    }

    server = TcpSocket.createServer((socket) => {
      const syncSocket = socket as unknown as SyncSocket;
      let buffer = '';

      syncSocket.on('data', (data: unknown) => {
        buffer += toText(data);
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const message = JSON.parse(line) as SyncPayload;
            void handleSyncRequest(syncSocket, message).catch((error: Error) => {
              sendMessage(syncSocket, { ok: false, error: error.message });
            });
          } catch {
            sendMessage(syncSocket, { ok: false, error: 'Invalid message format' });
          }
        }
      });
    });

    server.on('error', (error: Error) => {
      reject(error);
    });

    server.listen({ port: SYNC_PORT, host: '0.0.0.0' }, () => {
      resolve();
    });
  });
}

export function stopSyncServer(): void {
  if (server) {
    server.close();
    server = null;
  }
}

export function isSyncServerRunning(): boolean {
  return server !== null;
}

export async function syncWithHost(host: string, pairingCode: string): Promise<{ ok: boolean; error?: string }> {
  const tables = await exportSyncTables();
  const deviceId = await getDeviceId();

  return new Promise((resolve) => {
    const client = TcpSocket.createConnection({ port: SYNC_PORT, host }, () => {
      const payload: SyncPayload = { deviceId, pairingCode, tables };
      client.write(`${JSON.stringify(payload)}\n`);
    }) as SyncSocket;

    let buffer = '';

    client.on('data', (data: unknown) => {
      buffer += toText(data);
      const line = buffer.split('\n')[0];
      if (!line) return;

      void (async () => {
        try {
          const response = JSON.parse(line) as {
            ok: boolean;
            error?: string;
            tables?: Record<string, Record<string, unknown>[]>;
          };

          if (response.ok && response.tables) {
            await mergeSyncTables(response.tables);
            resolve({ ok: true });
          } else {
            resolve({ ok: false, error: response.error ?? 'Sync failed' });
          }
        } catch (error) {
          resolve({ ok: false, error: error instanceof Error ? error.message : 'Sync failed' });
        } finally {
          client.destroy();
        }
      })();
    });

    client.on('error', (...args: unknown[]) => {
      const error = args[0];
      resolve({ ok: false, error: error instanceof Error ? error.message : 'Connection failed' });
    });
  });
}
