import { initializeApp, getApps } from 'firebase/app';
import {
  initializeFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
  Firestore
} from 'firebase/firestore';
import { db } from '../firebase';
import { CoupleProject } from './types';
import { defaultKyuuProject } from './defaultData';

export const KYUU_PRIMARY_COLLECTION = 'kyuu_couples';
export const KYUU_LEGACY_COLLECTION = 'couples';

const legacyKyuuConfig = {
  apiKey: 'AIzaSyDRL_8fMYrN_Ga2Kcl6qc7GfQhGWCN1Zb8',
  authDomain: 'tutuchit.firebaseapp.com',
  projectId: 'tutuchit',
  appId: '1:760893485016:web:8581af8a9191cc02314cad'
};

function getLegacyKyuuDb(): Firestore {
  const existing = getApps().find((a) => a.name === 'kyuu-legacy');
  if (existing) {
    return initializeFirestore(existing, { experimentalForceLongPolling: true });
  }
  const app = initializeApp(legacyKyuuConfig, 'kyuu-legacy');
  return initializeFirestore(app, { experimentalForceLongPolling: true });
}

let legacyDbInstance: Firestore | null = null;
export function legacyKyuuDb(): Firestore {
  if (!legacyDbInstance) {
    legacyDbInstance = getLegacyKyuuDb();
  }
  return legacyDbInstance;
}

export function cleanKyuuSlug(rawName: string): string {
  return rawName
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function mergeWithDefaultKyuu(raw: Record<string, any>, fallbackId = ''): CoupleProject {
  const safeArr = (val: unknown, fallback: string[]) =>
    Array.isArray(val) && val.length > 0 ? val.map(String) : [...fallback];

  return {
    ...defaultKyuuProject,
    ...raw,
    id: String(raw.id || fallbackId || defaultKyuuProject.id),
    slug: String(raw.slug || raw.id || fallbackId || defaultKyuuProject.slug),
    clientName: String(raw.clientName || ''),
    clientPhone: String(raw.clientPhone || ''),
    priceNote: String(raw.priceNote || ''),
    musicUrl: String(raw.musicUrl || ''),
    musicEnabled: raw.musicEnabled !== undefined ? Boolean(raw.musicEnabled) : true,
    createdAt: String(raw.createdAt || new Date().toISOString()),
    updatedAt: String(raw.updatedAt || raw.createdAt || new Date().toISOString()),
    shareMeta: {
      ...defaultKyuuProject.shareMeta,
      ...(raw.shareMeta || {})
    },
    home: {
      ...defaultKyuuProject.home,
      ...(raw.home || {})
    },
    messedUp: {
      ...defaultKyuuProject.messedUp,
      ...(raw.messedUp || {}),
      bodyParagraphs: safeArr(raw.messedUp?.bodyParagraphs, defaultKyuuProject.messedUp.bodyParagraphs)
    },
    hitReset: {
      ...defaultKyuuProject.hitReset,
      ...(raw.hitReset || {}),
      ouchPhrases: safeArr(raw.hitReset?.ouchPhrases, defaultKyuuProject.hitReset.ouchPhrases)
    },
    pinkyPromise: {
      ...defaultKyuuProject.pinkyPromise,
      ...(raw.pinkyPromise || {})
    },
    pullPromise: {
      ...defaultKyuuProject.pullPromise,
      ...(raw.pullPromise || {}),
      promises: safeArr(raw.pullPromise?.promises, defaultKyuuProject.pullPromise.promises)
    },
    apologyLetter: {
      ...defaultKyuuProject.apologyLetter,
      ...(raw.apologyLetter || {})
    },
    stillUs: {
      ...defaultKyuuProject.stillUs,
      ...(raw.stillUs || {})
    }
  };
}

function getSlugVariants(siteId: string): string[] {
  const trimmed = siteId.trim();
  let decoded = trimmed;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    decoded = trimmed;
  }
  const list = [trimmed, decoded, trimmed.toLowerCase(), decoded.toLowerCase()];
  return Array.from(new Set(list.filter(Boolean)));
}

