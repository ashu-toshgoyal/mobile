import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const CREDS = 'nova.creds';
const DATA = 'nova.data';
const TARGET = 'nova.target';

export async function loadCreds() {
  try {
    const raw = await SecureStore.getItemAsync(CREDS);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
export const saveCreds = (id, password) => SecureStore.setItemAsync(CREDS, JSON.stringify({ id, password }));

export async function loadData() {
  try {
    const raw = await AsyncStorage.getItem(DATA);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
export const saveData = (data) => AsyncStorage.setItem(DATA, JSON.stringify(data)).catch(() => {});

export async function loadTarget() {
  const v = Number(await AsyncStorage.getItem(TARGET).catch(() => null));
  return v >= 50 && v <= 95 ? v : 75;
}
export const saveTarget = (v) => AsyncStorage.setItem(TARGET, String(v)).catch(() => {});

export async function forgetAll() {
  await SecureStore.deleteItemAsync(CREDS).catch(() => {});
  await AsyncStorage.removeItem(DATA).catch(() => {});
}
