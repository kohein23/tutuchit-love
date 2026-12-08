import { ChristmasSite } from './types';

export const CHRISTMAS_DEFAULT_PHOTOS = [
  '/bby.jpg',
  '/kko.jpg',
  '/photo 1.jpg',
  '/photo 2.jpg',
  '/Photo 3.jpg',
  '/photo 4.jpg',
  '/photo 5.jpg',
  '/photo 6.jpg',
  '/bby.jpg',
  '/kko.jpg'
];

export const CHRISTMAS_PLAYLIST_PRESETS = [
  {
    id: 'song-1',
    title: 'All I Want for Christmas Is You',
    artist: 'Mariah Carey',
    duration: '04:03',
    youtubeVideoId: 'yXQViqx6GMY'
  },
  {
    id: 'song-2',
    title: "Santa Doesn't Know You Like I Do",
    artist: 'Sabrina Carpenter',
    duration: '03:16',
    youtubeVideoId: 'v_Jc7_h88sI'
  },
  {
    id: 'song-3',
    title: 'Snowman',
    artist: 'Sia',
    duration: '02:45',
    youtubeVideoId: 'gset79KMmt0'
  },
  {
    id: 'song-4',
    title: 'Winter Excuse',
    artist: 'Acoustic Holiday',
    duration: '03:30',
    youtubeVideoId: 'h4ZyuULy9zs'
  },
  {
    id: 'song-5',
    title: 'Last Christmas',
    artist: 'Wham!',
    duration: '04:22',
    youtubeVideoId: 'E8gmARGvPlI'
  }
];

export const CHRISTMAS_DEFAULT_COUPONS = [
  {
    id: 'cp-1',
    emoji: '🫂',
    title: 'Unlimited Warm Cuddles',
    subtitle: 'ချမ်းအေးတဲ့ ဆောင်းရာသီမှာ အနွေးထွေးဆုံး ဖက်ထားခွင့်'
  },
  {
    id: 'cp-2',
    emoji: '☕',
    title: 'Hot Cocoa & Coffee Date',
    subtitle: 'ကြိုက်တဲ့အချိန် ကြိုက်တဲ့ဆိုင်မှာ ကော်ဖီ/ကိုကိုး သောက်ခွင့်'
  },
  {
    id: 'cp-3',
    emoji: '🎬',
    title: 'Cozy Christmas Movie Night',
    subtitle: 'စောင်ခြုံပြီး အတူတူ ခရစ္စမတ် ရုပ်ရှင်ကြည့်ခွင့်'
  },
  {
    id: 'cp-4',
    emoji: '🎁',
    title: 'Any Wish Granted Voucher',
    subtitle: 'ကိုယ့်ဆီကနေ ကြိုက်တဲ့ဆုတောင်းတစ်ခု ချက်ချင်းတောင်းခွင့်'
  }
];

