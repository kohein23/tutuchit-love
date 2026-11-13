import { MiniSite, PolaroidFrameTheme, PolaroidDoodle } from '../types/romantic';

function svgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const SAMPLE_IMAGES = {
  lockscreen: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 620">
      <defs>
        <radialGradient id="spot" cx="50%" cy="32%" r="60%">
          <stop offset="0%" stop-color="#f6c785" stop-opacity="0.88"/>
          <stop offset="45%" stop-color="#6b3423" stop-opacity="0.68"/>
          <stop offset="100%" stop-color="#1a0c0c" stop-opacity="1"/>
        </radialGradient>
      </defs>
      <rect width="600" height="620" fill="#1a0c0c"/>
      <rect width="600" height="620" fill="url(#spot)"/>
      <!-- Cafe Hanging Light Bar -->
      <rect x="135" y="18" width="330" height="105" rx="22" fill="#3a211c" opacity="0.9"/>
      <circle cx="215" cy="70" r="12" fill="#fde68a"/>
      <circle cx="300" cy="70" r="15" fill="#fef08a"/>
      <circle cx="385" cy="70" r="12" fill="#fde68a"/>
      <!-- Warm Floor Glow -->
      <ellipse cx="300" cy="520" rx="235" ry="52" fill="#120707" opacity="0.72"/>
      <!-- Cute Couple Under Warm Spotlight -->
      <path d="M210 475 C208 320 278 308 292 475 Z" fill="#efe3d6"/>
      <path d="M298 475 C304 318 395 318 400 475 Z" fill="#efe3d6"/>
      <!-- Hair & Faces -->
      <ellipse cx="256" cy="316" rx="40" ry="50" fill="#f7e5d7"/>
      <path d="M216 308 C218 258 286 254 294 300 C272 280 236 284 216 308 Z" fill="#3a1f1d"/>
      <ellipse cx="352" cy="324" rx="38" ry="48" fill="#f7e5d7"/>
      <path d="M312 318 C320 264 388 262 396 332 C398 370 390 422 372 448 L352 430 C348 376 340 330 312 318 Z" fill="#331a19"/>
      <ellipse cx="272" cy="326" rx="12" ry="8" fill="#fca5a5" opacity="0.65"/>
      <!-- Tiny Floating Heart -->
      <path d="M300 222 C300 206 278 200 273 214 C269 226 285 239 300 251 C315 239 331 226 327 214 C322 200 300 206 300 222 Z" fill="#fb7185"/>
      <!-- Two White Mugs -->
      <rect x="242" y="476" width="24" height="28" rx="6" fill="#f8fafc"/>
      <rect x="336" y="476" width="24" height="28" rx="6" fill="#f8fafc"/>
    </svg>
  `),
  polaroid: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 620">
      <defs>
        <radialGradient id="spotP" cx="50%" cy="32%" r="60%">
          <stop offset="0%" stop-color="#f6c785" stop-opacity="0.88"/>
          <stop offset="45%" stop-color="#6b3423" stop-opacity="0.68"/>
          <stop offset="100%" stop-color="#1a0c0c" stop-opacity="1"/>
        </radialGradient>
      </defs>
      <rect width="600" height="620" fill="#1a0c0c"/>
      <rect width="600" height="620" fill="url(#spotP)"/>
      <rect x="135" y="18" width="330" height="105" rx="22" fill="#3a211c" opacity="0.9"/>
      <circle cx="215" cy="70" r="12" fill="#fde68a"/>
      <circle cx="300" cy="70" r="15" fill="#fef08a"/>
      <circle cx="385" cy="70" r="12" fill="#fde68a"/>
      <ellipse cx="300" cy="520" rx="235" ry="52" fill="#120707" opacity="0.72"/>
      <path d="M210 475 C208 320 278 308 292 475 Z" fill="#efe3d6"/>
      <path d="M298 475 C304 318 395 318 400 475 Z" fill="#efe3d6"/>
      <ellipse cx="256" cy="316" rx="40" ry="50" fill="#f7e5d7"/>
      <path d="M216 308 C218 258 286 254 294 300 C272 280 236 284 216 308 Z" fill="#3a1f1d"/>
      <ellipse cx="352" cy="324" rx="38" ry="48" fill="#f7e5d7"/>
      <path d="M312 318 C320 264 388 262 396 332 C398 370 390 422 372 448 L352 430 C348 376 340 330 312 318 Z" fill="#331a19"/>
      <ellipse cx="272" cy="326" rx="12" ry="8" fill="#fca5a5" opacity="0.65"/>
      <path d="M300 222 C300 206 278 200 273 214 C269 226 285 239 300 251 C315 239 331 226 327 214 C322 200 300 206 300 222 Z" fill="#fb7185"/>
      <rect x="242" y="476" width="24" height="28" rx="6" fill="#f8fafc"/>
      <rect x="336" y="476" width="24" height="28" rx="6" fill="#f8fafc"/>
    </svg>
  `),
  memory1: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 460">
      <defs>
        <radialGradient id="spot1" cx="50%" cy="32%" r="60%">
          <stop offset="0%" stop-color="#f6c785" stop-opacity="0.88"/>
          <stop offset="45%" stop-color="#6b3423" stop-opacity="0.68"/>
          <stop offset="100%" stop-color="#1a0c0c" stop-opacity="1"/>
        </radialGradient>
      </defs>
      <rect width="600" height="460" fill="#1a0c0c"/>
      <rect width="600" height="460" fill="url(#spot1)"/>
      <rect x="150" y="14" width="300" height="84" rx="18" fill="#3a211c" opacity="0.9"/>
      <circle cx="225" cy="56" r="10" fill="#fde68a"/>
      <circle cx="300" cy="56" r="13" fill="#fef08a"/>
      <circle cx="375" cy="56" r="10" fill="#fde68a"/>
      <path d="M222 385 C220 265 278 258 292 385 Z" fill="#efe3d6"/>
      <path d="M298 385 C304 265 380 265 384 385 Z" fill="#efe3d6"/>
      <ellipse cx="262" cy="256" rx="34" ry="42" fill="#f7e5d7"/>
      <path d="M228 248 C230 208 286 205 292 242 C272 226 244 230 228 248 Z" fill="#3a1f1d"/>
      <ellipse cx="342" cy="264" rx="32" ry="40" fill="#f7e5d7"/>
      <path d="M310 258 C316 212 372 212 380 272 C382 304 374 344 360 364 L344 348 C340 304 334 268 310 258 Z" fill="#331a19"/>
      <path d="M300 176 C300 163 282 158 278 170 C275 180 288 191 300 201 C312 191 325 180 322 170 C318 158 300 163 300 176 Z" fill="#fb7185"/>
    </svg>
  `),
  memory2: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 460">
      <defs>
        <linearGradient id="night2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="65%" stop-color="#1e1b4b"/>
          <stop offset="100%" stop-color="#31102f"/>
        </linearGradient>
      </defs>
      <rect width="600" height="460" fill="url(#night2)"/>
      <path d="M0 72 Q150 112 300 68 T600 84" stroke="#fde047" stroke-width="2" fill="none" opacity="0.45"/>
      <circle cx="80" cy="88" r="5" fill="#fef08a"/>
      <circle cx="170" cy="96" r="5" fill="#fef08a"/>
      <circle cx="270" cy="76" r="6" fill="#fef08a"/>
      <circle cx="380" cy="66" r="5" fill="#fef08a"/>
      <circle cx="490" cy="86" r="6" fill="#fef08a"/>
      <ellipse cx="265" cy="240" rx="34" ry="34" fill="#fde2d8"/>
      <ellipse cx="335" cy="240" rx="34" ry="34" fill="#fde2d8"/>
      <path d="M210 385 C210 295 300 295 300 385 Z" fill="#1e293b"/>
      <path d="M292 385 C292 295 390 295 390 385 Z" fill="#881337"/>
      <path d="M300 198 C300 184 281 178 276 191 C272 202 287 214 300 225 C313 214 328 202 324 191 C319 178 300 184 300 198 Z" fill="#fb7185"/>
    </svg>
  `),
  memory3: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 460">
      <defs>
        <linearGradient id="sun3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fb7185"/>
          <stop offset="55%" stop-color="#fb923c"/>
          <stop offset="100%" stop-color="#fde047"/>
        </linearGradient>
      </defs>
      <rect width="600" height="460" fill="url(#sun3)"/>
      <circle cx="300" cy="215" r="88" fill="#fef08a" opacity="0.9"/>
      <rect x="0" y="295" width="600" height="165" fill="#1e1b4b" opacity="0.88"/>
      <circle cx="270" cy="235" r="18" fill="#18181b"/>
      <circle cx="330" cy="240" r="17" fill="#18181b"/>
      <rect x="256" y="256" width="28" height="90" rx="12" fill="#18181b"/>
      <rect x="316" y="260" width="28" height="86" rx="12" fill="#18181b"/>
      <path d="M282 285 L318 285" stroke="#18181b" stroke-width="9" stroke-linecap="round"/>
    </svg>
  `),
  memory4: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 460">
      <defs>
        <linearGradient id="sky4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#bae6fd"/>
          <stop offset="100%" stop-color="#e0f2fe"/>
        </linearGradient>
      </defs>
      <rect width="600" height="460" fill="url(#sky4)"/>
      <circle cx="485" cy="95" r="46" fill="#fef08a"/>
      <ellipse cx="300" cy="430" rx="460" ry="175" fill="#4ade80"/>
      <!-- Picnic Blanket -->
      <polygon points="175,345 425,345 470,425 130,425" fill="#fb7185"/>
      <circle cx="258" cy="285" r="24" fill="#1e293b"/>
      <circle cx="322" cy="292" r="22" fill="#331a19"/>
      <path d="M225 385 C225 318 292 318 292 385 Z" fill="#2563eb"/>
      <path d="M292 385 C292 322 355 322 355 385 Z" fill="#f472b6"/>
      <rect x="366" y="346" width="42" height="32" rx="6" fill="#b45309"/>
    </svg>
  `)
};

