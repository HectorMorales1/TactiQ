import AsyncStorage from '@react-native-async-storage/async-storage';

const LOG_KEY = 'app_debug_log_v1';
const MAX_ENTRIES = 1000;

function timestamp() {
  return new Date().toISOString();
}

export async function appendLog(entry: string) {
  try {
    const raw = await AsyncStorage.getItem(LOG_KEY);
    const list = raw ? JSON.parse(raw) : [];
    list.push(`${timestamp()} - ${entry}`);
    if (list.length > MAX_ENTRIES) list.splice(0, list.length - MAX_ENTRIES);
    await AsyncStorage.setItem(LOG_KEY, JSON.stringify(list));
  } catch (err) {
    // best-effort
    // eslint-disable-next-line no-console
    console.warn('appendLog failed', err);
  }
}

export async function getLogs(): Promise<string> {
  try {
    const raw = await AsyncStorage.getItem(LOG_KEY);
    if (!raw) return '';
    const list = JSON.parse(raw) as string[];
    return list.join('\n');
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('getLogs failed', err);
    return '';
  }
}

export async function clearLogs() {
  try {
    await AsyncStorage.removeItem(LOG_KEY);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('clearLogs failed', err);
  }
}

export function consoleAndLog(msg: string) {
  // eslint-disable-next-line no-console
  console.log(msg);
  appendLog(msg).catch(() => {});
}

export default {
  appendLog,
  getLogs,
  clearLogs,
  consoleAndLog,
};
