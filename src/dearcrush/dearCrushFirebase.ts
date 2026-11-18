import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc
} from 'firebase/firestore';
import { db } from '../firebase';
import { DearCrushSite } from './types';
import { DEFAULT_DEAR_CRUSH_SITE } from './defaultData';

const COLLECTION = 'dearcrush_sites';

export function normalizeDearCrushSlug(raw?: string): string {
  const cleaned = (raw || '')
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .trim()
    .replace(/[^a-z0-9_-]/g, '');
  if (!cleaned || cleaned === 'default') return 'default';
  return cleaned;
}

export async function compressDataUrl(dataUrl: string, maxWidth = 900, quality = 0.84): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return dataUrl;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxWidth / Math.max(img.width, img.height, 1));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed.length < dataUrl.length ? compressed : dataUrl);
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function mergeWithDefault(raw: Partial<DearCrushSite>, docId: string): DearCrushSite {
  return {
    ...DEFAULT_DEAR_CRUSH_SITE,
    ...raw,
    id: docId,
    slug: raw.slug || docId,
    tauntMessages:
      Array.isArray(raw.tauntMessages) && raw.tauntMessages.length > 0
        ? raw.tauntMessages
        : DEFAULT_DEAR_CRUSH_SITE.tauntMessages
  };
}

export async function resolveDearCrushSite(
  siteId?: string
): Promise<{ site: DearCrushSite | null; notFound: boolean }> {
  const key = normalizeDearCrushSlug(siteId);
  try {
    const snap = await getDoc(doc(db, COLLECTION, key));
    if (snap.exists()) {
      return {
        site: mergeWithDefault(snap.data() as Partial<DearCrushSite>, snap.id),
        notFound: false
      };
    }

    const allSnap = await getDocs(collection(db, COLLECTION));
    const matched = allSnap.docs.find((d) => {
      const data = d.data() as Partial<DearCrushSite>;
      return normalizeDearCrushSlug(data.slug) === key || normalizeDearCrushSlug(d.id) === key;
    });
    if (matched) {
      return {
        site: mergeWithDefault(matched.data() as Partial<DearCrushSite>, matched.id),
        notFound: false
      };
    }
  } catch (err) {
    console.warn('Failed to load Dear Crush site from Firestore:', err);
  }

  if (key === 'default') {
    return { site: { ...DEFAULT_DEAR_CRUSH_SITE }, notFound: false };
  }
  return { site: null, notFound: true };
}

export async function fetchDearCrushCmsSites(): Promise<DearCrushSite[]> {
  const snap = await getDocs(collection(db, COLLECTION));
  return snap.docs.map((d) => mergeWithDefault(d.data() as Partial<DearCrushSite>, d.id));
}

export async function saveDearCrushCmsSite(site: DearCrushSite): Promise<DearCrushSite> {
  const docId = normalizeDearCrushSlug(site.id || site.slug || site.clientName || `crush_${Date.now()}`);
  const now = new Date().toISOString();

  const introImg = await compressDataUrl(site.introImage);
  const questionImg = await compressDataUrl(site.questionImage);
  const successImg = await compressDataUrl(site.successImage);
  const badgeLogo = site.badgeLogoUrl ? await compressDataUrl(site.badgeLogoUrl, 400, 0.85) : '';

  const payload: DearCrushSite = JSON.parse(
    JSON.stringify({
      ...DEFAULT_DEAR_CRUSH_SITE,
      ...site,
      id: docId,
      slug: normalizeDearCrushSlug(site.slug || docId),
      introImage: introImg || DEFAULT_DEAR_CRUSH_SITE.introImage,
      questionImage: questionImg || DEFAULT_DEAR_CRUSH_SITE.questionImage,
      successImage: successImg || DEFAULT_DEAR_CRUSH_SITE.successImage,
      badgeLogoUrl: badgeLogo,
      createdAt: site.createdAt || now,
      updatedAt: now
    })
  );

  await setDoc(doc(db, COLLECTION, docId), payload);
  return payload;
}

export async function deleteDearCrushCmsSite(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
