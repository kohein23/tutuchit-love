import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  initializeFirestore,
  collection,
  doc,
  getDocs,
  getDoc,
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
export const ROMANTIC_MEDIA_COLLECTION = 'romantic_media';

const INLINE_SAFE_LIMIT = 180 * 1024; // 180KB safe limit for inline firestore document fields
const MEDIA_CHUNK_SIZE = 220 * 1024; // 220KB chunk size
const romanticMediaCache = new Map<string, string>();

/**
 * Stores large data URLs in chunked Firestore docs (`romantic_media/{id}/chunks/{i}`)
 * so the site document never exceeds Firestore's 1MB limit while maintaining pristine HD quality.
 */
export async function storeRomanticMediaIfLarge(value: string): Promise<string> {
  if (!value || !value.startsWith('data:') || value.length <= INLINE_SAFE_LIMIT) {
    return value;
  }

  const mediaId = `rm_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const totalChunks = Math.ceil(value.length / MEDIA_CHUNK_SIZE);

  try {
    await setDoc(doc(db, ROMANTIC_MEDIA_COLLECTION, mediaId), {
      id: mediaId,
      totalChunks,
      createdAt: new Date().toISOString()
    });

    for (let i = 0; i < totalChunks; i++) {
      const chunkStr = value.slice(i * MEDIA_CHUNK_SIZE, (i + 1) * MEDIA_CHUNK_SIZE);
      await setDoc(doc(db, ROMANTIC_MEDIA_COLLECTION, mediaId, 'chunks', String(i)), {
        index: i,
        data: chunkStr
      });
    }

    const refStr = `rmedia:${mediaId}:${totalChunks}`;
    romanticMediaCache.set(refStr, value);
    return refStr;
  } catch (err) {
    console.warn('Failed to chunk Romantic media into Firestore, using inline fallback:', err);
    return value;
  }
}

export async function resolveRomanticMediaUrl(value?: string): Promise<string> {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed) return '';

  if (!trimmed.startsWith('rmedia:')) {
    return trimmed;
  }

  if (romanticMediaCache.has(trimmed)) {
    return romanticMediaCache.get(trimmed)!;
  }

  const parts = trimmed.split(':');
  const mediaId = parts[1];
  const totalChunks = Math.max(1, parseInt(parts[2] || '1', 10) || 1);
  if (!mediaId) return '';

  try {
    const chunks: string[] = [];
    for (let i = 0; i < totalChunks; i++) {
      const snap = await getDoc(doc(db, ROMANTIC_MEDIA_COLLECTION, mediaId, 'chunks', String(i)));
      if (!snap.exists()) return '';
      const d = snap.data();
      chunks.push(String(d.data || ''));
    }
    const combined = chunks.join('');
    if (combined) {
      romanticMediaCache.set(trimmed, combined);
    }
    return combined;
  } catch (err) {
    console.warn('Failed to resolve Romantic chunked media:', err);
    return '';
  }
}

/**
 * Reads a user-uploaded image file with high-definition boundaries (up to 1600px, 0.92 quality)
 * to prevent pixelation and softness on Retina/OLED devices and physical photo prints.
 */
export function readHighResRomanticImageFile(
  file: File,
  maxDim = 1600,
  quality = 0.92
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const rawData = e.target?.result as string;
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawData);
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        const fileType = (file.type || '').toLowerCase();
        const isPng = fileType === 'image/png' || file.name.toLowerCase().endsWith('.png');
        const exportMime = isPng ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(exportMime, quality);
        resolve(dataUrl);
      };
      img.onerror = () => resolve(rawData);
      img.src = rawData;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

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

  // 1. Polaroid Image: retain high definition up to 1600px with 0.92 quality, and store via chunks if large
  let rawPolaroid = site.polaroid?.image || '';
  if (rawPolaroid.startsWith('data:image/')) {
    rawPolaroid = await compressDataUrl(rawPolaroid, 1600, 0.92);
  }
  const chunkedPolaroid = await storeRomanticMediaIfLarge(rawPolaroid);

  // 2. Lockscreen Image: keep crisp (up to 1080px, 0.88 quality)
  let rawLock = site.settings?.lockscreenImage || '';
  if (rawLock.startsWith('data:image/')) {
    rawLock = await compressDataUrl(rawLock, 1080, 0.88);
  }
  const chunkedLock = await storeRomanticMediaIfLarge(rawLock);

  // 3. Memories Images: keep crisp (up to 800px, 0.82 quality)
  const compressedMemories = await Promise.all(
    (site.memories || []).map(async (m) => {
      let memImg = m.image || '';
      if (memImg.startsWith('data:image/')) {
        memImg = await compressDataUrl(memImg, 800, 0.82);
      }
      const chunkedMem = await storeRomanticMediaIfLarge(memImg);
      return {
        ...m,
        image: chunkedMem
      };
    })
  );

  const rawPayload: MiniSite = {
    ...site,
    id: docKey,
    slug: docKey,
    createdAt: site.createdAt || now,
    updatedAt: now,
    settings: {
      ...site.settings,
      lockscreenImage: chunkedLock
    },
    polaroid: {
      ...site.polaroid,
      image: chunkedPolaroid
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
