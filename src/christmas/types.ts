export interface ChristmasSong {
  id: string;
  title: string;
  artist: string;
  duration: string;
  musicUrl?: string;
  audioUrl?: string;
  youtubeVideoId?: string;
}

export interface ChristmasTreePhoto {
  id: string;
  image: string;
  title?: string;
  caption?: string;
  date?: string;
  rotation?: number;
}

export interface ChristmasCoupon {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  redeemed?: boolean;
}

export interface ChristmasLetter {
  recipientName: string;
  senderName: string;
  date: string;
  stampLabel?: string;
  waxSealText?: string;
  body: string;
  stickerText?: string;
}

export interface ChristmasSettings {
  boyfriendName: string;
  girlfriendName: string;
  coverTitle: string;
  coverSubtitle: string;
  seasonGreeting: string;
  year: string;
  themeColor: string;
  backgroundColor: string;
  passcode: string;
  passcodeHint: string;
  enableSnow: boolean;
  activeSongId?: string;
}

export interface ChristmasSite {
  id: string;
  slug: string;
  clientName?: string;
  clientPhone?: string;
  priceNote?: string;
  createdAt?: string;
  updatedAt?: string;
  settings: ChristmasSettings;
  songs: ChristmasSong[];
  treePhotos: ChristmasTreePhoto[];
  letter: ChristmasLetter;
  coupons: ChristmasCoupon[];
}
