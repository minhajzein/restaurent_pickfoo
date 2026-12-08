const GSTIN_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export interface GstValidationResult {
  ok: boolean;
  gstin: string;
  message?: string;
  stateCode?: string;
  pan?: string;
}

export function validateGstin(raw: string): GstValidationResult {
  const gstin = raw.trim().toUpperCase().replace(/[\s-]/g, '');
  if (!gstin) {
    return { ok: false, gstin: '', message: 'GSTIN is required' };
  }
  if (gstin.length !== 15) {
    return { ok: false, gstin, message: 'GSTIN must be 15 characters' };
  }
  if (!GSTIN_REGEX.test(gstin)) {
    return { ok: false, gstin, message: 'Invalid GSTIN format' };
  }

  let factor = 1;
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const codePoint = GSTIN_CHARS.indexOf(gstin[i]);
    if (codePoint < 0) {
      return { ok: false, gstin, message: 'Invalid GSTIN character' };
    }
    let product = codePoint * factor;
    product = Math.floor(product / GSTIN_CHARS.length) + (product % GSTIN_CHARS.length);
    sum += product;
    factor = factor === 1 ? 2 : 1;
  }
  const checksum = (GSTIN_CHARS.length - (sum % GSTIN_CHARS.length)) % GSTIN_CHARS.length;
  if (GSTIN_CHARS[checksum] !== gstin[14]) {
    return { ok: false, gstin, message: 'Invalid GSTIN checksum' };
  }

  return {
    ok: true,
    gstin,
    stateCode: gstin.substring(0, 2),
    pan: gstin.substring(2, 12),
  };
}

/** Normalize Indian phone to E.164 (+91…). */
export function toPhoneE164(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
  if (raw.trim().startsWith('+') && digits.length >= 10) return `+${digits}`;
  return raw.trim();
}
