/**
 * Demo session only. The flag lives in sessionStorage and is checked by the
 * admin shell. This is not authentication: it is a UI gate for a prototype.
 */
const KEY = 'smkkj:admin';

export function hasAdminSession(): boolean {
  try {
    return window.sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function startAdminSession(): void {
  try {
    window.sessionStorage.setItem(KEY, '1');
  } catch {
    // Private mode or storage disabled: the gate falls back to the login screen.
  }
}

export function endAdminSession(): void {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