export const DEFAULT_CHRISTMAS_SITE: ChristmasSite = {
  id: 'default',
  slug: 'default',
  clientName: 'Christmas Special Demo',
  clientPhone: '',
  priceNote: 'Demo',
  settings: {
    boyfriendName: 'Your Boy',
    girlfriendName: 'My Baby',
    coverTitle: 'ALL I WANT\nfor Christmas',
    coverSubtitle: 'I created you a website for Christmas 🎄✨',
    seasonGreeting: 'Merry Christmas & Happy Holidays With All My Heart',
    year: '2024',
    themeColor: '#8b0000',
    backgroundColor: '#720510',
    passcode: '',
    passcodeHint: '',
    enableSnow: true,
    activeSongId: 'song-1'
  },
  songs: CHRISTMAS_PLAYLIST_PRESETS,
  treePhotos: [
    {
      id: 'tp-1',
      image: CHRISTMAS_DEFAULT_PHOTOS[0],
      title: 'Our Sweet Beginning 🌟',
      caption: 'တို့နှစ်ယောက်ရဲ့ ပထမဆုံး အမှတ်တရလေး',
      date: 'Christmas Eve',
      rotation: 0
    },
    {
      id: 'tp-2',
      image: CHRISTMAS_DEFAULT_PHOTOS[1],
      title: 'Warm Hugs & Smiles 💕',
      caption: 'မင်းပြုံးနေတဲ့ အပြုံးလေးကို အမြဲချစ်တယ်',
      date: 'Winter Days',
      rotation: -3
    },
    {
      id: 'tp-3',
      image: CHRISTMAS_DEFAULT_PHOTOS[2],
      title: 'Cozy Little Moments ❄️',
      caption: 'ဘယ်လောက်ပဲ ချမ်းပါစေ မင်းရှိရင် နွေးထွေးတယ်',
      date: 'December Memories',
      rotation: 2.5
    },
    {
      id: 'tp-4',
      image: CHRISTMAS_DEFAULT_PHOTOS[3],
      title: 'Sparkling Lights ✨',
      caption: 'ခရစ္စမတ် မီးရောင်တွေထက် မင်းမျက်ဝန်းလေးက ပိုလှတယ်',
      date: 'Night Walk',
      rotation: -2
    },
    {
      id: 'tp-5',
      image: CHRISTMAS_DEFAULT_PHOTOS[4],
      title: 'You & Me Forever 💖',
      caption: 'အချိန်တိုင်း မင်းလက်ကို မြဲမြဲတွဲထားချင်တယ်',
      date: 'Special Date',
      rotation: 1.5
    },
    {
      id: 'tp-6',
      image: CHRISTMAS_DEFAULT_PHOTOS[5],
      title: 'Sweet Treats 🍬',
      caption: 'ခရစ္စမတ် သကြားလုံးလေးတွေထက် ပိုချိုမြိန်တဲ့သူ',
      date: 'Sweetest Day',
      rotation: -3.5
    },
    {
      id: 'tp-7',
      image: CHRISTMAS_DEFAULT_PHOTOS[6],
      title: 'Winter Wonderland ☃️',
      caption: 'ဆောင်းရာသီတိုင်းကို မင်းနဲ့အတူ ဖြတ်သန်းခွင့်ရလို့ ကျေးဇူးတင်တယ်',
      date: 'Chilly Evening',
      rotation: 2
    },
    {
      id: 'tp-8',
      image: CHRISTMAS_DEFAULT_PHOTOS[7],
      title: 'Heartfelt Warmth 🧣',
      caption: 'ကိုယ့်ဘဝရဲ့ အနွေးထွေးဆုံး လက်ဆောင်လေး',
      date: 'Favorite Moment',
      rotation: -1.8
    },
    {
      id: 'tp-9',
      image: CHRISTMAS_DEFAULT_PHOTOS[8],
      title: 'Christmas Wish 🎄',
      caption: 'ဒီနှစ် ခရစ္စမတ်မှာ ကိုယ်လိုချင်တဲ့ တစ်ခုတည်းသော ဆုက မင်းပါပဲ',
      date: 'Pure Love',
      rotation: 3
    },
    {
      id: 'tp-10',
      image: CHRISTMAS_DEFAULT_PHOTOS[9],
      title: 'My Forever Christmas Gift 🎁',
      caption: 'နောင်နှစ်ပေါင်းများစွာအထိ ချစ်သွားပါ့မယ်',
      date: 'Forever & Always',
      rotation: -1.2
    }
  ],
  letter: {
    recipientName: 'My Love,',
    senderName: 'With all my heart, Forever yours ♥',
    date: 'December 25, Christmas Day',
    stampLabel: 'CHRISTMAS SPECIAL 5¢',
    waxSealText: 'XMAS',
    stickerText: 'virtual cuddles',
    body: `My love,
Like the lights on the tree and the warmth of the season, you make my world brighter and my heart feel at home.

Christmas feels so much more magical because of you. You are my answered prayer, my comfort on the coldest nights, and the greatest gift I am most grateful for this season.

Every smile you give me is like snow falling gently on a quiet winter night. Thank you for being by my side, for listening, and for loving me as I am.

Merry Christmas, my baby. I love you more than words can say. ♥`
  },
  coupons: CHRISTMAS_DEFAULT_COUPONS
};
