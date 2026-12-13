export interface HappyBirthdayMemoryPhoto {
  id: string;
  url: string;
  caption: string;
}

export interface HappyBirthdaySite {
  id: string;
  slug: string;
  clientName: string;
  clientPhone?: string;
  priceNote?: string;
  createdAt?: string;
  updatedAt?: string;

  // Music & SFX
  musicEnabled?: boolean;
  musicUrl?: string; // YouTube link, direct MP3 link, or firestore-audio:... (if blank, plays built-in Happy Birthday music box)

  // Screen 1: Intro Surprise
  introBadge: string;
  introTitle: string;
  introStickerUrl: string;
  introStickerCaption: string;
  introBody: string;
  introButtonText: string;

  // Screen 2: Birthday Wishes
  wishesBadge: string;
  wishesTitle: string;
  wishesStickerUrl: string;
  wishesStickerCaption: string;
  wishesHighlightTitle: string;
  wishesHighlightSubtitle: string;
  wishesButtonText: string;

  // Screen 3: Birthday Melody
  melodyBadge: string;
  melodyTitle: string;
  melodyPromptText: string;
  melodyStickerUrl: string;
  melodyButtonText: string;

  // Screen 4: Make a Wish (Cake)
  cakeBadge: string;
  cakeTitle: string;
  cakeSubtitle: string;
  cakeStickerUrl?: string; // optional custom cake sticker/image; if blank uses built-in 3-tier animated Birthday Cake
  cakeBlowButtonText: string;
  cakeRelightButtonText: string;
  cakeNextButtonText: string;

  // Screen 5: Birthday Love Letter
  letterBadge: string;
  letterTitle: string;
  letterTitleEmoji: string;
  letterFastReadText: string;
  letterAirMailLabel: string;
  letterHighlight: string;
  letterBody: string;
  letterButtonText: string;

  // Screen 6: Finale Kiss & Wishes
  kissBadge: string;
  kissTitle: string;
  kissStickerUrl: string;
  kissBottomWishText: string;
  kissButtonText: string;
  kissReplayText: string;

  // Screen 7: Memory Photos Gallery (3 to 6 photos shown when pressing kissButtonText)
  memoriesBadge: string;
  memoriesTitle: string;
  memoryPhotos: HappyBirthdayMemoryPhoto[];
  memoriesButtonText: string;
}