function withKyuuTimeout<T>(promise: Promise<T>, ms = 3500): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error('Kyuu Firestore request timeout'));
    }, ms);
    promise
      .then((val) => {
        window.clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        window.clearTimeout(timer);
        reject(err);
      });
  });
}

async function findProjectInStore(
  store: Firestore,
  collectionName: string,
  variants: string[]
): Promise<CoupleProject | null> {
  // 1. Try slug queries
  for (const variant of variants) {
    try {
      const q = query(collection(store, collectionName), where('slug', '==', variant));
      const snap = await withKyuuTimeout(getDocs(q), 3500);
      const validDoc = snap.docs.find((d) => {
        const data = d.data();
        return !data.isMedia && !d.id.startsWith('media_');
      });
      if (validDoc) {
        return mergeWithDefaultKyuu(validDoc.data(), validDoc.id);
      }
    } catch {
      // ignore query error and continue fallback
    }
  }

  // 2. Fallback: direct getDoc by document ID
  for (const variant of variants) {
    try {
      const directSnap = await withKyuuTimeout(getDoc(doc(store, collectionName, variant)), 3500);
      if (directSnap.exists()) {
        const data = directSnap.data();
        if (!data.isMedia && !directSnap.id.startsWith('media_')) {
          return mergeWithDefaultKyuu(data, directSnap.id);
        }
      }
    } catch {
      // continue
    }
  }

  return null;
}

export async function resolveKyuuProject(siteId?: string): Promise<CoupleProject | null> {
  const cleanId = (siteId || '').trim();
  if (!cleanId || cleanId === 'default') {
    const customDefault = await findProjectInStore(db, KYUU_PRIMARY_COLLECTION, ['default']);
    if (customDefault) return customDefault;
    return mergeWithDefaultKyuu(defaultKyuuProject, 'default');
  }

  const variants = getSlugVariants(cleanId);

  // 1. Primary unified DB (`tutuchit-anniversary` -> `kyuu_couples`)
  const primaryMatch = await findProjectInStore(db, KYUU_PRIMARY_COLLECTION, variants);
  if (primaryMatch) return primaryMatch;

  // 2. Also check `couples` collection inside current unified DB (`tutuchit-anniversary`)
  const currentCouplesMatch = await findProjectInStore(db, KYUU_LEGACY_COLLECTION, variants);
  if (currentCouplesMatch) return currentCouplesMatch;

  // 3. Read-only fallback to legacy Kyuu Firebase project (`tutuchit` -> `couples`)
  try {
    const legacyMatch = await findProjectInStore(legacyKyuuDb(), KYUU_LEGACY_COLLECTION, variants);
    if (legacyMatch) return legacyMatch;
  } catch (err) {
    console.warn('Legacy Kyuu lookup failed:', err);
  }

  return null;
}

export async function fetchKyuuCmsProjects(): Promise<CoupleProject[]> {
  const snap = await getDocs(collection(db, KYUU_PRIMARY_COLLECTION));
  const list: CoupleProject[] = [];
  snap.docs.forEach((d) => {
    const data = d.data();
    if (data.isMedia || d.id.startsWith('media_')) return;
    list.push(mergeWithDefaultKyuu(data, d.id));
  });
  list.sort((a, b) => (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || ''));
  return list;
}

export async function saveKyuuCmsProject(project: CoupleProject): Promise<void> {
  const docId = (project.id || project.slug || 'couple').trim();
  const now = new Date().toISOString();
  const rawPayload: CoupleProject = {
    ...project,
    id: docId,
    slug: (project.slug || docId).trim(),
    createdAt: project.createdAt || now,
    updatedAt: now
  };
  const payload = JSON.parse(JSON.stringify(rawPayload)) as CoupleProject;
  await setDoc(doc(db, KYUU_PRIMARY_COLLECTION, docId), payload);
}

