export type ShirtColorId = 'putih' | 'biru' | 'kuning' | 'hijau' | 'merah-muda' | 'ungu';

export interface ShirtColorOption {
  id: ShirtColorId;
  label: string;
  hex: number;
  swatchHex: string;
  sheenHex: number;
}

export const DEFAULT_SHIRT_COLOR_ID: ShirtColorId = 'putih';
export const SHIRT_COLOR_STORAGE_KEY = 'rukun-student-shirt-color';

export const SHIRT_COLOR_OPTIONS: readonly ShirtColorOption[] = [
  {
    id: 'putih',
    label: 'Putih SD',
    hex: 0xffffff,
    swatchHex: '#FFFFFF',
    sheenHex: 0xf1f5f9,
  },
  {
    id: 'biru',
    label: 'Biru Langit',
    hex: 0x3898ec,
    swatchHex: '#38BDF8',
    sheenHex: 0x7dd3fc,
  },
  {
    id: 'kuning',
    label: 'Kuning Cerah',
    hex: 0xf5b81d,
    swatchHex: '#FACC15',
    sheenHex: 0xfde047,
  },
  {
    id: 'hijau',
    label: 'Hijau Mint',
    hex: 0x34c76f,
    swatchHex: '#4ADE80',
    sheenHex: 0x86efac,
  },
  {
    id: 'merah-muda',
    label: 'Merah Muda',
    hex: 0xf4628c,
    swatchHex: '#FB7185',
    sheenHex: 0xfda4af,
  },
  {
    id: 'ungu',
    label: 'Ungu Muda',
    hex: 0x8b6cf6,
    swatchHex: '#A78BFA',
    sheenHex: 0xc4b5fd,
  },
] as const;

export function resolveShirtColorOption(id: string | null | undefined): ShirtColorOption {
  const found = SHIRT_COLOR_OPTIONS.find((opt) => opt.id === id);
  return found ?? SHIRT_COLOR_OPTIONS[0];
}

export function loadSavedShirtColorId(
  storage?: Pick<Storage, 'getItem'> | null,
): ShirtColorId {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    const saved = store?.getItem(SHIRT_COLOR_STORAGE_KEY);
    return resolveShirtColorOption(saved).id;
  } catch {
    return DEFAULT_SHIRT_COLOR_ID;
  }
}

export function saveShirtColorId(
  id: ShirtColorId,
  storage?: Pick<Storage, 'setItem'> | null,
): void {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    store?.setItem(SHIRT_COLOR_STORAGE_KEY, resolveShirtColorOption(id).id);
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}