export const ROMANTIC_THEME_OPTIONS: { value: PolaroidFrameTheme; label: string }[] = [
  { value: 'classic-polaroid', label: 'Classic Polaroid' },
  { value: 'vintage-scrapbook', label: 'Vintage Scrapbook' },
  { value: 'love-letter', label: 'Love Letter' },
  { value: 'cinema-film', label: 'Cinema Film' },
  { value: 'kawaii-photobooth', label: 'Kawaii Photobooth' }
];

export const ROMANTIC_DOODLE_OPTIONS: { value: PolaroidDoodle; label: string }[] = [
  { value: 'heart', label: '❤️ Heart' },
  { value: 'bear', label: '🧸 Cute Bear' },
  { value: 'bow', label: '🎀 Ribbon Bow' },
  { value: 'kiss', label: '💋 Kiss Mark' },
  { value: 'sparkle', label: '✨ Sparkle' }
];

const BASE_DEFAULT_SITE: MiniSite = {
  id: 'default',
  slug: 'default',
  clientName: 'Tutuchit Romancetic Demo',
  clientPhone: '',
  priceNote: '',
  settings: {
    boyfriendName: 'မောင် (My Dearest Love)',
    girlfriendName: 'ချစ်ရသူ',
    anniversaryDate: '2023-10-03',
    passcode: '1500',
    passcodeHint: 'hint: its are fav code (1500)',
    lockscreenImage: SAMPLE_IMAGES.lockscreen,
    backgroundColor: '#780614',
    letterTitle: 'Happy Boyfriend Day, My Forever Person! ❤️',
    letterGreeting: 'My Dearest မောင်,',
    letterBody:
      'မင်းနဲ့အတူ ဖြတ်သန်းခဲ့ရတဲ့ နေ့ရက်တိုင်းဟာ ကိုယ့်ဘဝအတွက် အလှပဆုံးနဲ့ အတန်ဖိုးအရှိဆုံး အချိန်တွေပါပဲ။\n\nအမြဲတမ်း ကိုယ့်ဘေးနားမှာ ပြုံးပျော်ပြီး နားလည်ပေးတတ်တဲ့ မင်းကို နေ့တိုင်းပိုချစ်လာရပါတယ်။ နောင်နှစ်ပေါင်းများစွာတိုင်အောင် လက်တွဲမဖြုတ်ဘဲ အတူရှိသွားချင်ပါတယ်။ ချစ်တယ်နော် 💕'
  },
  polaroid: {
    chapterTitle: 'Our Special Polaroid Keepsake 📸',
    frameTheme: 'classic-polaroid',
    doodle: 'heart',
    topTag: '1500 · BF EDITION',
    image: SAMPLE_IMAGES.polaroid,
    photoTitle: 'Forever with you, မောင် (My Dearest Love) ♥',
    dateLabel: '2023-10-03',
    locationLabel: 'In Your Warm Hugs 💖',
    loveNote: 'Tutuchit Romancetic Edition · Keep this close to your heart 💕',
    footerSignature: 'Ko Ko ♥ Bby'
  },
  memories: [
    {
      id: 'mem-1',
      title: 'Our First Coffee Date ☕',
      date: 'October 3, 2023',
      location: 'Cozy Little Cafe',
      image: SAMPLE_IMAGES.memory1,
      story:
        'အဲ့ဒီနေ့က မောင့်မျက်လုံးတွေကို စကြည့်ပြီး ရင်တွေ အရမ်းခုန်ခဲ့ရတဲ့နေ့လေး... မောင့်ရဲ့ရယ်သံလေးကို စကြားခဲ့ရတာ အခုထိ မမေ့နိုင်သေးဘူး 💕',
      rotation: -2.2
    },
    {
      id: 'mem-2',
      title: 'Starlit Evening Walk ✨',
      date: 'December 24, 2023',
      location: 'City Garden & Fairylights',
      image: SAMPLE_IMAGES.memory2,
      story:
        'ညလေအေးအေးလေးထဲမှာ မောင့်လက်ကိုတွဲပြီး အတူလျှောက်ခဲ့ကြတုန်း... ကမ္ဘာကြီးတစ်ခုလုံးမှာ ငါတို့နှစ်ယောက်တည်း ရှိနေသလိုပါပဲ ✨',
      rotation: 2
    },
    {
      id: 'mem-3',
      title: 'Sunset by the Ocean 🌅',
      date: 'February 14, 2024',
      location: 'Golden Beach Coast',
      image: SAMPLE_IMAGES.memory3,
      story:
        'နေဝင်ဆည်းဆာ ရွှေရောင်အလင်းအောက်မှာ မောင်က ကတိတွေပေးခဲ့တယ်။ "အမြဲတမ်း အနားမှာရှိနေပေးမယ်" တဲ့ 💖',
      rotation: -1.8
    },
    {
      id: 'mem-4',
      title: 'Sunday Picnic in the Park 🌸',
      date: 'June 18, 2024',
      location: 'Sunny Green Meadow',
      image: SAMPLE_IMAGES.memory4,
      story:
        'နေသာတဲ့ တနင်္ဂနွေနေ့လေးမှာ အတူတူ ရယ်မောပျော်ရွှင်ခဲ့ကြတဲ့ အမှတ်တရလေးတွေက ဘဝတစ်လျှောက်လုံး မေ့မရစရာပါပဲ 🌸',
      rotation: 2.2
    }
  ],
  loveReasons: [
    { id: 'r1', text: 'မင်းရဲ့ အပြုံးလေးက ကိုယ့်တစ်နေ့တာကို အလင်းပေးလို့ပါ' },
    { id: 'r2', text: 'အမြဲတမ်း ကိုယ့်ကို နားလည်ပေးပြီး ဂရုစိုက်တတ်လို့ပါ' }
  ],
  loveSnaps: [],
  stickers: [],
  mediaAssets: []
};