export async function deleteKyuuCmsProject(id: string): Promise<void> {
  await deleteDoc(doc(db, KYUU_PRIMARY_COLLECTION, id));
}

// Media cache for chunked media:{mediaId}:{totalChunks} resolution
const mediaResolveCache = new Map<string, string>();

async function readChunkedMediaFromStore(
  store: Firestore,
  collectionName: string,
  mediaId: string,
  totalChunks: number
): Promise<string> {
  const chunks: string[] = [];

  // Pattern 1: docs named media_{mediaId}_chunk_{i} or media_{mediaId}_{i}
  for (let i = 0; i < totalChunks; i++) {
    let chunkData = '';
    const candidateDocIds = [
      `media_${mediaId}_chunk_${i}`,
      `media_${mediaId}_${i}`,
      `${mediaId}_chunk_${i}`,
      `${mediaId}_${i}`
    ];
    for (const candId of candidateDocIds) {
      try {
        const snap = await getDoc(doc(store, collectionName, candId));
        if (snap.exists()) {
          const d = snap.data();
          chunkData = String(d.data || d.chunk || d.content || '');
          if (chunkData) break;
        }
      } catch {
        // continue
      }
    }

    // Pattern 2: subcollection collectionName/media_{mediaId}/chunks/{i}
    if (!chunkData) {
      try {
        const subSnap = await getDoc(doc(store, collectionName, `media_${mediaId}`, 'chunks', String(i)));
        if (subSnap.exists()) {
          const d = subSnap.data();
          chunkData = String(d.data || d.chunk || '');
        }
      } catch {
        // continue
      }
    }

    if (!chunkData) {
      return '';
    }
    chunks.push(chunkData);
  }

  const combined = chunks.join('');
  if (!combined) return '';
  if (combined.startsWith('data:')) return combined;
  return `data:image/jpeg;base64,${combined}`;
}

export async function resolveMediaUrl(url?: string): Promise<string> {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }

  if (mediaResolveCache.has(trimmed)) {
    return mediaResolveCache.get(trimmed)!;
  }

  if (trimmed.startsWith('media:')) {
    const parts = trimmed.split(':');
    const mediaId = parts[1];
    const totalChunks = Math.max(1, parseInt(parts[2] || '1', 10) || 1);
    if (!mediaId) return '';

    // Try primary kyuu_couples first, then legacy couples
    let resolved = await readChunkedMediaFromStore(db, KYUU_PRIMARY_COLLECTION, mediaId, totalChunks);
    if (!resolved) {
      try {
        resolved = await readChunkedMediaFromStore(legacyKyuuDb(), KYUU_LEGACY_COLLECTION, mediaId, totalChunks);
      } catch {
        resolved = '';
      }
    }

    if (resolved) {
      mediaResolveCache.set(trimmed, resolved);
      return resolved;
    }
  }

  return trimmed;
}

const MEDIA_CHUNK_SIZE = 350000;

/**
 * Stores large data URLs (GIF / WebM / Sticker) in chunked Firestore documents
 * using the `media:{mediaId}:{totalChunks}` reference format when exceeding safe inline size.
 */
export async function storeKyuuMediaReference(dataUrl: string): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith('data:') || dataUrl.length <= 240000) {
    return dataUrl;
  }

  const mediaId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const totalChunks = Math.ceil(dataUrl.length / MEDIA_CHUNK_SIZE);

  for (let i = 0; i < totalChunks; i++) {
    const chunkStr = dataUrl.slice(i * MEDIA_CHUNK_SIZE, (i + 1) * MEDIA_CHUNK_SIZE);
    await setDoc(doc(db, KYUU_PRIMARY_COLLECTION, `media_${mediaId}_chunk_${i}`), {
      isMedia: true,
      mediaId,
      index: i,
      totalChunks,
      data: chunkStr,
      createdAt: new Date().toISOString()
    });
  }

  const refStr = `media:${mediaId}:${totalChunks}`;
  mediaResolveCache.set(refStr, dataUrl);
  return refStr;
}
