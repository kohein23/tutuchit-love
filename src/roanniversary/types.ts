export type RoSongMode = 'youtube' | 'audio';

export interface RoAnniversarySite {
  id: string;
  slug: string;
  clientName: string;
  clientPhone?: string;
  priceNote?: string;
  createdAt?: string;
  updatedAt?: string;

  // Background Theme Colors
  foilColor?: string;    // Satin / Foil background color for Pages 1, 2, 5 (default #8e0d20)
  ginghamColor?: string; // Gingham check color for Pages 3, 4 (default #c21826)

  // Screen 1: Crumpled Crimson Foil Cover
  coverLine1: string;
  coverLine2: string;
  coverSubtitle?: string;
  coverButtonText: string;
  anniversaryDate?: string; // YYYY-MM-DD for Year : Months : Days timer
  showTimer?: boolean;
  timerLabel?: string;

  // Screen 2: Wax-Sealed Envelope
  envelopePrompt: string;
  envelopeButtonText: string;

  // Screen 3: Red & White Gingham Scrapbook Love Letter
  letterText: string;
  collagePhoto1: string; // Top-left scalloped stamp photo
  collagePhoto2: string; // Bottom-left crimson-frame polaroid + lace doily
  collagePhoto3: string; // Right-middle polaroid + red satin ribbon bow
  collagePhoto4: string; // Bottom-right peeking polaroid
  letterButtonText: string;

  // Screen 4: Dedicated Song Page ("This song reminds of us...")
  songHeading: string;
  songMode: RoSongMode;
  youtubeUrl: string;
  songTitle: string;
  songArtist: string;
  songAudioUrl?: string;
  songCoverImage?: string;
  songButtonText: string;

  // Screen 5: Final Keepsake Polaroid ("I love you so much")
  finalTopText: string;
  finalPhoto: string;
  finalBottomText: string;
  replayButtonText: string;

  // Optional Background Music (auto-plays across slides when user taps start)
  bgMusicUrl?: string;
  bgMusicTitle?: string;
}
