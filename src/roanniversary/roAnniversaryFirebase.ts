import { collection, deleteDoc, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { deleteAudioFromFirestore } from '../utils/audioUpload';
import { DEFAULT_RO_ANNIVERSARY_SITE } from './defaultData';
import { RoAnniversarySite } from './types';

export const RO_ANNIVERSARY_COLLECTION = 'ro_anniversary_sites';
const RO_MEDIA_COLLECTION = 'ro_anniversary_media';
const MEDIA_CHUNK_SIZE = 320_000;
const INLINE_DATAURL_THRESHOLD = 160_000;
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

const roMediaCache = new Map<string, string>();

export function normalizeRoAnniversarySlug(raw?: string): string {
  if (!raw) return 'default';
  const cleaned = raw
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .trim()
    .replace(/[^a-z0-9_-]/g, '');
  return cleaned || 'default';
}

function mergeWithDefaults(
  raw: Partial<RoAnniversarySite> | undefined,
  docId: string
): RoAnniversarySite {
  return {
    ...DEFAULT_RO_ANNIVERSARY_SITE,
    ...(raw || {}),
    id: docId,
    slug: raw?.slug || docId
  };
}

/**
 * Reads an image file (JPG/PNG/GIF/WebP/SVG/AVIF/HEIC) cleanly.
 * Preserves GIF/WebP animations and PNG/SVG transparency; scales down huge static photos.
 */
export async function readRoImageFile(file: File, maxDim = 1280, quality = 0.86): Promise<string> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('ပုံဖိုင်ဆိုဒ် 8MB ထက် ကြီးနေပါသည်။ ပိုသေးသော ပုံရွေးပေးပါ။');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('ပုံဖိုင် ဖတ်မရပါ'));
    reader.readAsDataURL(file);
  });

  const lowerName = file.name.toLowerCase();
  const mime = (file.type || '').toLowerCase();

  // Preserve animated / vector formats untouched
  if (
    mime.includes('gif') ||
    mime.includes('webp') ||
    mime.includes('svg') ||
    lowerName.endsWith('.gif') ||
    lowerName.endsWith('.webp') ||
    lowerName.endsWith('.svg')
  ) {
    return rawDataUrl;
  }

  // Compress large static raster images while keeping PNG transparency if PNG
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width <= maxDim && height <= maxDim && rawDataUrl.length < INLINE_DATAURL_THRESHOLD) {
        resolve(rawDataUrl);
        return;
      }
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.max(1, Math.round((height * maxDim) / width));
          width = maxDim;
        } else {
          width = Math.max(1, Math.round((width * maxDim) / height));
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      try {
        const isPng = mime.includes('png') || lowerName.endsWith('.png');
        if (isPng) {
          const webp = canvas.toDataURL('image/webp', quality);
          resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/png'));
        } else {
          resolve(canvas.toDataURL('image/jpeg', quality));
        }
      } catch {
        resolve(rawDataUrl);
      }
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

async function storeRoMediaIfLarge(value: string, siteSlug: string, fieldKey: string): Promise<string> {
  if (!value || !value.startsWith('data:') || value.length <= INLINE_DATAURL_THRESHOLD) {
    return value;
  }

  const mediaId = `${siteSlug}_${fieldKey}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const totalChunks = Math.max(1, Math.ceil(value.length / MEDIA_CHUNK_SIZE));

  await setDoc(doc(db, RO_MEDIA_COLLECTION, mediaId), {
    id: mediaId,
    siteSlug,
    fieldKey,
    totalChunks,
    length: value.length,
    createdAt: new Date().toISOString()
  });

  for (let i = 0; i < totalChunks; i++) {
    const chunk = value.slice(i * MEDIA_CHUNK_SIZE, (i + 1) * MEDIA_CHUNK_SIZE);
    await setDoc(doc(db, RO_MEDIA_COLLECTION, mediaId, 'chunks', String(i)), {
      index: i,
      data: chunk
    });
  }

  const refStr = `romedia:${mediaId}:${totalChunks}`;
  roMediaCache.set(refStr, value);
  return refStr;
}

export async function resolveRoMediaUrl(value?: string): Promise<string> {
  if (!value) return '';
  if (!value.startsWith('romedia:')) return value;
  if (roMediaCache.has(value)) return roMediaCache.get(value)!;

  const parts = value.split(':');
  const mediaId = parts[1];
  if (!mediaId) return '';

  try {
    const chunksSnap = await getDocs(collection(db, RO_MEDIA_COLLECTION, mediaId, 'chunks'));
    if (chunksSnap.empty) return '';
    const rows = chunksSnap.docs.map((d) => d.data() as { index: number; data: string });
    rows.sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
    const merged = rows.map((r) => r.data || '').join('');
    if (merged) {
      roMediaCache.set(value, merged);
    }
    return merged;
  } catch (err) {
    console.warn('Failed to resolve Ro-anniversary media:', err);
    return '';
  }
}

export async function fetchRoAnniversaryCmsSites(): Promise<RoAnniversarySite[]> {
  try {
    const snap = await getDocs(collection(db, RO_ANNIVERSARY_COLLECTION));
    const list: RoAnniversarySite[] = [];
    snap.forEach((docSnap) => {
      list.push(mergeWithDefaults(docSnap.data() as Partial<RoAnniversarySite>, docSnap.id));
    });
    list.sort((a, b) => (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || ''));
    return list;
  } catch (err) {
    console.error('Failed to fetch Ro-anniversary sites:', err);
    return [];
  }
}

export async function saveRoAnniversaryCmsSite(site: RoAnniversarySite): Promise<RoAnniversarySite> {
  const docId = normalizeRoAnniversarySlug(site.slug || site.id);
  const now = new Date().toISOString();

  const [
    collagePhoto1,
    collagePhoto2,
    collagePhoto3,
    collagePhoto4,
    finalPhoto,
    songCoverImage
  ] = await Promise.all([
    storeRoMediaIfLarge(site.collagePhoto1 || '', docId, 'p1'),
    storeRoMediaIfLarge(site.collagePhoto2 || '', docId, 'p2'),
    storeRoMediaIfLarge(site.collagePhoto3 || '', docId, 'p3'),
    storeRoMediaIfLarge(site.collagePhoto4 || '', docId, 'p4'),
    storeRoMediaIfLarge(site.finalPhoto || '', docId, 'final'),
    storeRoMediaIfLarge(site.songCoverImage || '', docId, 'cover')
  ]);

  const payload: RoAnniversarySite = {
    ...DEFAULT_RO_ANNIVERSARY_SITE,
    ...site,
    id: docId,
    slug: docId,
    collagePhoto1,
    collagePhoto2,
    collagePhoto3,
    collagePhoto4,
    finalPhoto,
    songCoverImage,
    createdAt: site.createdAt || now,
    updatedAt: now
  };

  await setDoc(doc(db, RO_ANNIVERSARY_COLLECTION, docId), payload, { merge: true });
  return payload;
}

export async function deleteRoAnniversaryCmsSite(site: RoAnniversarySite): Promise<void> {
  const docId = normalizeRoAnniversarySlug(site.slug || site.id);
  if (site.songAudioUrl) {
    deleteAudioFromFirestore(site.songAudioUrl).catch(console.warn);
  }
  if (site.bgMusicUrl) {
    deleteAudioFromFirestore(site.bgMusicUrl).catch(console.warn);
  }
  await deleteDoc(doc(db, RO_ANNIVERSARY_COLLECTION, docId));
}

export async function resolveRoAnniversarySite(
  rawSiteId?: string
): Promise<{ site: RoAnniversarySite | null; notFound: boolean }> {
  const docId = normalizeRoAnniversarySlug(rawSiteId);
  try {
    const snap = await getDoc(doc(db, RO_ANNIVERSARY_COLLECTION, docId));
    if (snap.exists()) {
      return {
        site: mergeWithDefaults(snap.data() as Partial<RoAnniversarySite>, snap.id),
        notFound: false
      };
    }
  } catch (err) {
    console.warn('Firestore fetch for Ro-anniversary failed:', err);
  }

  if (docId === 'default') {
    return { site: { ...DEFAULT_RO_ANNIVERSARY_SITE }, notFound: false };
  }

  return { site: null, notFound: true };
}
