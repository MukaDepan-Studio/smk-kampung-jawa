import type { ColumnKind, ColumnRole } from './types';
import { normalizeIc } from './text';

/**
 * Preview masking (R6). IC numbers, phone numbers, addresses, bank accounts
 * and OKU registration numbers never reach the DOM in full; the worker masks
 * them before sending a preview or an export.
 */

function digits(value: string): string {
  return value.replace(/\D/g, '');
}

function tail(value: string, count: number): string {
  const clean = normalizeIc(value);
  return clean.slice(-count);
}

export function maskValue(kind: ColumnKind, role: ColumnRole | null, value: string): string {
  const raw = value.trim();
  if (!raw) return '';

  if (role === 'address' || role === 'bank' || role === 'okuReg' || role === 'phone' || role === 'ic' || role === 'guardianIc1' || role === 'guardianIc2') {
    switch (role) {
      case 'address':
        return '•••••••• (alamat disembunyikan)';
      case 'bank': {
        const end = tail(raw, 4);
        return end ? `•••• •••• ${end}` : '•••• ••••';
      }
      case 'okuReg':
        return '••••••';
      case 'phone': {
        const end = digits(raw).slice(-4);
        return end ? `•••-••• ${end}` : '•••-•••';
      }
      case 'ic':
      case 'guardianIc1':
      case 'guardianIc2': {
        const clean = normalizeIc(raw);
        const end = clean.slice(-4);
        return end ? `••••••-**-${end}` : '••••••-**-****';
      }
      default:
        break;
    }
  }

  if (kind === 'ic') {
    const end = tail(raw, 4);
    return end ? `••••••-**-${end}` : '••••••-**-****';
  }
  if (kind === 'phone') {
    const end = digits(raw).slice(-4);
    return end ? `•••-••• ${end}` : '•••-•••';
  }
  return raw;
}
