import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  initializeFirestore,
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
  Firestore
} from 'firebase/firestore';
import { db } from '../firebase';
import { MiniSite, MemoryItem } from '../types/romantic';
import { DEFAULT_WEBSITES, SAMPLE_IMAGES } from './defaultData';
import { compressDataUrl } from '../utils/cmsHelpers';

export const ROMANTIC_PRIMARY_COLLECTION = 'romantic_websites';
export const ROMANTIC_LEGACY_COLLECTION = 'websites';
export const ROMANTIC_CACHE_KEY = 'bf_app_mini_sites_v1';

const tutuchitConfig = {
  apiKey: 'AIzaSyAqN-_Rjk7QCRr5N7_JblYaAxyJhG-KGmI',
  authDomain: 'tutuchit-forlovers.firebaseapp.com',
  projectId: 'tutuchit-forlovers',
  storageBucket: 'tutuchit-forlovers.firebasestorage.app',
  messagingSenderId: '231546841982',
  appId: '1:231546841982:web:484f84b5f725a6e141e12f',
  measurementId: 'G-GKPH8J5GFM'
};

let legacyRomanticDbInstance: Firestore | null = null;

export function getLegacyRomanticDb(): Firestore {
  if (legacyRomanticDbInstance) return legacyRomanticDbInstance;
  const existing = getApps().find((a) => a.name === 'romanticLegacy');
  if (existing) {
    try {
      legacyRomanticDbInstance = initializeFirestore(existing, {
        experimentalForceLongPolling: true
      });
    } catch {
      legacyRomanticDbInstance = getFirestore(existing);
    }
    return legacyRomanticDbInstance;
  }
  const app = initializeApp(tutuchitConfig, 'romanticLegacy');
  try {
    legacyRomanticDbInstance = initializeFirestore(app, {
      experimentalForceLongPolling: true
    });
  } catch {
    legacyRomanticDbInstance = getFirestore(app);
  }
  return legacyRomanticDbInstance;
}

export function normalizeRomanticSiteId(raw?: string): string {
  if (!raw) return 'default';
  const normalized = raw
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .trim()
    .replace(/[^a-z0-9_-]/g, '');
  if (!normalized || normalized === 'default') return 'default';
  return normalized;
}

export function mergeWithDefaultRomantic(
  raw: Record<string, any>,
  fallbackId = 'default'
): MiniSite {
  const base = DEFAULT_WEBSITES[fallbackId] || DEFAULT_WEBSITES.default;
  const rawSettings = raw.settings || {};
  const rawPolaroid = raw.polaroid || {};
  const rawMemories: MemoryItem[] =
    Array.isArray(raw.memories) && raw.memories.length > 0
      ? raw.memories.map((m: any, idx: number) => ({
          id: String(m?.id || `mem-${idx + 1}`),
          title: String(m?.title || `Memory #${idx + 1}`),
          date: String(m?.date || ''),
          location: m?.location ? String(m.location) : '',
          image: String(m?.image || SAMPLE_IMAGES.memory1),
          story: String(m?.story || ''),
          rotation: typeof m?.rotation === 'number' ? m.rotation : idx % 2 === 0 ? -2.5 : 2.5
        }))
      : base.memories;

  return {
    ...base,
    ...raw,
    id: String(raw.id || fallbackId || 'default'),
    slug: String(raw.slug || raw.id || fallbackId || 'default'),
    clientName: String(raw.clientName || base.clientName || ''),
    clientPhone: String(raw.clientPhone || ''),
    priceNote: String(raw.priceNote || ''),
    createdAt: raw.createdAt ? String(raw.createdAt) : base.createdAt,
    updatedAt: raw.updatedAt ? String(raw.updatedAt) : raw.createdAt ? String(raw.createdAt) : base.updatedAt,
    settings: {
      ...base.settings,
      ...rawSettings,
      lockscreenImage: String(rawSettings.lockscreenImage || base.settings.lockscreenImage),
      backgroundColor: String(rawSettings.backgroundColor || base.settings.backgroundColor || '#780614'),
      passcode: String(rawSettings.passcode || base.settings.passcode || '1500'),
      passcodeHint: rawSettings.passcodeHint !== undefined ? String(rawSettings.passcodeHint) : base.settings.passcodeHint
    },
    polaroid: {
      ...base.polaroid,
      ...rawPolaroid,
      image: String(rawPolaroid.image || base.polaroid.image),
      frameTheme: rawPolaroid.frameTheme || base.polaroid.frameTheme || 'classic-polaroid',
      doodle: rawPolaroid.doodle || base.polaroid.doodle || 'heart'
    },
    memories: rawMemories,
    loveReasons: Array.isArray(raw.loveReasons) ? raw.loveReasons : base.loveReasons || [],
    loveSnaps: Array.isArray(raw.loveSnaps) ? raw.loveSnaps : base.loveSnaps || [],
    stickers: Array.isArray(raw.stickers) ? raw.stickers : base.stickers || [],
    mediaAssets: Array.isArray(raw.mediaAssets) ? raw.mediaAssets : base.mediaAssets || []
  };
}

function readLocalRomanticCache(): Record<string, MiniSite> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(ROMANTIC_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalRomanticCache(docKey: string, site: MiniSite): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = readLocalRomanticCache();
    existing[docKey] = site;
    window.localStorage.setItem(ROMANTIC_CACHE_KEY, JSON.stringify(existing));
  } catch {
    // Ignore quota errors on large base64 images
  }
}

