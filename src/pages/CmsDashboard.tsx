import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { collection, getDocs, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { SiteData, defaultSiteData } from '../contexts/SiteContext';
import { onAuthStateChanged } from 'firebase/auth';
import { CmsSiteModal } from '../components/CmsSiteModal';
import { deleteAudioFromFirestore } from '../utils/audioUpload';
import {
  Heart,
  Plus,
  Search,
  Eye,
  Copy,
  Check,
  Trash2,
  Edit3,
  Calendar,
  Phone,
  CreditCard,
  LogOut,
  Smile,
  Sparkles,
  Send,
  Mail,
  Trees,
  Cake,
  AlertTriangle,
  X,
  KeyRound,
  QrCode,
  Type
} from 'lucide-react';
import { CmsPreviewModal, PreviewTarget } from '../components/CmsPreviewModal';
import { PWAInstallButton } from '../components/cms/PWAInstallButton';
import { OfflineIndicator } from '../components/cms/OfflineIndicator';
import { QrCodeStudio, QrSavedLinkItem } from '../components/cms/QrCodeStudio';
import { UrlToTextStudio } from '../components/cms/UrlToTextStudio';
import CmsEditSite from './CmsEditSite';
import { MediaAvatar } from '../components/MediaAvatar';
import { CoupleProject } from '../kyuu/types';
import { defaultKyuuProject } from '../kyuu/defaultData';
import { KYUU_DEFAULT_ASSETS } from '../kyuu/defaultAssets';
import {
  fetchKyuuCmsProjects,
  saveKyuuCmsProject,
  deleteKyuuCmsProject
} from '../kyuu/kyuuFirebase';
import { KyuuCmsModal } from '../kyuu/components/KyuuCmsModal';
import { SmartMedia } from '../kyuu/components/SmartMedia';
import { MiniSite } from '../types/romantic';
import { DEFAULT_WEBSITES, SAMPLE_IMAGES } from '../romantic/defaultData';
import {
  fetchRomanticCmsSites,
  saveRomanticCmsSite,
  deleteRomanticCmsSite
} from '../romantic/romanticFirebase';
import { RomanticCmsModal } from '../romantic/components/RomanticCmsModal';
import { DearCrushSite } from '../dearcrush/types';
import { DEAR_CRUSH_ASSETS, DEFAULT_DEAR_CRUSH_SITE } from '../dearcrush/defaultData';
import {
  fetchDearCrushCmsSites,
  saveDearCrushCmsSite,
  deleteDearCrushCmsSite
} from '../dearcrush/dearCrushFirebase';
import { DearCrushCmsModal } from '../dearcrush/components/DearCrushCmsModal';
import { DearCrushMedia } from '../dearcrush/components/DearCrushMedia';
import { RoAnniversarySite } from '../roanniversary/types';
import { DEFAULT_RO_ANNIVERSARY_SITE, RO_ANNIVERSARY_ASSETS } from '../roanniversary/defaultData';
import {
  fetchRoAnniversaryCmsSites,
  saveRoAnniversaryCmsSite,
  deleteRoAnniversaryCmsSite
} from '../roanniversary/roAnniversaryFirebase';
import { RoAnniversaryCmsModal } from '../roanniversary/components/RoAnniversaryCmsModal';
import { RoPhoto } from '../roanniversary/components/RoPhoto';
import { ChristmasSite } from '../christmas/types';
import { DEFAULT_CHRISTMAS_SITE } from '../christmas/defaultData';
import {
  fetchChristmasCmsSites,
  saveChristmasCmsSite,
  deleteChristmasCmsSite
} from '../christmas/christmasFirebase';
import { ChristmasCmsModal } from '../christmas/components/ChristmasCmsModal';
import { HappyBirthdaySite } from '../happybirthday/types';
import { DEFAULT_HAPPY_BIRTHDAY_SITE, HB_DEFAULT_ASSETS } from '../happybirthday/defaultData';
import {
  fetchHappyBirthdayCmsSites,
  saveHappyBirthdayCmsSite,
  deleteHappyBirthdayCmsSite
} from '../happybirthday/happyBirthdayFirebase';
import { HappyBirthdayCmsModal } from '../happybirthday/components/HappyBirthdayCmsModal';
import { HappyBirthdayMedia } from '../happybirthday/components/HappyBirthdayMedia';

type CmsMode =
  | 'anniversary'
  | 'kyuu'
  | 'romantic'
  | 'dearcrush'
  | 'roanniversary'
  | 'christmas'
  | 'happybirthday'
  | 'qrcode'
  | 'urltotext';

function DeleteConfirmDialog({
  title,
  itemName,
  isDeleting,
  onCancel,
  onConfirm
}: {
  title: string;
  itemName: string;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl border border-slate-200">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 text-red-600 flex items-center justify-center shrink-0">
            <AlertTriangle size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 leading-snug">{title}</h3>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              <span className="font-semibold text-slate-900">"{itemName}"</span> ကို
              ဖျက်လိုက်ပါက ပြန်လည်ရယူနိုင်မည် မဟုတ်ပါ။
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
          >
            မဖျက်တော့ပါ
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
          >
            {isDeleting ? 'ဖျက်နေသည်...' : 'ဖျက်မည်'}
          </button>
        </div>
      </div>
    </div>
  );
}

function SiteList() {
  const [cmsMode, setCmsMode] = useState<CmsMode>('anniversary');
  const [sites, setSites] = useState<SiteData[]>([]);
  const [kyuuProjects, setKyuuProjects] = useState<CoupleProject[]>([]);
  const [romanticSites, setRomanticSites] = useState<MiniSite[]>([]);
  const [dearCrushSites, setDearCrushSites] = useState<DearCrushSite[]>([]);
  const [roAnniversarySites, setRoAnniversarySites] = useState<RoAnniversarySite[]>([]);
  const [christmasSites, setChristmasSites] = useState<ChristmasSite[]>([]);
  const [happyBirthdaySites, setHappyBirthdaySites] = useState<HappyBirthdaySite[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewTarget, setPreviewTarget] = useState<PreviewTarget | null>(null);
  const [qrInitialUrl, setQrInitialUrl] = useState<string>('');

  // Happy Birthday Modal & Delete state
  const [isHappyBirthdayModalOpen, setIsHappyBirthdayModalOpen] = useState(false);
  const [editingHappyBirthday, setEditingHappyBirthday] = useState<HappyBirthdaySite | null>(null);
  const [isNewHappyBirthday, setIsNewHappyBirthday] = useState(false);
  const [happyBirthdayToDelete, setHappyBirthdayToDelete] = useState<HappyBirthdaySite | null>(null);

  // Christmas Modal & Delete state
  const [isChristmasModalOpen, setIsChristmasModalOpen] = useState(false);
  const [editingChristmas, setEditingChristmas] = useState<ChristmasSite | null>(null);
  const [isNewChristmas, setIsNewChristmas] = useState(false);
  const [christmasToDelete, setChristmasToDelete] = useState<ChristmasSite | null>(null);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSite, setEditingSite] = useState<SiteData | null>(null);
  const [isNewProject, setIsNewProject] = useState(false);

  // Kyuu Modal & Delete state
  const [isKyuuModalOpen, setIsKyuuModalOpen] = useState(false);
  const [editingKyuu, setEditingKyuu] = useState<CoupleProject | null>(null);
  const [isNewKyuu, setIsNewKyuu] = useState(false);
  const [kyuuToDelete, setKyuuToDelete] = useState<CoupleProject | null>(null);

  // Romantic Modal & Delete state
  const [isRomanticModalOpen, setIsRomanticModalOpen] = useState(false);
  const [editingRomantic, setEditingRomantic] = useState<MiniSite | null>(null);
  const [isNewRomantic, setIsNewRomantic] = useState(false);
  const [romanticToDelete, setRomanticToDelete] = useState<MiniSite | null>(null);

  // Dear Crush Modal & Delete state
  const [isDearCrushModalOpen, setIsDearCrushModalOpen] = useState(false);
  const [editingDearCrush, setEditingDearCrush] = useState<DearCrushSite | null>(null);
  const [isNewDearCrush, setIsNewDearCrush] = useState(false);
  const [dearCrushToDelete, setDearCrushToDelete] = useState<DearCrushSite | null>(null);

  // Ro-Anniversary Modal & Delete state
  const [isRoAnniModalOpen, setIsRoAnniModalOpen] = useState(false);
  const [editingRoAnni, setEditingRoAnni] = useState<RoAnniversarySite | null>(null);
  const [isNewRoAnni, setIsNewRoAnni] = useState(false);
  const [roAnniToDelete, setRoAnniToDelete] = useState<RoAnniversarySite | null>(null);

  // Delete confirm state
  const [siteToDelete, setSiteToDelete] = useState<SiteData | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadSites = async () => {
    try {
      setLoading(true);
      const [snap, kyuuList, romanticList, dearCrushList, roAnniList, xmasList, hbList] = await Promise.all([
        getDocs(collection(db, 'sites')),
        fetchKyuuCmsProjects(),
        fetchRomanticCmsSites(),
        fetchDearCrushCmsSites(),
        fetchRoAnniversaryCmsSites(),
        fetchChristmasCmsSites(),
        fetchHappyBirthdayCmsSites()
      ]);
      const list: SiteData[] = snap.docs.map(d => {
        const data = d.data();
        return {
          ...defaultSiteData,
          ...data,
          id: d.id,
          slug: data.slug || d.id
        } as SiteData;
      });
      setSites(list);
      setKyuuProjects(kyuuList);
      setRomanticSites(romanticList);
      setDearCrushSites(dearCrushList);
      setRoAnniversarySites(roAnniList);
      setChristmasSites(xmasList);
      setHappyBirthdaySites(hbList);
    } catch (err) {
      console.error('Failed to load sites:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSites();
  }, []);

  const handleOpenCreate = () => {
    if (cmsMode === 'kyuu') {
      setEditingKyuu({
        ...JSON.parse(JSON.stringify(defaultKyuuProject)),
        id: '',
        slug: '',
        clientName: '',
        clientPhone: '',
        priceNote: '',
        createdAt: new Date().toISOString()
      });
      setIsNewKyuu(true);
      setIsKyuuModalOpen(true);
      return;
    }
    if (cmsMode === 'romantic') {
      setEditingRomantic({
        ...JSON.parse(JSON.stringify(DEFAULT_WEBSITES.default)),
        id: '',
        slug: '',
        clientName: '',
        clientPhone: '',
        priceNote: '',
        createdAt: new Date().toISOString()
      });
      setIsNewRomantic(true);
      setIsRomanticModalOpen(true);
      return;
    }
    if (cmsMode === 'dearcrush') {
      setEditingDearCrush({
        ...JSON.parse(JSON.stringify(DEFAULT_DEAR_CRUSH_SITE)),
        id: '',
        slug: '',
        clientName: '',
        clientPhone: '',
        priceNote: '',
        createdAt: new Date().toISOString()
      });
      setIsNewDearCrush(true);
      setIsDearCrushModalOpen(true);
      return;
    }
    if (cmsMode === 'roanniversary') {
      setEditingRoAnni({
        ...JSON.parse(JSON.stringify(DEFAULT_RO_ANNIVERSARY_SITE)),
        id: '',
        slug: '',
        clientName: '',
        clientPhone: '',
        priceNote: '',
        createdAt: new Date().toISOString()
      });
      setIsNewRoAnni(true);
      setIsRoAnniModalOpen(true);
      return;
    }
    if (cmsMode === 'christmas') {
      setEditingChristmas({
        ...JSON.parse(JSON.stringify(DEFAULT_CHRISTMAS_SITE)),
        id: '',
        slug: '',
        clientName: '',
        clientPhone: '',
        priceNote: '',
        createdAt: new Date().toISOString()
      });
      setIsNewChristmas(true);
      setIsChristmasModalOpen(true);
      return;
    }
    if (cmsMode === 'happybirthday') {
      setEditingHappyBirthday({
        ...JSON.parse(JSON.stringify(DEFAULT_HAPPY_BIRTHDAY_SITE)),
        id: '',
        slug: '',
        clientName: '',
        clientPhone: '',
        priceNote: '',
        createdAt: new Date().toISOString()
      });
      setIsNewHappyBirthday(true);
      setIsHappyBirthdayModalOpen(true);
      return;
    }
    setEditingSite({
      ...defaultSiteData,
      id: '',
      slug: '',
      clientName: '',
      customerPhone: '',
      paymentNote: '',
      createdAt: new Date().toISOString()
    });
    setIsNewProject(true);
    setIsModalOpen(true);
  };

  const handleSaveKyuu = async (project: CoupleProject) => {
    await saveKyuuCmsProject(project);
    await loadSites();
  };

  const handleSaveRomantic = async (site: MiniSite) => {
    await saveRomanticCmsSite(site);
    await loadSites();
  };

  const handleSaveDearCrush = async (site: DearCrushSite) => {
    await saveDearCrushCmsSite(site);
    await loadSites();
  };

  const handleSaveRoAnni = async (site: RoAnniversarySite) => {
    await saveRoAnniversaryCmsSite(site);
    await loadSites();
  };

  const handleSaveChristmas = async (site: ChristmasSite) => {
    await saveChristmasCmsSite(site);
    await loadSites();
  };

  const handleSaveHappyBirthday = async (site: HappyBirthdaySite) => {
    await saveHappyBirthdayCmsSite(site);
    await loadSites();
  };

  const handleDeleteHappyBirthdayConfirm = async () => {
    if (!happyBirthdayToDelete) return;
    try {
      setIsDeleting(true);
      if (happyBirthdayToDelete.musicUrl) {
        deleteAudioFromFirestore(happyBirthdayToDelete.musicUrl).catch(console.warn);
      }
      await deleteHappyBirthdayCmsSite(happyBirthdayToDelete.id);
      setHappyBirthdaySites(prev => prev.filter(hb => hb.id !== happyBirthdayToDelete.id));
      setHappyBirthdayToDelete(null);
    } catch (err: any) {
      console.error('Failed to delete Happy Birthday site:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteChristmasConfirm = async () => {
    if (!christmasToDelete) return;
    try {
      setIsDeleting(true);
      await deleteChristmasCmsSite(christmasToDelete.id);
      setChristmasSites(prev => prev.filter(c => c.id !== christmasToDelete.id));
      setChristmasToDelete(null);
    } catch (err: any) {
      console.error('Failed to delete Christmas site:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteRoAnniConfirm = async () => {
    if (!roAnniToDelete) return;
    try {
      setIsDeleting(true);
      await deleteRoAnniversaryCmsSite(roAnniToDelete);
      setRoAnniversarySites(prev => prev.filter(r => r.id !== roAnniToDelete.id));
      setRoAnniToDelete(null);
    } catch (err: any) {
      console.error('Failed to delete Ro-Anniversary site:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteDearCrushConfirm = async () => {
    if (!dearCrushToDelete) return;
    try {
      setIsDeleting(true);
      await deleteDearCrushCmsSite(dearCrushToDelete.id);
      setDearCrushSites(prev => prev.filter(d => d.id !== dearCrushToDelete.id));
      setDearCrushToDelete(null);
    } catch (err: any) {
      alert('Failed to delete: ' + err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteRomanticConfirm = async () => {
    if (!romanticToDelete) return;
    try {
      setIsDeleting(true);
      await deleteRomanticCmsSite(romanticToDelete.id);
      setRomanticSites(prev => prev.filter(r => r.id !== romanticToDelete.id));
      setRomanticToDelete(null);
    } catch (err: any) {
      alert('Failed to delete: ' + err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteKyuuConfirm = async () => {
    if (!kyuuToDelete) return;
    try {
      setIsDeleting(true);
      if (kyuuToDelete.musicUrl) {
        deleteAudioFromFirestore(kyuuToDelete.musicUrl).catch(console.warn);
      }
      await deleteKyuuCmsProject(kyuuToDelete.id);
      setKyuuProjects(prev => prev.filter(p => p.id !== kyuuToDelete.id));
      setKyuuToDelete(null);
    } catch (err: any) {
      alert('Failed to delete: ' + err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleOpenEdit = (site: SiteData) => {
    setEditingSite(site);
    setIsNewProject(false);
    setIsModalOpen(true);
  };

  const handleSaveSite = async (savedData: SiteData) => {
    const siteId = savedData.id || savedData.slug || 'couple';
    const cleanPayload = JSON.parse(JSON.stringify(savedData)) as SiteData;
    await setDoc(doc(db, 'sites', siteId), cleanPayload);
    await loadSites();
  };

  const handleDeleteConfirm = async () => {
    if (!siteToDelete) return;
    try {
      setIsDeleting(true);
      if (siteToDelete.music?.audioUrl) {
        deleteAudioFromFirestore(siteToDelete.music.audioUrl).catch(console.warn);
      }
      await deleteDoc(doc(db, 'sites', siteToDelete.id));
      setSites(prev => prev.filter(s => s.id !== siteToDelete.id));
      setSiteToDelete(null);
    } catch (err: any) {
      alert('Failed to delete: ' + err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const baseOrigin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://tutuchit-anniversary.web.app';
  const baseHost =
    typeof window !== 'undefined' && window.location.host
      ? window.location.host
      : 'tutuchit-anniversary.web.app';

  const handleCopyLink = (slugOrId: string) => {
    const url = `${baseOrigin}/${slugOrId}`;
    navigator.clipboard.writeText(url);
    setCopiedId(slugOrId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleOpenQrForUrl = (url: string) => {
    setQrInitialUrl(url);
    setCmsMode('qrcode');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filtered lists
  const query = searchQuery.toLowerCase().trim();

  const filteredSites = sites.filter(site => {
    if (!query) return true;
    return (
      (site.clientName && site.clientName.toLowerCase().includes(query)) ||
      (site.customerPhone && site.customerPhone.includes(query)) ||
      (site.slug && site.slug.toLowerCase().includes(query)) ||
      (site.id && site.id.toLowerCase().includes(query)) ||
      (site.home?.boyName && site.home.boyName.toLowerCase().includes(query)) ||
      (site.home?.girlName && site.home.girlName.toLowerCase().includes(query))
    );
  });

  const filteredKyuu = kyuuProjects.filter(kp => {
    if (!query) return true;
    return (
      (kp.clientName || '').toLowerCase().includes(query) ||
      (kp.clientPhone || '').includes(query) ||
      (kp.slug || '').toLowerCase().includes(query)
    );
  });

  const filteredRomantic = romanticSites.filter(rs => {
    if (!query) return true;
    return (
      (rs.clientName || '').toLowerCase().includes(query) ||
      (rs.clientPhone || '').includes(query) ||
      (rs.slug || '').toLowerCase().includes(query) ||
      (rs.settings?.boyfriendName || '').toLowerCase().includes(query) ||
      (rs.settings?.girlfriendName || '').toLowerCase().includes(query)
    );
  });

  const filteredDearCrush = dearCrushSites.filter(dc => {
    if (!query) return true;
    return (
      (dc.clientName || '').toLowerCase().includes(query) ||
      (dc.clientPhone || '').includes(query) ||
      (dc.slug || '').toLowerCase().includes(query)
    );
  });

  const filteredRoAnni = roAnniversarySites.filter(ra => {
    if (!query) return true;
    return (
      (ra.clientName || '').toLowerCase().includes(query) ||
      (ra.clientPhone || '').includes(query) ||
      (ra.slug || '').toLowerCase().includes(query)
    );
  });

  const filteredChristmasSites = christmasSites.filter(cs => {
    if (!query) return true;
    return (
      (cs.clientName && cs.clientName.toLowerCase().includes(query)) ||
      (cs.clientPhone && cs.clientPhone.includes(query)) ||
      (cs.slug && cs.slug.toLowerCase().includes(query)) ||
      (cs.id && cs.id.toLowerCase().includes(query)) ||
      (cs.settings?.boyfriendName && cs.settings.boyfriendName.toLowerCase().includes(query)) ||
      (cs.settings?.girlfriendName && cs.settings.girlfriendName.toLowerCase().includes(query))
    );
  });

  const filteredHappyBirthdaySites = happyBirthdaySites.filter(hb => {
    if (!query) return true;
    return (
      (hb.clientName || '').toLowerCase().includes(query) ||
      (hb.clientPhone || '').includes(query) ||
      (hb.slug || '').toLowerCase().includes(query) ||
      (hb.id || '').toLowerCase().includes(query) ||
      (hb.introTitle || '').toLowerCase().includes(query)
    );
  });

  const templateConfigs: {
    key: CmsMode;
    name: string;
    title: string;
    subtitle: string;
    createLabel: string;
    count: number;
    icon: React.ReactNode;
    accentBg: string;
    accentHover: string;
    routePattern: string;
  }[] = [
    {
      key: 'anniversary',
      name: 'Anniversary',
      title: 'စုံတွဲများစာရင်း (Couple Projects)',
      subtitle: '',
      createLabel: 'စုံတွဲအသစ် ဖန်တီးမည်',
      count: sites.length,
      icon: <Heart size={16} />,
      accentBg: 'bg-[#9f1239]',
      accentHover: 'hover:bg-[#881337]',
      routePattern: '/:slug'
    },
    {
      key: 'kyuu',
      name: 'Kyuu',
      title: 'Kyuu (ချော့တဲ့) Website စာရင်း',
      subtitle: 'ကောင်မလေးကိုချော့တဲ့ Interactive Website များ',
      createLabel: 'Kyuu Website အသစ် ဖန်တီးမည်',
      count: kyuuProjects.length,
      icon: <Smile size={16} />,
      accentBg: 'bg-rose-600',
      accentHover: 'hover:bg-rose-700',
      routePattern: '/kyuu/:slug'
    },
    {
      key: 'romantic',
      name: 'Romantic',
      title: 'Tutuchit Romantic စာရင်း',
      subtitle: 'Passcode Lock · 3D Gift · Memory Lane · Polaroid Keepsake',
      createLabel: 'Romantic အသစ် ဖန်တီးမည်',
      count: romanticSites.length,
      icon: <Sparkles size={16} />,
      accentBg: 'bg-[#780614]',
      accentHover: 'hover:bg-[#5e0510]',
      routePattern: '/romantic/:slug'
    },
    {
      key: 'dearcrush',
      name: 'Dear Crush',
      title: 'Dear Crush (ဖွင့်ပြော) စာရင်း',
      subtitle: 'Crush ကို ချစ်ခွင့်ပန်တဲ့ No-Button ထွက်ပြေး Interactive Website',
      createLabel: 'Dear Crush အသစ် ဖန်တီးမည်',
      count: dearCrushSites.length,
      icon: <Send size={16} />,
      accentBg: 'bg-[#e11d48]',
      accentHover: 'hover:bg-[#be123c]',
      routePattern: '/dearcrush/:slug'
    },
    {
      key: 'roanniversary',
      name: 'Ro-Anniversary',
      title: 'Ro-Anniversary (Red Aesthetic)',
      subtitle: 'Red Satin Foil · Wax Envelope · Gingham Letter · Song · Polaroid',
      createLabel: 'Ro-Anniversary အသစ် ဖန်တီးမည်',
      count: roAnniversarySites.length,
      icon: <Mail size={16} />,
      accentBg: 'bg-[#991b1b]',
      accentHover: 'hover:bg-[#7f1d1d]',
      routePattern: '/ro-anniversary/:slug'
    },
    {
      key: 'christmas',
      name: 'Christmas',
      title: 'Christmas (ခရစ္စမတ် လက်ဆောင်)',
      subtitle: 'ALL I WANT for Christmas · Peppermint Record · Photo Tree · Letter',
      createLabel: 'Christmas အသစ် ဖန်တီးမည်',
      count: christmasSites.length,
      icon: <Trees size={16} />,
      accentBg: 'bg-[#15803d]',
      accentHover: 'hover:bg-[#166534]',
      routePattern: '/christmas/:slug'
    },
    {
      key: 'happybirthday',
      name: 'Happy Birthday',
      title: 'Happy Birthday (မွေးနေ့ Memo)',
      subtitle: 'Washi Pink Card · Birthday Melody · Interactive Cake · Love Letter · Memory Photos',
      createLabel: 'Happy Birthday အသစ် ဖန်တီးမည်',
      count: happyBirthdaySites.length,
      icon: <Cake size={16} />,
      accentBg: 'bg-[#e11d48]',
      accentHover: 'hover:bg-[#be123c]',
      routePattern: '/happy-birthday/:slug'
    }
  ];

  const activeTemplate = templateConfigs.find(t => t.key === cmsMode) || templateConfigs[0];
  const totalProjectCount =
    sites.length +
    kyuuProjects.length +
    romanticSites.length +
    dearCrushSites.length +
    roAnniversarySites.length +
    christmasSites.length +
    happyBirthdaySites.length;

  const activeFilteredCount =
    cmsMode === 'anniversary'
      ? filteredSites.length
      : cmsMode === 'kyuu'
      ? filteredKyuu.length
      : cmsMode === 'romantic'
      ? filteredRomantic.length
      : cmsMode === 'dearcrush'
      ? filteredDearCrush.length
      : cmsMode === 'roanniversary'
      ? filteredRoAnni.length
      : cmsMode === 'christmas'
      ? filteredChristmasSites.length
      : cmsMode === 'happybirthday'
      ? filteredHappyBirthdaySites.length
      : 0;

  const savedQrLinks: QrSavedLinkItem[] = [
    ...sites.map((site) => ({
      id: `anni-${site.id}`,
      label: site.clientName || `${site.home?.boyName || ''} & ${site.home?.girlName || ''}` || site.id,
      category: 'Anniversary',
      url: `${baseOrigin}/${site.slug || site.id}`
    })),
    ...kyuuProjects.map((kp) => ({
      id: `kyuu-${kp.id}`,
      label: kp.clientName || kp.slug || kp.id,
      category: 'Kyuu',
      url: `${baseOrigin}/kyuu/${kp.slug || kp.id}`
    })),
    ...romanticSites.map((rs) => ({
      id: `rom-${rs.id}`,
      label: rs.clientName || `${rs.settings?.boyfriendName || ''} & ${rs.settings?.girlfriendName || ''}` || rs.id,
      category: 'Romantic',
      url: `${baseOrigin}/romantic/${rs.slug || rs.id}`
    })),
    ...dearCrushSites.map((dc) => ({
      id: `dc-${dc.id}`,
      label: dc.clientName || dc.slug || dc.id,
      category: 'Dear Crush',
      url: `${baseOrigin}/dearcrush/${dc.slug || dc.id}`
    })),
    ...roAnniversarySites.map((ra) => ({
      id: `ro-${ra.id}`,
      label: ra.clientName || ra.slug || ra.id,
      category: 'Ro-Anniversary',
      url: `${baseOrigin}/ro-anniversary/${ra.slug || ra.id}`
    })),
    ...christmasSites.map((cs) => ({
      id: `xmas-${cs.id}`,
      label: cs.clientName || `${cs.settings?.boyfriendName || ''} & ${cs.settings?.girlfriendName || ''}` || cs.id,
      category: 'Christmas',
      url: `${baseOrigin}/christmas/${cs.slug || cs.id}`
    })),
    ...happyBirthdaySites.map((hb) => ({
      id: `hb-${hb.id}`,
      label: hb.clientName || hb.introTitle || hb.slug || hb.id,
      category: 'Happy Birthday',
      url: `${baseOrigin}/happy-birthday/${hb.slug || hb.id}`
    }))
  ];

  return (
    <div className="max-w-[1380px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
      <div className="flex flex-col lg:flex-row gap-5 lg:gap-8 items-start">
        {/* LEFT STUDIO SIDEBAR (Desktop) */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 sticky top-22 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-3 space-y-1">
            <div className="px-3 py-2 text-[11px] font-semibold text-slate-400 tracking-wide">
              Templates
            </div>
            {templateConfigs.map((item) => {
              const isActive = cmsMode === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setCmsMode(item.key)}
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <span className={isActive ? 'text-rose-300' : 'text-slate-400'}>
                      {item.icon}
                    </span>
                    <span className="truncate">{item.name}</span>
                  </span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}

            <div className="pt-2 mt-2 border-t border-slate-100 space-y-1">
              <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 tracking-wide">
                Tools
              </div>
              <button
                type="button"
                onClick={() => setCmsMode('qrcode')}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  cmsMode === 'qrcode'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <span className={cmsMode === 'qrcode' ? 'text-rose-300' : 'text-slate-400'}>
                    <QrCode size={16} />
                  </span>
                  <span className="truncate">QR Code Studio</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setCmsMode('urltotext')}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  cmsMode === 'urltotext'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <span className={cmsMode === 'urltotext' ? 'text-rose-300' : 'text-slate-400'}>
                    <Type size={16} />
                  </span>
                  <span className="truncate">URL to Text</span>
                </span>
              </button>
            </div>
          </div>

          {/* Quiet Summary Strip */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">စုစုပေါင်း ဝက်ဘ်ဆိုက်</span>
              <span className="text-base font-bold text-slate-900 font-mono tabular-nums">
                {totalProjectCount}
              </span>
            </div>
            <div className="h-px bg-slate-100" />
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Template တစ်ခုချင်းစီအလိုက် Client Link များကို အလွယ်တကူ ဖန်တီး၊ ပြင်ဆင်၊ Copy ယူနိုင်ပါသည်။
            </p>
          </div>
        </aside>

        {/* MOBILE & TABLET TEMPLATE SWITCHER */}
        <div className="w-[calc(100%+1.75rem)] -mx-3.5 px-3.5 sm:w-full sm:mx-0 sm:px-0 lg:hidden overflow-x-auto no-scrollbar pb-0.5">
          <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-2xl min-w-max shadow-2xs">
            {templateConfigs.map((item) => {
              const isActive = cmsMode === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setCmsMode(item.key)}
                  className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer active:scale-[0.98] ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span className={isActive ? 'text-rose-300' : 'text-slate-400'}>
                    {item.icon}
                  </span>
                  <span>{item.name}</span>
                  <span className={`font-mono text-[11px] tabular-nums ${isActive ? 'text-slate-300' : 'text-slate-400'}`}>
                    {item.count}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setCmsMode('qrcode')}
              className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer active:scale-[0.98] ${
                cmsMode === 'qrcode'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span className={cmsMode === 'qrcode' ? 'text-rose-300' : 'text-slate-400'}>
                <QrCode size={16} />
              </span>
              <span>QR Code</span>
            </button>
            <button
              type="button"
              onClick={() => setCmsMode('urltotext')}
              className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer active:scale-[0.98] ${
                cmsMode === 'urltotext'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span className={cmsMode === 'urltotext' ? 'text-rose-300' : 'text-slate-400'}>
                <Type size={16} />
              </span>
              <span>URL to Text</span>
            </button>
          </div>
        </div>

        {/* MAIN WORKSPACE CONTENT */}
        <div className="flex-1 min-w-0 w-full space-y-5 sm:space-y-6">
          {/* Workspace Header */}
          {cmsMode === 'qrcode' ? (
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5 sm:gap-4 pb-4 sm:pb-5 border-b border-slate-200/90">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 font-medium">
                  <span>Tools</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-600">/qr</span>
                </div>
                <h1 className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
                  QR Code Studio
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Link တစ်ခုထည့်ပြီး Theme နှင့် အရောင်အမျိုးမျိုးပြောင်းကာ QR Code ထုတ်ယူနိုင်ပါသည်။
                </p>
              </div>
            </div>
          ) : cmsMode === 'urltotext' ? (
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5 sm:gap-4 pb-4 sm:pb-5 border-b border-slate-200/90">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 font-medium">
                  <span>Tools</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-600">/url-to-text</span>
                </div>
                <h1 className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
                  URL to Text Converter
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Link ကို သာမန်စာသားတစ်ခု (ဥပမာ - Tutuchit) အဖြစ်ပြောင်းပြီး နှိပ်လိုက်လျှင် Link ထဲဝင်သွားအောင် ဖန်တီးနိုင်ပါသည်။
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5 sm:gap-4 pb-4 sm:pb-5 border-b border-slate-200/90">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 font-medium">
                    <span>{activeTemplate.name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-600">{activeTemplate.routePattern}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{activeTemplate.count} projects</span>
                  </div>
                  <h1 className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
                    {activeTemplate.title}
                  </h1>
                  {activeTemplate.subtitle && (
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                      {activeTemplate.subtitle}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className={`w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 ${activeTemplate.accentBg} ${activeTemplate.accentHover} text-white font-semibold rounded-xl shadow-xs transition-all active:scale-[0.98] text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer`}
                >
                  <Plus size={16} />
                  <span>{activeTemplate.createLabel}</span>
                </button>
              </div>

              {/* Search & Count Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="relative flex-1">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="စုံတွဲအမည် (သို့) ဖုန်းနံပါတ် (သို့) Slug ဖြင့် ရှာဖွေပါ..."
                    className="w-full min-h-[44px] pl-10 pr-11 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 outline-none text-base sm:text-sm text-slate-800 placeholder-slate-400 transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[38px] min-h-[38px] flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
                {searchQuery && (
                  <div className="text-xs text-slate-500 font-medium whitespace-nowrap tabular-nums px-1">
                    တွေ့ရှိမှု {activeFilteredCount} ခု
                  </div>
                )}
              </div>
            </>
          )}

          {/* Projects Grid or Tools */}
          {cmsMode === 'qrcode' ? (
            <QrCodeStudio initialUrl={qrInitialUrl} savedLinks={savedQrLinks} />
          ) : cmsMode === 'urltotext' ? (
            <UrlToTextStudio
              initialUrl={qrInitialUrl}
              savedLinks={savedQrLinks}
              onSendToQr={handleOpenQrForUrl}
            />
          ) : loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-2xl border border-slate-200 p-5 h-56 animate-pulse flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="space-y-2 flex-1">
                      <div className="h-4 w-2/3 bg-slate-100 rounded" />
                      <div className="h-3 w-1/2 bg-slate-100 rounded" />
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-slate-100" />
                  </div>
                  <div className="h-9 bg-slate-100 rounded-xl" />
                  <div className="h-9 bg-slate-100 rounded-xl" />
                </div>
              ))}
            </div>
          ) : cmsMode === 'kyuu' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {/* Kyuu Default Demo Card */}
              {!kyuuProjects.some(kp => kp.id === 'default' || kp.slug === 'default') && (
                <div className="bg-slate-50/70 rounded-2xl p-5 border border-dashed border-slate-300 flex flex-col justify-between space-y-4 hover:border-rose-300 transition-colors">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                      <span className="font-semibold text-rose-700">Default Demo</span>
                      <span className="font-mono truncate text-slate-500">/kyuu/default</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      မူလ စံပြ Kyuu ဝက်ဘ်ဆိုက်
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      အဆင့် (၇) ဆင့်ပါ စိတ်ကောက်ချော့တဲ့ Interactive Demo
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-white rounded-xl px-3 py-2 text-xs border border-slate-200/80">
                      <span className="font-mono text-slate-600 truncate mr-2 select-all">
                        {baseOrigin}/kyuu/default
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(`${baseOrigin}/kyuu/default`);
                          setCopiedId('kyuu-default');
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="text-slate-400 hover:text-slate-900 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg hover:bg-slate-100 shrink-0 cursor-pointer"
                      >
                        {copiedId === 'kyuu-default' ? (
                          <Check size={14} className="text-emerald-600" />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        onClick={() => {
                          setEditingKyuu({
                            ...JSON.parse(JSON.stringify(defaultKyuuProject)),
                            id: 'default',
                            slug: 'default'
                          });
                          setIsNewKyuu(false);
                          setIsKyuuModalOpen(true);
                        }}
                        className="flex-1 min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-900 hover:text-white text-slate-800 border border-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 size={14} />
                        <span>ပြင်ဆင်မည်</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewTarget({
                            title: 'မူလ စံပြ Kyuu ဝက်ဘ်ဆိုက်',
                            path: '/kyuu/default',
                            publicUrl: `${baseOrigin}/kyuu/default`
                          })
                        }
                        className="min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        title="CMS ထဲတွင် ကြည့်မည်"
                      >
                        <Eye size={14} />
                        <span>ကြည့်မည်</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {filteredKyuu.map((kp) => {
                const slugOrId = kp.slug || kp.id;
                const publicUrl = `${baseOrigin}/kyuu/${slugOrId}`;
                const copyKey = `kyuu-${slugOrId}`;
                return (
                  <div
                    key={kp.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200/90 hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-slate-900 group-hover:text-rose-700 transition-colors leading-snug truncate">
                            {kp.clientName || slugOrId}
                          </h3>
                          <p className="text-xs font-mono text-slate-500 mt-0.5 truncate">
                            {baseHost}/kyuu/{slugOrId}
                          </p>
                        </div>
                        <div className="w-11 h-11 rounded-xl border border-slate-200 overflow-hidden bg-slate-50 shrink-0">
                          <SmartMedia
                            src={kp.home?.mediaUrl}
                            fallbackSrc={KYUU_DEFAULT_ASSETS.poutyBear}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-500 pt-3 border-t border-slate-100">
                        {kp.createdAt && (
                          <div className="flex items-center gap-1.5 tabular-nums">
                            <Calendar size={13} className="text-slate-400 shrink-0" />
                            <span>
                              {new Date(kp.createdAt).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                        )}
                        {kp.clientPhone && (
                          <div className="flex items-center gap-1.5 text-slate-600 tabular-nums">
                            <Phone size={13} className="text-slate-400 shrink-0" />
                            <span>{kp.clientPhone}</span>
                          </div>
                        )}
                        {kp.priceNote && (
                          <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                            <CreditCard size={13} className="shrink-0" />
                            <span>{kp.priceNote}</span>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between bg-slate-50 rounded-xl px-3 py-2 text-xs border border-slate-200/70">
                        <span className="font-mono text-slate-600 truncate mr-2 select-all">
                          {publicUrl}
                        </span>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOpenQrForUrl(publicUrl)}
                            className="text-slate-400 hover:text-[#9f1239] min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-rose-50 cursor-pointer"
                            title="QR Code ထုတ်မည်"
                          >
                            <QrCode size={14} />
                          </button>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(publicUrl);
                              setCopiedId(copyKey);
                              setTimeout(() => setCopiedId(null), 2000);
                            }}
                            className="text-slate-400 hover:text-slate-900 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-slate-100 cursor-pointer"
                            title="Copy Link"
                          >
                            {copiedId === copyKey ? (
                              <Check size={14} className="text-emerald-600" />
                            ) : (
                              <Copy size={14} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => {
                          setEditingKyuu(kp);
                          setIsNewKyuu(false);
                          setIsKyuuModalOpen(true);
                        }}
                        className="flex-1 min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-800 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 size={14} />
                        <span>ပြင်ဆင်မည်</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewTarget({
                            title: kp.clientName || slugOrId,
                            path: `/kyuu/${slugOrId}`,
                            publicUrl
                          })
                        }
                        className="min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        title="CMS ထဲတွင် ကြည့်မည်"
                      >
                        <Eye size={14} />
                        <span>ကြည့်မည်</span>
                      </button>
                      <button
                        onClick={() => setKyuuToDelete(kp)}
                        className="min-w-[42px] min-h-[42px] sm:min-w-0 sm:min-h-0 p-2.5 sm:p-2 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                        title="ဖျက်မည်"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : cmsMode === 'romantic' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {/* Romantic Demo Card */}
              {!romanticSites.some(rs => rs.id === 'default' || rs.slug === 'default') && (
                <div className="bg-slate-50/70 rounded-2xl p-5 border border-dashed border-slate-300 flex flex-col justify-between space-y-4 hover:border-rose-300 transition-colors">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                      <span className="font-semibold text-[#780614]">Default Demo</span>
                      <span className="font-mono truncate">/romantic/default</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      မူလ စံပြ Romantic ဝက်ဘ်ဆိုက်
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Passcode Lock (1500) · 3D Gift Box · Memory Lane · Polaroid JPEG Download
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-white rounded-xl px-3 py-2 text-xs border border-slate-200/80">
                      <span className="font-mono text-slate-600 truncate mr-2 select-all">
                        {baseOrigin}/romantic/default
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(`${baseOrigin}/romantic/default`);
                          setCopiedId('romantic-default');
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="text-slate-400 hover:text-slate-900 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg hover:bg-slate-100 shrink-0 cursor-pointer"
                      >
                        {copiedId === 'romantic-default' ? (
                          <Check size={14} className="text-emerald-600" />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        onClick={() => {
                          setEditingRomantic({
                            ...JSON.parse(JSON.stringify(DEFAULT_WEBSITES.default)),
                            id: 'default',
                            slug: 'default'
                          });
                          setIsNewRomantic(false);
                          setIsRomanticModalOpen(true);
                        }}
                        className="flex-1 min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-900 hover:text-white text-slate-800 border border-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 size={14} />
                        <span>ပြင်ဆင်မည်</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewTarget({
                            title: 'မူလ စံပြ Romantic ဝက်ဘ်ဆိုက်',
                            path: '/romantic/default',
                            publicUrl: `${baseOrigin}/romantic/default`
                          })
                        }
                        className="min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        title="CMS ထဲတွင် ကြည့်မည်"
                      >
                        <Eye size={14} />
                        <span>ကြည့်မည်</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {filteredRomantic.map((rs) => {
                const slugOrId = rs.slug || rs.id;
                const publicUrl = `${baseOrigin}/romantic/${slugOrId}`;
                const copyKey = `romantic-${slugOrId}`;
                return (
                  <div
                    key={rs.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200/90 hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-slate-900 group-hover:text-[#780614] transition-colors leading-snug truncate">
                            {rs.clientName || `${rs.settings?.boyfriendName} & ${rs.settings?.girlfriendName}`}
                          </h3>
                          <p className="text-xs font-mono text-slate-500 mt-0.5 truncate">
                            {baseHost}/romantic/{slugOrId}
                          </p>
                        </div>
                        <div className="w-11 h-11 rounded-xl border border-slate-200 overflow-hidden bg-slate-50 shrink-0">
                          <img
                            src={rs.settings?.lockscreenImage || SAMPLE_IMAGES.lockscreen}
                            alt={rs.clientName || slugOrId}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-500 pt-3 border-t border-slate-100">
                        <div className="flex items-center gap-1.5 text-rose-700 font-medium tabular-nums">
                          <KeyRound size={13} className="shrink-0" />
                          <span>Passcode: {rs.settings?.passcode || '1500'}</span>
                        </div>
                        {rs.createdAt && (
                          <div className="flex items-center gap-1.5 tabular-nums">
                            <Calendar size={13} className="text-slate-400 shrink-0" />
                            <span>
                              {new Date(rs.createdAt).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                        )}
                        {rs.clientPhone && (
                          <div className="flex items-center gap-1.5 text-slate-600 tabular-nums">
                            <Phone size={13} className="text-slate-400 shrink-0" />
                            <span>{rs.clientPhone}</span>
                          </div>
                        )}
                        {rs.priceNote && (
                          <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                            <CreditCard size={13} className="shrink-0" />
                            <span>{rs.priceNote}</span>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between bg-slate-50 rounded-xl px-3 py-2 text-xs border border-slate-200/70">
                        <span className="font-mono text-slate-600 truncate mr-2 select-all">
                          {publicUrl}
                        </span>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOpenQrForUrl(publicUrl)}
                            className="text-slate-400 hover:text-[#9f1239] min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-rose-50 cursor-pointer"
                            title="QR Code ထုတ်မည်"
                          >
                            <QrCode size={14} />
                          </button>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(publicUrl);
                              setCopiedId(copyKey);
                              setTimeout(() => setCopiedId(null), 2000);
                            }}
                            className="text-slate-400 hover:text-slate-900 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-slate-100 cursor-pointer"
                            title="Copy Link"
                          >
                            {copiedId === copyKey ? (
                              <Check size={14} className="text-emerald-600" />
                            ) : (
                              <Copy size={14} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => {
                          setEditingRomantic(rs);
                          setIsNewRomantic(false);
                          setIsRomanticModalOpen(true);
                        }}
                        className="flex-1 min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-800 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 size={14} />
                        <span>ပြင်ဆင်မည်</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewTarget({
                            title:
                              rs.clientName ||
                              `${rs.settings?.boyfriendName} & ${rs.settings?.girlfriendName}`,
                            path: `/romantic/${slugOrId}`,
                            publicUrl
                          })
                        }
                        className="min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        title="CMS ထဲတွင် ကြည့်မည်"
                      >
                        <Eye size={14} />
                        <span>ကြည့်မည်</span>
                      </button>
                      <button
                        onClick={() => setRomanticToDelete(rs)}
                        className="min-w-[42px] min-h-[42px] sm:min-w-0 sm:min-h-0 p-2.5 sm:p-2 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                        title="ဖျက်မည်"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : cmsMode === 'dearcrush' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {/* Dear Crush Demo Card */}
              {!dearCrushSites.some(dc => dc.id === 'default' || dc.slug === 'default') && (
                <div className="bg-slate-50/70 rounded-2xl p-5 border border-dashed border-slate-300 flex flex-col justify-between space-y-4 hover:border-rose-300 transition-colors">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                      <span className="font-semibold text-[#e11d48]">Default Demo</span>
                      <span className="font-mono truncate">/dearcrush/default</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      မူလ စံပြ Dear Crush ဝက်ဘ်ဆိုက်
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Crush ဖွင့်ပြောတဲ့ 3-Screen · No ခလုတ် ထွက်ပြေး Interactive Demo
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-white rounded-xl px-3 py-2 text-xs border border-slate-200/80">
                      <span className="font-mono text-slate-600 truncate mr-2 select-all">
                        {baseOrigin}/dearcrush/default
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(`${baseOrigin}/dearcrush/default`);
                          setCopiedId('dearcrush-default');
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="text-slate-400 hover:text-slate-900 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg hover:bg-slate-100 shrink-0 cursor-pointer"
                      >
                        {copiedId === 'dearcrush-default' ? (
                          <Check size={14} className="text-emerald-600" />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        onClick={() => {
                          setEditingDearCrush({
                            ...JSON.parse(JSON.stringify(DEFAULT_DEAR_CRUSH_SITE)),
                            id: 'default',
                            slug: 'default'
                          });
                          setIsNewDearCrush(false);
                          setIsDearCrushModalOpen(true);
                        }}
                        className="flex-1 min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-900 hover:text-white text-slate-800 border border-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 size={14} />
                        <span>ပြင်ဆင်မည်</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewTarget({
                            title: 'မူလ စံပြ Dear Crush ဝက်ဘ်ဆိုက်',
                            path: '/dearcrush/default',
                            publicUrl: `${baseOrigin}/dearcrush/default`
                          })
                        }
                        className="min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        title="CMS ထဲတွင် ကြည့်မည်"
                      >
                        <Eye size={14} />
                        <span>ကြည့်မည်</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {filteredDearCrush.map((dc) => {
                const slugOrId = dc.slug || dc.id;
                const publicUrl = `${baseOrigin}/dearcrush/${slugOrId}`;
                const copyKey = `dearcrush-${slugOrId}`;
                return (
                  <div
                    key={dc.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200/90 hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-slate-900 group-hover:text-[#e11d48] transition-colors leading-snug truncate">
                            {dc.clientName || slugOrId}
                          </h3>
                          <p className="text-xs font-mono text-slate-500 mt-0.5 truncate">
                            {baseHost}/dearcrush/{slugOrId}
                          </p>
                        </div>
                        <div className="w-11 h-11 rounded-xl border border-slate-200 overflow-hidden bg-slate-50 p-1 shrink-0 flex items-center justify-center">
                          <DearCrushMedia
                            src={dc.introImage}
                            fallbackSrc={DEAR_CRUSH_ASSETS.happyPanda}
                            alt={dc.clientName || slugOrId}
                            emojiClassName="text-2xl leading-none select-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-500 pt-3 border-t border-slate-100">
                        {dc.createdAt && (
                          <div className="flex items-center gap-1.5 tabular-nums">
                            <Calendar size={13} className="text-slate-400 shrink-0" />
                            <span>
                              {new Date(dc.createdAt).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                        )}
                        {dc.clientPhone && (
                          <div className="flex items-center gap-1.5 text-slate-600 tabular-nums">
                            <Phone size={13} className="text-slate-400 shrink-0" />
                            <span>{dc.clientPhone}</span>
                          </div>
                        )}
                        {dc.priceNote && (
                          <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                            <CreditCard size={13} className="shrink-0" />
                            <span>{dc.priceNote}</span>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between bg-slate-50 rounded-xl px-3 py-2 text-xs border border-slate-200/70">
                        <span className="font-mono text-slate-600 truncate mr-2 select-all">
                          {publicUrl}
                        </span>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOpenQrForUrl(publicUrl)}
                            className="text-slate-400 hover:text-[#9f1239] min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-rose-50 cursor-pointer"
                            title="QR Code ထုတ်မည်"
                          >
                            <QrCode size={14} />
                          </button>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(publicUrl);
                              setCopiedId(copyKey);
                              setTimeout(() => setCopiedId(null), 2000);
                            }}
                            className="text-slate-400 hover:text-slate-900 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-slate-100 cursor-pointer"
                            title="Copy Link"
                          >
                            {copiedId === copyKey ? (
                              <Check size={14} className="text-emerald-600" />
                            ) : (
                              <Copy size={14} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => {
                          setEditingDearCrush(dc);
                          setIsNewDearCrush(false);
                          setIsDearCrushModalOpen(true);
                        }}
                        className="flex-1 min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-800 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 size={14} />
                        <span>ပြင်ဆင်မည်</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewTarget({
                            title: dc.clientName || slugOrId,
                            path: `/dearcrush/${slugOrId}`,
                            publicUrl
                          })
                        }
                        className="min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        title="CMS ထဲတွင် ကြည့်မည်"
                      >
                        <Eye size={14} />
                        <span>ကြည့်မည်</span>
                      </button>
                      <button
                        onClick={() => setDearCrushToDelete(dc)}
                        className="min-w-[42px] min-h-[42px] sm:min-w-0 sm:min-h-0 p-2.5 sm:p-2 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                        title="ဖျက်မည်"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : cmsMode === 'roanniversary' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {/* Ro-Anniversary Demo Card */}
              {!roAnniversarySites.some(ra => ra.id === 'default' || ra.slug === 'default') && (
                <div className="bg-slate-50/70 rounded-2xl p-5 border border-dashed border-slate-300 flex flex-col justify-between space-y-4 hover:border-red-300 transition-colors">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                      <span className="font-semibold text-[#991b1b]">Default Demo</span>
                      <span className="font-mono truncate">/ro-anniversary/default</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      မူလ စံပြ Ro-Anniversary ဝက်ဘ်ဆိုက်
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Red Satin Foil · Wax Envelope · Gingham Letter + 4 Photos · Song · Keepsake Polaroid
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-white rounded-xl px-3 py-2 text-xs border border-slate-200/80">
                      <span className="font-mono text-slate-600 truncate mr-2 select-all">
                        {baseOrigin}/ro-anniversary/default
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(`${baseOrigin}/ro-anniversary/default`);
                          setCopiedId('roanni-default');
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="text-slate-400 hover:text-slate-900 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg hover:bg-slate-100 shrink-0 cursor-pointer"
                      >
                        {copiedId === 'roanni-default' ? (
                          <Check size={14} className="text-emerald-600" />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        onClick={() => {
                          setEditingRoAnni({
                            ...JSON.parse(JSON.stringify(DEFAULT_RO_ANNIVERSARY_SITE)),
                            id: 'default',
                            slug: 'default'
                          });
                          setIsNewRoAnni(false);
                          setIsRoAnniModalOpen(true);
                        }}
                        className="flex-1 min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-900 hover:text-white text-slate-800 border border-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 size={14} />
                        <span>ပြင်ဆင်မည်</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewTarget({
                            title: 'မူလ စံပြ Ro-Anniversary ဝက်ဘ်ဆိုက်',
                            path: '/ro-anniversary/default',
                            publicUrl: `${baseOrigin}/ro-anniversary/default`
                          })
                        }
                        className="min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        title="CMS ထဲတွင် ကြည့်မည်"
                      >
                        <Eye size={14} />
                        <span>ကြည့်မည်</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {filteredRoAnni.map((ra) => {
                const slugOrId = ra.slug || ra.id;
                const publicUrl = `${baseOrigin}/ro-anniversary/${slugOrId}`;
                const copyKey = `roanni-${slugOrId}`;
                return (
                  <div
                    key={ra.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200/90 hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-slate-900 group-hover:text-[#991b1b] transition-colors leading-snug truncate">
                            {ra.clientName || slugOrId}
                          </h3>
                          <p className="text-xs font-mono text-slate-500 mt-0.5 truncate">
                            {baseHost}/ro-anniversary/{slugOrId}
                          </p>
                        </div>
                        <div className="w-11 h-11 rounded-xl border border-slate-200 overflow-hidden bg-slate-50 shrink-0">
                          <RoPhoto
                            src={ra.finalPhoto || ra.collagePhoto1}
                            fallbackSrc={RO_ANNIVERSARY_ASSETS.finalPhoto}
                            alt={ra.clientName || slugOrId}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-500 pt-3 border-t border-slate-100">
                        {ra.createdAt && (
                          <div className="flex items-center gap-1.5 tabular-nums">
                            <Calendar size={13} className="text-slate-400 shrink-0" />
                            <span>
                              {new Date(ra.createdAt).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                        )}
                        {ra.clientPhone && (
                          <div className="flex items-center gap-1.5 text-slate-600 tabular-nums">
                            <Phone size={13} className="text-slate-400 shrink-0" />
                            <span>{ra.clientPhone}</span>
                          </div>
                        )}
                        {ra.priceNote && (
                          <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                            <CreditCard size={13} className="shrink-0" />
                            <span>{ra.priceNote}</span>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between bg-slate-50 rounded-xl px-3 py-2 text-xs border border-slate-200/70">
                        <span className="font-mono text-slate-600 truncate mr-2 select-all">
                          {publicUrl}
                        </span>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOpenQrForUrl(publicUrl)}
                            className="text-slate-400 hover:text-[#9f1239] min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-rose-50 cursor-pointer"
                            title="QR Code ထုတ်မည်"
                          >
                            <QrCode size={14} />
                          </button>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(publicUrl);
                              setCopiedId(copyKey);
                              setTimeout(() => setCopiedId(null), 2000);
                            }}
                            className="text-slate-400 hover:text-slate-900 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-slate-100 cursor-pointer"
                            title="Copy Link"
                          >
                            {copiedId === copyKey ? (
                              <Check size={14} className="text-emerald-600" />
                            ) : (
                              <Copy size={14} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => {
                          setEditingRoAnni(ra);
                          setIsNewRoAnni(false);
                          setIsRoAnniModalOpen(true);
                        }}
                        className="flex-1 min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-800 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 size={14} />
                        <span>ပြင်ဆင်မည်</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewTarget({
                            title: ra.clientName || slugOrId,
                            path: `/ro-anniversary/${slugOrId}`,
                            publicUrl
                          })
                        }
                        className="min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        title="CMS ထဲတွင် ကြည့်မည်"
                      >
                        <Eye size={14} />
                        <span>ကြည့်မည်</span>
                      </button>
                      <button
                        onClick={() => setRoAnniToDelete(ra)}
                        className="min-w-[42px] min-h-[42px] sm:min-w-0 sm:min-h-0 p-2.5 sm:p-2 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                        title="ဖျက်မည်"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : cmsMode === 'christmas' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {/* Default Christmas Demo Card */}
              {!christmasSites.some(cs => cs.id === 'default' || cs.slug === 'default') && (
                <div className="bg-slate-50/70 rounded-2xl p-5 border border-dashed border-slate-300 flex flex-col justify-between space-y-4 hover:border-emerald-400 transition-colors">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                      <span className="font-semibold text-[#15803d]">Default Demo</span>
                      <span className="font-mono truncate">/christmas/default</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      မူလ စံပြ Christmas ဝက်ဘ်ဆိုက်
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      ALL I WANT for Christmas · Peppermint Record · Photo Tree · Love Letter
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-white rounded-xl px-3 py-2 text-xs border border-slate-200/80">
                      <span className="font-mono text-slate-600 select-all truncate mr-2">
                        {baseOrigin}/christmas/default
                      </span>
                      <button
                        onClick={() => handleCopyLink('christmas/default')}
                        className="text-slate-400 hover:text-slate-900 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg hover:bg-slate-100 shrink-0 cursor-pointer"
                        title="Copy Link"
                      >
                        {copiedId === 'christmas/default' ? (
                          <Check size={14} className="text-emerald-600" />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        onClick={() => {
                          setEditingChristmas({
                            ...JSON.parse(JSON.stringify(DEFAULT_CHRISTMAS_SITE)),
                            id: 'default',
                            slug: 'default'
                          });
                          setIsNewChristmas(false);
                          setIsChristmasModalOpen(true);
                        }}
                        className="flex-1 min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-900 hover:text-white text-slate-800 border border-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 size={14} />
                        <span>ပြင်ဆင်မည်</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewTarget({
                            title: 'မူလ စံပြ Christmas ဝက်ဘ်ဆိုက်',
                            path: '/christmas/default',
                            publicUrl: `${baseOrigin}/christmas/default`
                          })
                        }
                        className="min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        title="CMS ထဲတွင် ကြည့်မည်"
                      >
                        <Eye size={14} />
                        <span>ကြည့်မည်</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {filteredChristmasSites.map((cs) => {
                const slugOrId = cs.slug || cs.id;
                const publicUrl = `${baseOrigin}/christmas/${slugOrId}`;
                const localPreviewUrl = `/christmas/${slugOrId}`;
                const isCopied = copiedId === `christmas/${slugOrId}`;

                return (
                  <div
                    key={cs.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200/90 hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-slate-900 group-hover:text-[#15803d] transition-colors leading-snug truncate">
                            {cs.clientName || `${cs.settings.boyfriendName} & ${cs.settings.girlfriendName}`}
                          </h3>
                          <p className="text-xs font-mono text-slate-500 mt-0.5 truncate">
                            {baseHost}/christmas/{slugOrId}
                          </p>
                        </div>
                        <div
                          className="w-11 h-11 rounded-xl border border-slate-200 shrink-0 flex items-center justify-center text-white"
                          style={{ backgroundColor: cs.settings?.backgroundColor || '#720510' }}
                        >
                          <Trees size={18} />
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-500 pt-3 border-t border-slate-100">
                        <div className="text-slate-700 font-medium truncate">
                          {cs.settings.boyfriendName} & {cs.settings.girlfriendName}
                        </div>
                        {cs.createdAt && (
                          <div className="flex items-center gap-1.5 tabular-nums">
                            <Calendar size={13} className="text-slate-400 shrink-0" />
                            <span>
                              {new Date(cs.createdAt).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                        )}
                        {cs.clientPhone && (
                          <div className="flex items-center gap-1.5 text-slate-600 tabular-nums">
                            <Phone size={13} className="text-slate-400 shrink-0" />
                            <span>{cs.clientPhone}</span>
                          </div>
                        )}
                        {cs.priceNote && (
                          <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                            <CreditCard size={13} className="shrink-0" />
                            <span>{cs.priceNote}</span>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between bg-slate-50 rounded-xl px-3 py-2 text-xs border border-slate-200/70">
                        <span className="font-mono text-slate-600 truncate mr-2 select-all">
                          {publicUrl}
                        </span>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOpenQrForUrl(publicUrl)}
                            className="text-slate-400 hover:text-[#9f1239] min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-rose-50 cursor-pointer"
                            title="QR Code ထုတ်မည်"
                          >
                            <QrCode size={14} />
                          </button>
                          <button
                            onClick={() => handleCopyLink(`christmas/${slugOrId}`)}
                            className="text-slate-400 hover:text-slate-900 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-slate-100 cursor-pointer"
                            title="Copy Link"
                          >
                            {isCopied ? (
                              <Check size={14} className="text-emerald-600" />
                            ) : (
                              <Copy size={14} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => {
                          setEditingChristmas(cs);
                          setIsNewChristmas(false);
                          setIsChristmasModalOpen(true);
                        }}
                        className="flex-1 min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-800 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 size={14} />
                        <span>ပြင်ဆင်မည်</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setPreviewTarget({
                            title:
                              cs.clientName ||
                              `${cs.settings.boyfriendName} & ${cs.settings.girlfriendName}`,
                            path: localPreviewUrl,
                            publicUrl
                          })
                        }
                        className="min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        title="CMS ထဲတွင် ကြည့်မည်"
                      >
                        <Eye size={14} />
                        <span>ကြည့်မည်</span>
                      </button>

                      <button
                        onClick={() => setChristmasToDelete(cs)}
                        className="min-w-[42px] min-h-[42px] sm:min-w-0 sm:min-h-0 p-2.5 sm:p-2 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                        title="ဖျက်မည်"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : cmsMode === 'happybirthday' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {/* Default Happy Birthday Demo Card */}
              {!happyBirthdaySites.some(hb => hb.id === 'default' || hb.slug === 'default') && (
                <div className="bg-slate-50/70 rounded-2xl p-5 border border-dashed border-slate-300 flex flex-col justify-between space-y-4 hover:border-rose-300 transition-colors">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                      <span className="font-semibold text-[#e11d48]">Default Demo</span>
                      <span className="font-mono truncate">/happy-birthday/default</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      မူလ စံပြ Happy Birthday Memo
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Washi Pink Card · Birthday Melody · Interactive Cake · Love Letter · Memory Photos
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-white rounded-xl px-3 py-2 text-xs border border-slate-200/80">
                      <span className="font-mono text-slate-600 select-all truncate mr-2">
                        {baseOrigin}/happy-birthday/default
                      </span>
                      <button
                        onClick={() => handleCopyLink('happy-birthday/default')}
                        className="text-slate-400 hover:text-slate-900 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg hover:bg-slate-100 shrink-0 cursor-pointer"
                        title="Copy Link"
                      >
                        {copiedId === 'happy-birthday/default' ? (
                          <Check size={14} className="text-emerald-600" />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        onClick={() => {
                          setEditingHappyBirthday({
                            ...JSON.parse(JSON.stringify(DEFAULT_HAPPY_BIRTHDAY_SITE)),
                            id: 'default',
                            slug: 'default'
                          });
                          setIsNewHappyBirthday(false);
                          setIsHappyBirthdayModalOpen(true);
                        }}
                        className="flex-1 min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-900 hover:text-white text-slate-800 border border-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 size={14} />
                        <span>ပြင်ဆင်မည်</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewTarget({
                            title: 'မူလ စံပြ Happy Birthday Memo',
                            path: '/happy-birthday/default',
                            publicUrl: `${baseOrigin}/happy-birthday/default`
                          })
                        }
                        className="min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        title="CMS ထဲတွင် ကြည့်မည်"
                      >
                        <Eye size={14} />
                        <span>ကြည့်မည်</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {filteredHappyBirthdaySites.map((hb) => {
                const slugOrId = hb.slug || hb.id;
                const publicUrl = `${baseOrigin}/happy-birthday/${slugOrId}`;
                const localPreviewUrl = `/happy-birthday/${slugOrId}`;
                const isCopied = copiedId === `happy-birthday/${slugOrId}`;

                return (
                  <div
                    key={hb.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200/90 hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-slate-900 group-hover:text-[#e11d48] transition-colors leading-snug truncate">
                            {hb.clientName || slugOrId}
                          </h3>
                          <p className="text-xs font-mono text-slate-500 mt-0.5 truncate">
                            {baseHost}/happy-birthday/{slugOrId}
                          </p>
                        </div>
                        <div className="w-11 h-11 rounded-xl border border-rose-100 overflow-hidden bg-rose-50/60 shrink-0 flex items-center justify-center p-1">
                          <HappyBirthdayMedia
                            src={hb.introStickerUrl || HB_DEFAULT_ASSETS.introHug}
                            fallbackSrc={HB_DEFAULT_ASSETS.introHug}
                            alt={hb.clientName || slugOrId}
                            className="w-full h-full object-contain"
                            emojiClassName="text-2xl leading-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-500 pt-3 border-t border-slate-100">
                        <div className="text-slate-700 font-medium truncate">
                          {hb.introTitle || 'Hello မမရေ 💕'}
                        </div>
                        {hb.createdAt && (
                          <div className="flex items-center gap-1.5 tabular-nums">
                            <Calendar size={13} className="text-slate-400 shrink-0" />
                            <span>
                              {new Date(hb.createdAt).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                        )}
                        {hb.clientPhone && (
                          <div className="flex items-center gap-1.5 text-slate-600 tabular-nums">
                            <Phone size={13} className="text-slate-400 shrink-0" />
                            <span>{hb.clientPhone}</span>
                          </div>
                        )}
                        {hb.priceNote && (
                          <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                            <CreditCard size={13} className="shrink-0" />
                            <span>{hb.priceNote}</span>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between bg-slate-50 rounded-xl px-3 py-2 text-xs border border-slate-200/70">
                        <span className="font-mono text-slate-600 truncate mr-2 select-all">
                          {publicUrl}
                        </span>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOpenQrForUrl(publicUrl)}
                            className="text-slate-400 hover:text-[#9f1239] min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-rose-50 cursor-pointer"
                            title="QR Code ထုတ်မည်"
                          >
                            <QrCode size={14} />
                          </button>
                          <button
                            onClick={() => handleCopyLink(`happy-birthday/${slugOrId}`)}
                            className="text-slate-400 hover:text-slate-900 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-slate-100 cursor-pointer"
                            title="Copy Link"
                          >
                            {isCopied ? (
                              <Check size={14} className="text-emerald-600" />
                            ) : (
                              <Copy size={14} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => {
                          setEditingHappyBirthday(hb);
                          setIsNewHappyBirthday(false);
                          setIsHappyBirthdayModalOpen(true);
                        }}
                        className="flex-1 min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-800 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 size={14} />
                        <span>ပြင်ဆင်မည်</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setPreviewTarget({
                            title: hb.clientName || slugOrId,
                            path: localPreviewUrl,
                            publicUrl
                          })
                        }
                        className="min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        title="CMS ထဲတွင် ကြည့်မည်"
                      >
                        <Eye size={14} />
                        <span>ကြည့်မည်</span>
                      </button>

                      <button
                        onClick={() => setHappyBirthdayToDelete(hb)}
                        className="min-w-[42px] min-h-[42px] sm:min-w-0 sm:min-h-0 p-2.5 sm:p-2 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                        title="ဖျက်မည်"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {/* Default Demo Card */}
              {!sites.some(s => s.id === 'demo' || s.id === 'default') && (
                <div className="bg-slate-50/70 rounded-2xl p-5 border border-dashed border-slate-300 flex flex-col justify-between space-y-4 hover:border-rose-300 transition-colors">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                      <span className="font-semibold text-[#9f1239]">Default Demo</span>
                      <span className="font-mono truncate">/demo</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      မူလ စံပြ Demo ဝက်ဘ်ဆိုက်
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Kko & Bby (3 နှစ်နဲ့ ၆ လပြည့် စုံတွဲ ဝက်ဘ်ဆိုက်)
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-white rounded-xl px-3 py-2 text-xs border border-slate-200/80">
                      <span className="font-mono text-slate-600 truncate mr-2 select-all">
                        {baseOrigin}/demo
                      </span>
                      <button
                        onClick={() => handleCopyLink('demo')}
                        className="text-slate-400 hover:text-slate-900 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg hover:bg-slate-100 shrink-0 cursor-pointer"
                        title="Copy Link"
                      >
                        {copiedId === 'demo' ? (
                          <Check size={14} className="text-emerald-600" />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        onClick={() => {
                          setEditingSite({ ...defaultSiteData, id: 'demo', slug: 'demo' });
                          setIsNewProject(false);
                          setIsModalOpen(true);
                        }}
                        className="flex-1 min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-900 hover:text-white text-slate-800 border border-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 size={14} />
                        <span>ပြင်ဆင်မည်</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewTarget({
                            title: 'မူလ စံပြ Demo ဝက်ဘ်ဆိုက်',
                            path: '/demo',
                            publicUrl: `${baseOrigin}/demo`
                          })
                        }
                        className="min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        title="CMS ထဲတွင် ကြည့်မည်"
                      >
                        <Eye size={14} />
                        <span>ကြည့်မည်</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {filteredSites.map(site => {
                const slugOrId = site.slug || site.id;
                const clientName =
                  site.clientName ||
                  `${site.home?.boyName || ''} & ${site.home?.girlName || ''}` ||
                  site.id;
                const publicUrl = `${baseOrigin}/${slugOrId}`;
                const localPreviewUrl = `/${slugOrId}`;
                const isCopied = copiedId === slugOrId;

                return (
                  <div
                    key={site.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200/90 hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-slate-900 group-hover:text-[#9f1239] transition-colors leading-snug truncate">
                            {clientName}
                          </h3>
                          <p className="text-xs font-mono text-slate-500 mt-0.5 truncate">
                            {baseHost}/{slugOrId}
                          </p>
                        </div>

                        {/* Boy and Girl Avatars */}
                        <div className="flex -space-x-2 shrink-0">
                          <div className="w-9 h-9 rounded-full border-2 border-white overflow-hidden bg-slate-100 ring-1 ring-slate-200">
                            <MediaAvatar
                              src={site.home?.boyPhotoUrl || '/kko.jpg'}
                              fallbackSrc="/kko.jpg"
                              alt="Boy"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="w-9 h-9 rounded-full border-2 border-white overflow-hidden bg-slate-100 ring-1 ring-slate-200">
                            <MediaAvatar
                              src={site.home?.girlPhotoUrl || '/bby.jpg'}
                              fallbackSrc="/bby.jpg"
                              alt="Girl"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Metadata info */}
                      <div className="space-y-1.5 text-xs text-slate-500 pt-3 border-t border-slate-100">
                        {site.createdAt && (
                          <div className="flex items-center gap-1.5 tabular-nums">
                            <Calendar size={13} className="text-slate-400 shrink-0" />
                            <span>
                              {new Date(site.createdAt).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                        )}
                        {site.customerPhone && (
                          <div className="flex items-center gap-1.5 text-slate-600 tabular-nums">
                            <Phone size={13} className="text-slate-400 shrink-0" />
                            <span>{site.customerPhone}</span>
                          </div>
                        )}
                        {site.paymentNote && (
                          <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                            <CreditCard size={13} className="shrink-0" />
                            <span>{site.paymentNote}</span>
                          </div>
                        )}
                      </div>

                      {/* Public link bar */}
                      <div className="mt-3 flex items-center justify-between bg-slate-50 rounded-xl px-3 py-2 text-xs border border-slate-200/70">
                        <span className="font-mono text-slate-600 truncate mr-2 select-all">
                          {publicUrl}
                        </span>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOpenQrForUrl(publicUrl)}
                            className="text-slate-400 hover:text-[#9f1239] min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-rose-50 cursor-pointer"
                            title="QR Code ထုတ်မည်"
                          >
                            <QrCode size={14} />
                          </button>
                          <button
                            onClick={() => handleCopyLink(slugOrId)}
                            className="text-slate-400 hover:text-slate-900 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-slate-100 cursor-pointer"
                            title="Copy Link"
                          >
                            {isCopied ? (
                              <Check size={14} className="text-emerald-600" />
                            ) : (
                              <Copy size={14} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Card Actions */}
                    <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => handleOpenEdit(site)}
                        className="flex-1 min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-800 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 size={14} />
                        <span>ပြင်ဆင်မည်</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setPreviewTarget({
                            title: clientName,
                            path: localPreviewUrl,
                            publicUrl
                          })
                        }
                        className="min-h-[42px] sm:min-h-0 py-2.5 sm:py-2 px-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        title="CMS ထဲတွင် ကြည့်မည်"
                      >
                        <Eye size={14} />
                        <span>ကြည့်မည်</span>
                      </button>

                      <button
                        onClick={() => setSiteToDelete(site)}
                        className="min-w-[42px] min-h-[42px] sm:min-w-0 sm:min-h-0 p-2.5 sm:p-2 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                        title="ဖျက်မည်"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Empty Search State */}
          {cmsMode !== 'qrcode' && cmsMode !== 'urltotext' && !loading && searchQuery.trim() !== '' && activeFilteredCount === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800">
                "{searchQuery}" နှင့် ကိုက်ညီသော ပရောဂျက် မတွေ့ပါ
              </p>
              <p className="text-xs text-slate-500">
                စကားလုံးပြောင်းရှာကြည့်ပါ သို့မဟုတ် ရှာဖွေမှုကို ရှင်းလင်းပါ။
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Edit / Create Dear Crush Modal */}
      {isDearCrushModalOpen && (
        <DearCrushCmsModal
          isOpen={isDearCrushModalOpen}
          isNew={isNewDearCrush}
          initialData={editingDearCrush}
          onClose={() => {
            setIsDearCrushModalOpen(false);
            setEditingDearCrush(null);
          }}
          onSave={handleSaveDearCrush}
        />
      )}

      {/* Delete Dear Crush Confirmation Modal */}
      {dearCrushToDelete && (
        <DeleteConfirmDialog
          title="Dear Crush ပရောဂျက် ဖျက်ရန် သေချာပါသလား?"
          itemName={dearCrushToDelete.clientName || dearCrushToDelete.id}
          isDeleting={isDeleting}
          onCancel={() => setDearCrushToDelete(null)}
          onConfirm={handleDeleteDearCrushConfirm}
        />
      )}

      {/* Edit / Create Romantic Modal */}
      {isRomanticModalOpen && (
        <RomanticCmsModal
          isOpen={isRomanticModalOpen}
          isNew={isNewRomantic}
          initialData={editingRomantic}
          onClose={() => {
            setIsRomanticModalOpen(false);
            setEditingRomantic(null);
          }}
          onSave={handleSaveRomantic}
        />
      )}

      {/* Delete Romantic Confirmation Modal */}
      {romanticToDelete && (
        <DeleteConfirmDialog
          title="Romantic ပရောဂျက် ဖျက်ရန် သေချာပါသလား?"
          itemName={romanticToDelete.clientName || romanticToDelete.id}
          isDeleting={isDeleting}
          onCancel={() => setRomanticToDelete(null)}
          onConfirm={handleDeleteRomanticConfirm}
        />
      )}

      {/* Edit / Create Kyuu Modal */}
      {isKyuuModalOpen && (
        <KyuuCmsModal
          isOpen={isKyuuModalOpen}
          isNew={isNewKyuu}
          initialData={editingKyuu}
          onClose={() => {
            setIsKyuuModalOpen(false);
            setEditingKyuu(null);
          }}
          onSave={handleSaveKyuu}
        />
      )}

      {/* Delete Kyuu Confirmation Modal */}
      {kyuuToDelete && (
        <DeleteConfirmDialog
          title="Kyuu ပရောဂျက် ဖျက်ရန် သေချာပါသလား?"
          itemName={kyuuToDelete.clientName || kyuuToDelete.id}
          isDeleting={isDeleting}
          onCancel={() => setKyuuToDelete(null)}
          onConfirm={handleDeleteKyuuConfirm}
        />
      )}

      {/* Edit / Create Site Modal */}
      {isModalOpen && (
        <CmsSiteModal
          isOpen={isModalOpen}
          isNew={isNewProject}
          initialData={editingSite}
          onClose={() => {
            setIsModalOpen(false);
            setEditingSite(null);
          }}
          onSave={handleSaveSite}
        />
      )}

      {/* Delete Confirmation Modal */}
      {siteToDelete && (
        <DeleteConfirmDialog
          title="ပရောဂျက် ဖျက်ရန် သေချာပါသလား?"
          itemName={siteToDelete.clientName || siteToDelete.id}
          isDeleting={isDeleting}
          onCancel={() => setSiteToDelete(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}

      {/* Edit / Create Ro-Anniversary Modal */}
      {isRoAnniModalOpen && (
        <RoAnniversaryCmsModal
          isOpen={isRoAnniModalOpen}
          isNew={isNewRoAnni}
          initialData={editingRoAnni}
          onClose={() => {
            setIsRoAnniModalOpen(false);
            setEditingRoAnni(null);
          }}
          onSave={handleSaveRoAnni}
        />
      )}

      {/* Delete Ro-Anniversary Confirmation Modal */}
      {roAnniToDelete && (
        <DeleteConfirmDialog
          title="Ro-Anniversary ပရောဂျက် ဖျက်ရန် သေချာပါသလား?"
          itemName={roAnniToDelete.clientName || roAnniToDelete.id}
          isDeleting={isDeleting}
          onCancel={() => setRoAnniToDelete(null)}
          onConfirm={handleDeleteRoAnniConfirm}
        />
      )}

      {/* Edit / Create Christmas Modal */}
      {isChristmasModalOpen && (
        <ChristmasCmsModal
          isOpen={isChristmasModalOpen}
          isNew={isNewChristmas}
          initialData={editingChristmas}
          onClose={() => {
            setIsChristmasModalOpen(false);
            setEditingChristmas(null);
          }}
          onSave={handleSaveChristmas}
        />
      )}

      {/* Delete Christmas Confirmation Modal */}
      {christmasToDelete && (
        <DeleteConfirmDialog
          title="Christmas ပရောဂျက် ဖျက်ရန် သေချာပါသလား?"
          itemName={christmasToDelete.clientName || christmasToDelete.id}
          isDeleting={isDeleting}
          onCancel={() => setChristmasToDelete(null)}
          onConfirm={handleDeleteChristmasConfirm}
        />
      )}

      {/* Edit / Create Happy Birthday Modal */}
      {isHappyBirthdayModalOpen && (
        <HappyBirthdayCmsModal
          isOpen={isHappyBirthdayModalOpen}
          isNew={isNewHappyBirthday}
          initialData={editingHappyBirthday}
          onClose={() => {
            setIsHappyBirthdayModalOpen(false);
            setEditingHappyBirthday(null);
          }}
          onSave={handleSaveHappyBirthday}
        />
      )}

      {/* Delete Happy Birthday Confirmation Modal */}
      {happyBirthdayToDelete && (
        <DeleteConfirmDialog
          title="Happy Birthday ပရောဂျက် ဖျက်ရန် သေချာပါသလား?"
          itemName={happyBirthdayToDelete.clientName || happyBirthdayToDelete.id}
          isDeleting={isDeleting}
          onCancel={() => setHappyBirthdayToDelete(null)}
          onConfirm={handleDeleteHappyBirthdayConfirm}
        />
      )}

      {/* Mobile Quick Create Thumb Button */}
      {cmsMode !== 'qrcode' && cmsMode !== 'urltotext' && (
        <button
          type="button"
          onClick={handleOpenCreate}
          aria-label={activeTemplate.createLabel}
          className={`fixed bottom-5 right-4 z-30 sm:hidden w-13 h-13 rounded-2xl ${activeTemplate.accentBg} ${activeTemplate.accentHover} text-white shadow-lg flex items-center justify-center active:scale-95 transition-all cursor-pointer`}
        >
          <Plus size={22} />
        </button>
      )}

      {/* In-CMS Live Template Preview Modal */}
      <CmsPreviewModal
        target={previewTarget}
        onClose={() => setPreviewTarget(null)}
      />
    </div>
  );
}

export default function CmsDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, user => {
      if (!user || user.email !== 'admin@fast.com') {
        navigate('/cmslogin');
      } else {
        setUserEmail(user.email);
        setLoading(false);
      }
    });
    return unsub;
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-[100dvh] bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#9f1239] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      className="cms-root min-h-[100dvh] bg-slate-50 text-slate-800 pb-20 sm:pb-12"
      style={{ fontFamily: "'Plus Jakarta Sans', 'Noto Sans Myanmar', sans-serif" }}
    >
      {/* Clean Studio Top Bar */}
      <nav className="bg-white/95 backdrop-blur-md border-b border-slate-200/90 sticky top-0 z-30">
        <div className="max-w-[1380px] mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#9f1239] text-white flex items-center justify-center shadow-xs shrink-0">
              <Heart size={16} fill="currentColor" />
            </div>
            <span className="font-bold text-sm sm:text-lg text-slate-900 tracking-tight whitespace-nowrap truncate">
              Tutuchit CMS
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-slate-600 shrink-0">
            <span className="hidden md:inline text-slate-500 font-medium">
              {userEmail}
            </span>
            <div className="h-4 w-px bg-slate-200 hidden md:block" />
            <PWAInstallButton variant="header" />
            <button
              onClick={() => auth.signOut()}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut size={14} />
              <span>ထွက်မည်</span>
            </button>
          </div>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<SiteList />} />
        <Route path="/edit/:id" element={<CmsEditSite />} />
      </Routes>

      <OfflineIndicator />
    </div>
  );
}
