export interface KyuuShareMeta {
  title: string;
  description: string;
  imageUrl?: string;
}

export interface KyuuHomeSection {
  subtitle: string;
  title: string;
  line1: string;
  line2: string;
  line3: string;
  buttonText: string;
  mediaUrl: string;
}

export interface KyuuMessedUpSection {
  subtitle: string;
  title: string;
  bodyParagraphs: string[];
  rewindingNote: string;
  buttonText: string;
  mediaUrl: string;
}

export type KyuuPunchSoundId = 'realPunch' | 'khwat' | 'slap' | 'cartoon' | 'pillow' | 'arcade';

export interface KyuuHitResetSection {
  subtitle: string;
  title: string;
  description: string;
  targetImageUrl?: string;
  punchSound?: KyuuPunchSoundId;
  ouchPhrases: string[];
  footnote?: string;
  buttonText: string;
}

export interface KyuuPinkyPromiseSection {
  subtitle: string;
  title: string;
  description: string;
  lockPromptText: string;
  unlockedFootnote: string;
  lockedFootnote: string;
  buttonText: string;
  lockedButtonText: string;
}

export interface KyuuPullPromiseSection {
  subtitle: string;
  title: string;
  description: string;
  emptySlipText: string;
  drawButtonText: string;
  redrawButtonText: string;
  keepButtonText: string;
  keptMessage: string;
  promises: string[];
}

export interface KyuuApologyLetterSection {
  subtitle: string;
  title: string;
  salutation: string;
  letterBody: string;
  signOff: string;
  skipHint: string;
  buttonText: string;
}

export interface KyuuStillUsSection {
  subtitle: string;
  title: string;
  line1: string;
  line2: string;
  mediaUrl: string;
  buttonText: string;
}

export interface CoupleProject {
  id: string;
  slug: string;
  clientName: string;
  clientPhone: string;
  priceNote: string;
  musicUrl: string;
  musicEnabled: boolean;
  shareMeta: KyuuShareMeta;
  createdAt: string;
  updatedAt: string;
  home: KyuuHomeSection;
  messedUp: KyuuMessedUpSection;
  hitReset: KyuuHitResetSection;
  pinkyPromise: KyuuPinkyPromiseSection;
  pullPromise: KyuuPullPromiseSection;
  apologyLetter: KyuuApologyLetterSection;
  stillUs: KyuuStillUsSection;
}
