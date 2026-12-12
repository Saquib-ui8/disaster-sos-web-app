const PASSCODE_KEY = 'disaster-sos-admin-passcode';

export function getSavedPasscode(): string | null {
  try {
    return sessionStorage.getItem(PASSCODE_KEY);
  } catch {
    return null;
  }
}

export function savePasscode(passcode: string): void {
  try {
    sessionStorage.setItem(PASSCODE_KEY, passcode);
  } catch {
    // sessionStorage unavailable; admin just re-enters per action
  }
}

export function clearPasscode(): void {
  try {
    sessionStorage.removeItem(PASSCODE_KEY);
  } catch {
    // ignore
  }
}