export const DEFAULT_WEBSITES: Record<string, MiniSite> = {
  default: BASE_DEFAULT_SITE,
  forkoko: {
    ...BASE_DEFAULT_SITE,
    id: 'forkoko',
    slug: 'forkoko',
    clientName: 'For Ko Ko',
    settings: {
      ...BASE_DEFAULT_SITE.settings,
      boyfriendName: 'Ko Ko',
      girlfriendName: 'Thae Lay',
      passcode: '1500',
      passcodeHint: 'hint: its are fav code (1500)',
      letterTitle: 'For My Favorite Ko Ko 💖',
      letterGreeting: 'Dearest Ko Ko,',
      letterBody:
        'ကိုကိုနဲ့အတူရှိရတဲ့ နေ့ရက်တိုင်းဟာ သဲလေးအတွက် အလုံခြုံဆုံးနဲ့ အနွေးထွေးဆုံး အချိန်တွေပါ။\n\nအမြဲတမ်း ချစ်ပေးပြီး ဂရုစိုက်ပေးလို့ ကျေးဇူးအများကြီးတင်ပါတယ်နော် 💞'
    },
    polaroid: {
      ...BASE_DEFAULT_SITE.polaroid,
      photoTitle: 'Forever with you, Ko Ko ♥',
      footerSignature: 'Ko Ko ♥ Thae Lay'
    }
  },
  formgmg: {
    ...BASE_DEFAULT_SITE,
    id: 'formgmg',
    slug: 'formgmg',
    clientName: 'For Mg Mg',
    settings: {
      ...BASE_DEFAULT_SITE.settings,
      boyfriendName: 'Mg Mg',
      girlfriendName: 'Chit Lay',
      passcode: '1500',
      passcodeHint: 'hint: its are fav code (1500)',
      backgroundColor: '#6d071a',
      letterTitle: 'For My Sweet Mg Mg 💌',
      letterGreeting: 'My Sweetest Mg Mg,',
      letterBody:
        'မောင်နဲ့အတူ ဖြတ်သန်းရတဲ့ အချိန်တိုင်းကို မြတ်နိုးတယ်။ ဘာတွေပဲကြုံကြုံ အတူတူလက်တွဲပြီး ကျော်ဖြတ်ကြမယ်နော် 💕'
    },
    polaroid: {
      ...BASE_DEFAULT_SITE.polaroid,
      frameTheme: 'love-letter',
      photoTitle: 'Forever with you, Mg Mg ♥',
      footerSignature: 'Mg Mg ♥ Chit Lay'
    }
  },
  forkoekoe: {
    ...BASE_DEFAULT_SITE,
    id: 'forkoekoe',
    slug: 'forkoekoe',
    clientName: 'For Koe Koe',
    settings: {
      ...BASE_DEFAULT_SITE.settings,
      boyfriendName: 'Koe Koe',
      girlfriendName: 'Baby',
      passcode: '1500',
      passcodeHint: 'hint: its are fav code (1500)',
      backgroundColor: '#7f1d1d',
      letterTitle: 'Forever For Koe Koe ✨',
      letterGreeting: 'Dearest Koe Koe,',
      letterBody:
        'ကိုးကိုးကို အများကြီးချစ်တယ်နော်။ ဒီလက်ဆောင်လေးက ကိုယ်တို့နှစ်ယောက်ရဲ့ အမှတ်တရလေးတွေကို အမြဲသတိရနေစေဖို့ပါ 💖'
    },
    polaroid: {
      ...BASE_DEFAULT_SITE.polaroid,
      frameTheme: 'vintage-scrapbook',
      photoTitle: 'Forever with you, Koe Koe ♥',
      footerSignature: 'Koe Koe ♥ Baby'
    }
  }
};
