export interface DearCrushSite {
  id: string;
  slug: string;
  clientName: string;
  clientPhone?: string;
  priceNote?: string;
  showBrandBadge?: boolean;
  badgeLogoUrl?: string;
  musicEnabled?: boolean;

  // Screen 1: Intro
  introTitle: string;
  introCta: string;
  introImage: string;

  // Screen 2: Confession Question
  questionTitle: string;
  questionBody: string;
  questionImage: string;
  yesLabel: string;
  noLabel: string;
  tauntMessages: string[];

  // Screen 3: Celebration
  successTitle: string;
  successBody: string;
  successImage: string;

  createdAt?: string;
  updatedAt?: string;
}
