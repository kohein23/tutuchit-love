import { DearCrushSite } from './types';
import happyPandaImg from '../assets/images/dearcrush_happy_panda_1794999010335.jpg';
import pleadingPandaImg from '../assets/images/dearcrush_pleading_panda_1794999009977.jpg';
import hugCoupleImg from '../assets/images/dearcrush_hug_couple_1794999010146.jpg';

export const DEAR_CRUSH_ASSETS = {
  happyPanda: happyPandaImg,
  pleadingPanda: pleadingPandaImg,
  hugCouple: hugCoupleImg
};

export const DEFAULT_DEAR_CRUSH_SITE: DearCrushSite = {
  id: 'default',
  slug: 'default',
  clientName: 'Dear Crush Demo',
  clientPhone: '',
  priceNote: '',
  showBrandBadge: true,
  badgeLogoUrl: '',
  musicEnabled: true,

  introTitle: 'ပြောစရာလေးရှိလို့ ....\nနားထောင်ပေးပါလားဟင်',
  introCta: 'ပြောကြည့်လေ ❤️',
  introImage: happyPandaImg,

  questionTitle: 'အရမ်းချစ်တယ်လို့',
  questionBody: 'ကြိတ် Crush နေခဲ့ရတာတော်တော်လေးကြာနေပါပြီ\n...\nပြန်ချစ်ပေးမယ်မလားဟင်',
  questionImage: pleadingPandaImg,
  yesLabel: 'Yes',
  noLabel: 'No',
  tauntMessages: [
    'မနှိပ်ရဘူးလေ',
    'No ကို မနှိပ်ပါနဲ့နော် 🥺',
    'Yes ကိုပဲ နှိပ်လိုက်ပါလား 💖',
    'ဟွန့်... မိမှာမဟုတ်ဘူး 😜',
    'ပြေးပြီနော်... Yes ပဲရွေး 💕',
    'စိတ်ကောက်တော့မှာနော် 🐼💔'
  ],

  successTitle: 'ယေးးးးး ပျော်လိုက်တာ ....',
  successBody: 'ဒါဆိုရင် တို့နှစ်ယောက်\nချစ်သူတွေဖြစ်သွားပြီနော် 💖\nဘယ်တော့မှမခွဲကြေး'
  ,
  successImage: hugCoupleImg
};
