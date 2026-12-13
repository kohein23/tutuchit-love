import { HappyBirthdaySite } from './types';
import introHugImg from '../assets/images/hb_intro_hug_1797168341357.jpg';
import wishesHeartsImg from '../assets/images/hb_wishes_hearts_1797168341189.jpg';
import guitarPandaImg from '../assets/images/hb_guitar_panda_1797168342730.jpg';
import kissBearsImg from '../assets/images/hb_kiss_bears_1797168343197.jpg';

export const HB_DEFAULT_ASSETS = {
  introHug: introHugImg,
  wishesHearts: wishesHeartsImg,
  guitarPanda: guitarPandaImg,
  kissBears: kissBearsImg
};

export const DEFAULT_HAPPY_BIRTHDAY_SITE: HappyBirthdaySite = {
  id: 'default',
  slug: 'default',
  clientName: 'Happy Birthday Demo (MaMa)',
  clientPhone: '',
  priceNote: '',
  musicEnabled: true,
  musicUrl: '',

  // Screen 1
  introBadge: 'A Special Birthday Surprise ❤️',
  introTitle: 'Hello မမရေ 💕',
  introStickerUrl: introHugImg,
  introStickerCaption: 'Happy Birthday to MaMa ✨',
  introBody:
    'မမ မွေးနေ့မှာ အမှတ်တရ လှလှလေးတစ်ခု ဖြစ်ပါစေလို့ ရည်ရွယ်ရင်း ကျွန်တော် ဒီ Memo လေးကို ဖန်တီးထားပါတယ်',
  introButtonText: 'မမ ဆက်ကြည့်ပေးနော် →',

  // Screen 2
  wishesBadge: 'Birthday Wishes ❤️',
  wishesTitle: 'ပထမဦးဆုံး ပြောချင်တာကတော့...',
  wishesStickerUrl: wishesHeartsImg,
  wishesStickerCaption: 'Sending Sweetest Love 💕',
  wishesHighlightTitle: 'Happy Birthday ပါ မမရေ 💖',
  wishesHighlightSubtitle: '၃၀ ပြည့် မွေးနေ့လေးမှာ အမြဲပျော်ရွှင်ပါစေ မမ',
  wishesButtonText: 'နောက်ထပ် ရှိသေးတယ် →',

  // Screen 3
  melodyBadge: 'Birthday Melody ♪',
  melodyTitle:
    'ဒီနှစ် မမ မွေးနေ့မှာ အနားမှာတူတူရှိမနေပေးနိုင်သေးပေမဲ့ အတူရှိနေသလို Vibe လေးရအောင် ကျွန်တော် ဖန်တီးပေးထားပါတယ်',
  melodyPromptText: 'အောက်က Sticker လေးကို နှိပ်ကြည့်ပေးနော် 🎵',
  melodyStickerUrl: guitarPandaImg,
  melodyButtonText: 'မွေးနေ့ကိတ်လေး ရှိသေးတယ် 🎂',

  // Screen 4
  cakeBadge: 'Make a Wish ❤️',
  cakeTitle:
    'ကဲ ... မွေးနေ့ song လေး နားထောင်ပြီးပြီဆိုတော့ BD cake လေးကို မီးမှုတ်ပေးပါဦး မမရေ',
  cakeSubtitle: 'စိတ်ထဲကနေ ဆုတောင်းပြီး အောက်က "မီးမှုတ်မယ်" ခလုတ်လေးကို နှိပ်ပါ',
  cakeStickerUrl: '',
  cakeBlowButtonText: '🌬️ မီးမှုတ်မယ်',
  cakeRelightButtonText: '🔥 မီးပြန်ညှိမယ်',
  cakeNextButtonText: 'ရှေ့ဆက်သွားမယ် 💌',

  // Screen 5
  letterBadge: 'Birthday Love Letter ❤️',
  letterTitle: 'မမအတွက် မွေးနေ့ဆုတောင်းလေး',
  letterTitleEmoji: '🎂',
  letterFastReadText: 'စာအမြန်ဖတ်ရန် နှိပ်ပါ ⚡',
  letterAirMailLabel: 'AIR\nMAIL',
  letterHighlight:
    'မမရေ ဒါလေးကတော့ ကျွန်တော့်ရဲ့ မွေးနေ့ဆုတောင်း မေတ္တာစာလွှာလေးပါ ✨',
  letterBody:
    '၃၀ ပြည့် မွေးနေ့ကစပြီး စိတ်၏ချမ်းသာခြင်း၊ ကိုယ်၏ကျန်းမာခြင်းတို့နှင့် ပြည့်စုံပါစေနော်။\n\nမမ ဘာပဲလိုအပ်လိုအပ် ကျွန်တော် အမြဲတမ်း အနားမှာရှိနေပေးမှာမို့ အမြဲပျော်ပျော်ရွှင်ရွှင်နေပေးပါ 💖',
  letterButtonText: 'ဆက်သွားမယ် 👉',

  // Screen 6
  kissBadge: 'ချစ်ခြင်းများစွာဖြင့်... ❤️',
  kissTitle:
    'မွေးနေ့ဆုတောင်းလေးလည်း ပြီးပြီဆိုတော့ မွေးနေ့ရှင် မမကို အာဘွားလေး ပေးပါရစေနော်',
  kissStickerUrl: kissBearsImg,
  kissBottomWishText: 'မွေးနေ့မှာ အမြဲပျော်ရွှင်ပါစေ မမရေ 💕',
  kissButtonText: 'စိတ်ဆိုးမပြေဘူးဆိုရင် ဒါလေးကိုနှိပ်ပေးနော် မမ 👉',
  kissReplayText: '↺ အစကနေ ပြန်ကြည့်မည်',

  // Screen 7: Memory Photos (3 to 6 photos)
  memoriesBadge: 'Our Sweet Memories 💕',
  memoriesTitle: 'တို့နှစ်ယောက်ရဲ့ အမှတ်တရ ပုံလေးတွေ',
  memoryPhotos: [
    {
      id: 'mem-1',
      url: introHugImg,
      caption: 'အတူတူ ပျော်ရွှင်ခဲ့တဲ့နေ့လေး 💕'
    },
    {
      id: 'mem-2',
      url: wishesHeartsImg,
      caption: 'အမှတ်တရ အချိန်လေးတွေ ✨'
    },
    {
      id: 'mem-3',
      url: kissBearsImg,
      caption: 'အမြဲတမ်း ချစ်နေမယ်နော် ❤️'
    }
  ],
  memoriesButtonText: '↺ အစကနေ ပြန်ကြည့်မည်'
};
