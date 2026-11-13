export type PolaroidFrameTheme =
  | 'classic-polaroid'
  | 'vintage-scrapbook'
  | 'love-letter'
  | 'cinema-film'
  | 'kawaii-photobooth';

export type PolaroidDoodle = 'heart' | 'bear' | 'bow' | 'kiss' | 'sparkle';

export interface CoupleSettings {
  boyfriendName: string;
  girlfriendName: string;
  anniversaryDate: string; // ISO or YYYY-MM-DD
  passcode: string;
  passcodeHint?: string;
  lockscreenImage: string;
  backgroundColor?: string;
  letterTitle: string;
  letterGreeting: string;
  letterBody: string;
  certificateTitle?: string;
  certificateSubtitle?: string;
}

export interface PolaroidSettings {
  chapterTitle?: string;
  frameTheme: PolaroidFrameTheme;
  doodle: PolaroidDoodle;
  topTag?: string;
  image: string;
  photoTitle: string;
  dateLabel: string;
  locationLabel?: string;
  loveNote: string;
  footerSignature?: string;
}

export interface MemoryItem {
  id: string;
  title: string;
  date: string;
  location?: string;
  image: string;
  story: string;
  rotation?: number;
}

export interface LoveReason {
  id: string;
  text: string;
}

export interface LoveSnapItem {
  id: string;
  image: string;
  caption?: string;
  date?: string;
}

export interface StickerItem {
  id: string;
  label: string;
  image?: string;
  emoji?: string;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  type?: 'image' | 'audio' | 'sticker';
}

export interface CertificateSettings {
  title: string;
  subtitle?: string;
  recipientName: string;
  senderName: string;
  dateLabel: string;
  sealText?: string;
}

export interface MiniSite {
  id: string;
  slug: string;
  clientName?: string;
  clientPhone?: string;
  priceNote?: string;
  createdAt?: string;
  updatedAt?: string;
  settings: CoupleSettings;
  polaroid: PolaroidSettings;
  memories: MemoryItem[];
  loveReasons?: LoveReason[];
  loveSnaps?: LoveSnapItem[];
  stickers?: StickerItem[];
  mediaAssets?: MediaAsset[];
  certificate?: CertificateSettings;
}