export interface RomanticSubscriptionResult {
  site: MiniSite | null;
  loading: boolean;
}

/**
 * Subscribes in real time to primary `tutuchit-anniversary` (`romantic_websites/{docKey}`)
 * AND legacy `tutuchit-forlovers` (`websites/{docKey}`), falling back to localStorage cache
 * (`bf_app_mini_sites_v1`) and `DEFAULT_WEBSITES`.
 */
export function subscribeRomanticSite(
  rawSiteId: string | undefined,
  onUpdate: (result: RomanticSubscriptionResult) => void
): () => void {
  const docKey = normalizeRomanticSiteId(rawSiteId);
  const cache = readLocalRomanticCache();
  const cachedMatch = cache[docKey] ? mergeWithDefaultRomantic(cache[docKey], docKey) : null;
  const fallbackMatch = DEFAULT_WEBSITES[docKey] || null;

  let primaryResolved = false;
  let legacyResolved = false;
  let primaryData: MiniSite | null = null;
  let legacyData: MiniSite | null = null;

  const emitState = () => {
    const picked = primaryData || legacyData || cachedMatch || fallbackMatch;
    if (picked) {
      onUpdate({ site: picked, loading: false });
      return;
    }
    const stillChecking = !primaryResolved || !legacyResolved;
    onUpdate({ site: null, loading: stillChecking });
  };

  // Emit instant cache/default if available
  if (cachedMatch || fallbackMatch) {
    onUpdate({ site: cachedMatch || fallbackMatch, loading: false });
  } else {
    onUpdate({ site: null, loading: true });
  }

  let unsubPrimary = () => {};
  let unsubLegacy = () => {};

  try {
    unsubPrimary = onSnapshot(
      doc(db, ROMANTIC_PRIMARY_COLLECTION, docKey),
      (snap) => {
        primaryResolved = true;
        if (snap.exists()) {
          const merged = mergeWithDefaultRomantic(snap.data(), docKey);
          primaryData = merged;
          writeLocalRomanticCache(docKey, merged);
        } else {
          primaryData = null;
        }
        emitState();
      },
      (err) => {
        console.warn('Primary romantic listener error:', err);
        primaryResolved = true;
        emitState();
      }
    );
  } catch {
    primaryResolved = true;
  }

  try {
    const legacyDb = getLegacyRomanticDb();
    unsubLegacy = onSnapshot(
      doc(legacyDb, ROMANTIC_LEGACY_COLLECTION, docKey),
      (snap) => {
        legacyResolved = true;
        if (snap.exists()) {
          const merged = mergeWithDefaultRomantic(snap.data(), docKey);
          legacyData = merged;
          writeLocalRomanticCache(docKey, merged);
        } else {
          legacyData = null;
        }
        emitState();
      },
      (err) => {
        console.warn('Legacy romantic listener error:', err);
        legacyResolved = true;
        emitState();
      }
    );
  } catch {
    legacyResolved = true;
  }

  // Ensure initial loading screen never hangs indefinitely if offline
  const safetyTimer = window.setTimeout(() => {
    primaryResolved = true;
    legacyResolved = true;
    emitState();
  }, 5500);

  return () => {
    window.clearTimeout(safetyTimer);
    unsubPrimary();
    unsubLegacy();
  };
}

// CMS CRUD Operations (stored inside primary tutuchit-anniversary Firestore -> romantic_websites)
export async function fetchRomanticCmsSites(): Promise<MiniSite[]> {
  const snap = await getDocs(collection(db, ROMANTIC_PRIMARY_COLLECTION));
  const list: MiniSite[] = snap.docs.map((d) => mergeWithDefaultRomantic(d.data(), d.id));
  list.sort((a, b) => (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || ''));
  return list;
}

export async function saveRomanticCmsSite(site: MiniSite): Promise<void> {
  const docKey = normalizeRomanticSiteId(site.id || site.slug || 'couple');
  const now = new Date().toISOString();

  const [lockImg, polaroidImg, compressedMemories] = await Promise.all([
    compressDataUrl(site.settings?.lockscreenImage || '', 560, 0.76),
    compressDataUrl(site.polaroid?.image || '', 600, 0.76),
    Promise.all(
      (site.memories || []).map(async (m) => ({
        ...m,
        image: await compressDataUrl(m.image || '', 520, 0.75)
      }))
    )
  ]);

  const rawPayload: MiniSite = {
    ...site,
    id: docKey,
    slug: docKey,
    createdAt: site.createdAt || now,
    updatedAt: now,
    settings: {
      ...site.settings,
      lockscreenImage: lockImg
    },
    polaroid: {
      ...site.polaroid,
      image: polaroidImg
    },
    memories: compressedMemories
  };

  // Strip any undefined fields so Firestore setDoc never rejects optional fields
  const payload = JSON.parse(JSON.stringify(rawPayload)) as MiniSite;

  await setDoc(doc(db, ROMANTIC_PRIMARY_COLLECTION, docKey), payload);
  writeLocalRomanticCache(docKey, payload);
}

export async function deleteRomanticCmsSite(id: string): Promise<void> {
  await deleteDoc(doc(db, ROMANTIC_PRIMARY_COLLECTION, id));
}
