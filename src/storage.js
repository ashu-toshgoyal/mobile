import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const CREDS = 'nova.creds';
const DATA = 'nova.data';
const TARGET = 'nova.target';
const APPEARANCE = 'nova.appearance';

// ======================================================
// CREDENTIALS
// ======================================================

export async function loadCreds() {
  try {
    const raw = await SecureStore.getItemAsync(CREDS);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const saveCreds = (id, password) =>
  SecureStore.setItemAsync(
    CREDS,
    JSON.stringify({ id, password })
  );

// ======================================================
// ATTENDANCE DATA
// ======================================================

export async function loadData() {
  try {
    const raw = await AsyncStorage.getItem(DATA);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const saveData = data =>
  AsyncStorage.setItem(
    DATA,
    JSON.stringify(data)
  ).catch(() => {});

// ======================================================
// ATTENDANCE TARGET
// ======================================================

export async function loadTarget() {
  const value = Number(
    await AsyncStorage.getItem(TARGET)
      .catch(() => null)
  );

  return value >= 50 && value <= 95
    ? value
    : 75;
}

export const saveTarget = value =>
  AsyncStorage.setItem(
    TARGET,
    String(value)
  ).catch(() => {});

// ======================================================
// APPEARANCE PREFERENCE
// ======================================================

export async function loadAppearance() {
  try {
    const value = await AsyncStorage.getItem(
      APPEARANCE
    );

    return ['light', 'dark', 'system'].includes(value)
      ? value
      : 'system';

  } catch {
    return 'system';
  }
}

export async function saveAppearance(value) {
  if (!['light', 'dark', 'system'].includes(value)) {
    throw new Error('Invalid appearance preference');
  }

  await AsyncStorage.setItem(
    APPEARANCE,
    value
  );
}

// ======================================================
// FORGET ACCOUNT
// ======================================================

export async function forgetAll() {
  await SecureStore.deleteItemAsync(CREDS)
    .catch(() => {});

  await AsyncStorage.removeItem(DATA)
    .catch(() => {});

  // Keep appearance and attendance target preferences.
}