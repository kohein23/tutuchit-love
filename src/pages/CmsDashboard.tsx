import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { collection, getDocs, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { SiteData, defaultSiteData } from '../contexts/SiteContext';
import { onAuthStateChanged } from 'firebase/auth';
import { CmsSiteModal } from '../components/CmsSiteModal';
import { deleteAudioFromFirestore } from '../utils/audioUpload';
import { 
  Heart, Plus, Search, ExternalLink, Copy, Check, 
  Trash2, Edit3, Calendar, Phone, CreditCard, LogOut 
} from 'lucide-react';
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

function SiteList() {
  const [cmsMode, setCmsMode] = useState<'anniversary' | 'kyuu' | 'romantic' | 'dearcrush' | 'roanniversary'>('anniversary');
  const [sites, setSites] = useState<SiteData[]>([]);
  const [kyuuProjects, setKyuuProjects] = useState<CoupleProject[]>([]);
  const [romanticSites, setRomanticSites] = useState<MiniSite[]>([]);
  const [dearCrushSites, setDearCrushSites] = useState<DearCrushSite[]>([]);
  const [roAnniversarySites, setRoAnniversarySites] = useState<RoAnniversarySite[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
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
      const [snap, kyuuList, romanticList, dearCrushList, roAnniList] = await Promise.all([
        getDocs(collection(db, 'sites')),
        fetchKyuuCmsProjects(),
        fetchRomanticCmsSites(),
        fetchDearCrushCmsSites(),
        fetchRoAnniversaryCmsSites()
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

  const baseOrigin = typeof window !== 'undefined' && window.location.origin ? window.location.origin : 'https://tutuchit-anniversary.web.app';
  const baseHost = typeof window !== 'undefined' && window.location.host ? window.location.host : 'tutuchit-anniversary.web.app';

  const handleCopyLink = (slugOrId: string) => {
    const url = `${baseOrigin}/${slugOrId}`;
    navigator.clipboard.writeText(url);
    setCopiedId(slugOrId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filter sites by name, phone, or slug
  const filteredSites = sites.filter(site => {
    const query = searchQuery.toLowerCase().trim();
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Subheader Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-200/80">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <span>
              {cmsMode === 'kyuu'
                ? 'Kyuu (ချော့တဲ့) Website စာရင်း'
                : cmsMode === 'romantic'
                ? 'Tutuchit Romantic စာရင်း'
                : cmsMode === 'dearcrush'
                ? 'Dear Crush (ဖွင့်ပြော) Website စာရင်း'
                : cmsMode === 'roanniversary'
                ? 'Ro-Anniversary (Red Aesthetic) စာရင်း'
                : 'စုံတွဲများစာရင်း (Couple Projects)'}
            </span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {cmsMode === 'kyuu'
              ? 'ကောင်မလေးကိုချော့တဲ့ Interactive Website များ (/kyuu/:slug)'
              : cmsMode === 'romantic'
              ? 'Passcode Lock + 3D Gift + Memory Lane + Polaroid Keepsake (/romantic/:slug)'
              : cmsMode === 'dearcrush'
              ? 'Crush ကို ချစ်ခွင့်ပန်တဲ့ No-Button ထွက်ပြေး Interactive Website (/dearcrush/:slug)'
              : cmsMode === 'roanniversary'
              ? 'Red Satin Foil + Wax Envelope + Gingham Letter + Song + Polaroid (/ro-anniversary/:slug)'
              : 'Anniversary စုံတွဲပရောဂျက် အားလုံးကို စီမံခန့်ခွဲနိုင်သည့် စနစ် (/:slug)'}
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#881337] hover:bg-[#700f2b] text-white font-semibold rounded-2xl shadow-md shadow-rose-900/20 transition-all hover:scale-[1.02] active:scale-[0.98] text-sm w-full md:w-auto"
        >
          <Plus size={18} />
          <span>
            {cmsMode === 'kyuu'
              ? '+ Kyuu Website အသစ် ဖန်တီးမည်'
              : cmsMode === 'romantic'
              ? '+ Romantic အသစ် ဖန်တီးမည်'
              : cmsMode === 'dearcrush'
              ? '+ Dear Crush အသစ် ဖန်တီးမည်'
              : cmsMode === 'roanniversary'
              ? '+ Ro-Anniversary အသစ် ဖန်တီးမည်'
              : '+ စုံတွဲအသစ် ဖန်တီးမည်'}
          </span>
        </button>
      </div>

      {/* Template Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1.5 bg-white border border-gray-200 rounded-2xl shadow-xs w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setCmsMode('anniversary')}
            className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              cmsMode === 'anniversary'
                ? 'bg-[#881337] text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            💍 Anniversary ({sites.length})
          </button>
          <button
            type="button"
            onClick={() => setCmsMode('kyuu')}
            className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              cmsMode === 'kyuu'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            🥺 Kyuu ({kyuuProjects.length})
          </button>
          <button
            type="button"
            onClick={() => setCmsMode('romantic')}
            className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              cmsMode === 'romantic'
                ? 'bg-[#780614] text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            💝 Romantic ({romanticSites.length})
          </button>
          <button
            type="button"
            onClick={() => setCmsMode('dearcrush')}
            className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              cmsMode === 'dearcrush'
                ? 'bg-[#ff1f6d] text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            💘 Dear Crush ({dearCrushSites.length})
          </button>
          <button
            type="button"
            onClick={() => setCmsMode('roanniversary')}
            className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              cmsMode === 'roanniversary'
                ? 'bg-[#991b1b] text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            💌 Ro-Anniversary ({roAnniversarySites.length})
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="🔍 စုံတွဲအမည် (သို့) ဖုန်းနံပါတ် (သို့) Slug ဖြင့် ရှာဖွေပါ..."
          className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-rose-400 focus:border-rose-400 outline-none text-sm transition-all shadow-sm"
        />
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="text-center py-16 text-gray-500">
          <div className="w-8 h-8 border-3 border-[#881337] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm">ပရောဂျက်များ ရယူနေပါသည်...</p>
        </div>
      ) : cmsMode === 'kyuu' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Kyuu Default Demo Card if not already customized */}
          {!kyuuProjects.some(kp => kp.id === 'default' || kp.slug === 'default') && (
          <div className="bg-gradient-to-br from-rose-50/70 to-pink-50/40 rounded-3xl p-6 border-2 border-dashed border-rose-300 flex flex-col justify-between space-y-4 hover:shadow-md transition-all">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold bg-rose-600 text-white px-3 py-1 rounded-full">
                  Kyuu Demo
                </span>
                <span className="text-xs text-rose-700 font-medium font-mono">{baseHost}/kyuu/default</span>
              </div>
              <h3 className="text-lg font-bold text-gray-900">
                မူလ စံပြ Kyuu ဝက်ဘ်ဆိုက်
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                အဆင့် (၇) ဆင့်ပါ စိတ်ကောက်ချော့တဲ့ Interactive Demo
              </p>
            </div>
            <div className="mt-2 flex items-center justify-between bg-white/80 rounded-xl p-2 text-xs border border-rose-200">
              <span className="font-mono text-gray-600 truncate mr-2 select-all">
                {baseOrigin}/kyuu/default
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${baseOrigin}/kyuu/default`);
                  setCopiedId('kyuu-default');
                  setTimeout(() => setCopiedId(null), 2000);
                }}
                className="text-gray-500 hover:text-gray-900 p-1 shrink-0"
              >
                {copiedId === 'kyuu-default' ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
              </button>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => {
                  setEditingKyuu({ ...JSON.parse(JSON.stringify(defaultKyuuProject)), id: 'default', slug: 'default' });
                  setIsNewKyuu(false);
                  setIsKyuuModalOpen(true);
                }}
                className="flex-1 py-2 px-3 bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Edit3 size={14} /> ပြင်ဆင်မည်
              </button>
              <a
                href="/kyuu/default"
                target="_blank"
                rel="noreferrer"
                className="p-2 bg-white hover:bg-rose-50 text-gray-700 border border-gray-300 rounded-xl transition-colors"
                title="Demo ဖွင့်ကြည့်မည်"
              >
                <ExternalLink size={15} />
              </a>
            </div>
          </div>
          )}

          {kyuuProjects
            .filter((kp) => {
              const q = searchQuery.toLowerCase().trim();
              if (!q) return true;
              return (
                (kp.clientName || '').toLowerCase().includes(q) ||
                (kp.clientPhone || '').includes(q) ||
                (kp.slug || '').toLowerCase().includes(q)
              );
            })
            .map((kp) => {
              const slugOrId = kp.slug || kp.id;
              const publicUrl = `${baseOrigin}/kyuu/${slugOrId}`;
              const copyKey = `kyuu-${slugOrId}`;
              return (
                <div
                  key={kp.id}
                  className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-rose-700 transition-colors leading-snug">
                          {kp.clientName || slugOrId}
                        </h3>
                        <span className="inline-block text-xs font-mono font-medium text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full mt-1">
                          {baseHost}/kyuu/{slugOrId}
                        </span>
                      </div>
                      <div className="w-11 h-11 rounded-2xl border border-rose-100 overflow-hidden bg-rose-50 shrink-0">
                        <SmartMedia
                          src={kp.home?.mediaUrl}
                          fallbackSrc={KYUU_DEFAULT_ASSETS.poutyBear}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-gray-500 pt-2 border-t border-gray-100">
                      {kp.createdAt && (
                        <div className="flex items-center gap-1.5">
                          <Calendar size={13} />
                          <span>{new Date(kp.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        </div>
                      )}
                      {kp.clientPhone && (
                        <div className="flex items-center gap-1.5 text-gray-600">
                          <Phone size={13} />
                          <span>{kp.clientPhone}</span>
                        </div>
                      )}
                      {kp.priceNote && (
                        <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                          <CreditCard size={13} />
                          <span>{kp.priceNote}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between bg-gray-50 rounded-xl p-2 text-xs border border-gray-200">
                      <span className="font-mono text-gray-600 truncate mr-2 select-all">{publicUrl}</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(publicUrl);
                          setCopiedId(copyKey);
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="text-gray-500 hover:text-gray-900 p-1 shrink-0"
                        title="Copy Link"
                      >
                        {copiedId === copyKey ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                    <button
                      onClick={() => {
                        setEditingKyuu(kp);
                        setIsNewKyuu(false);
                        setIsKyuuModalOpen(true);
                      }}
                      className="flex-1 py-2 px-3 bg-gray-100 hover:bg-rose-50 hover:text-rose-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Edit3 size={14} />
                      <span>ပြင်ဆင်မည်</span>
                    </button>
                    <a
                      href={`/kyuu/${slugOrId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors"
                      title="ဝက်ဘ်ဆိုက် ဖွင့်ကြည့်မည်"
                    >
                      <ExternalLink size={15} />
                    </a>
                    <button
                      onClick={() => setKyuuToDelete(kp)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Romantic Demo Card */}
          {!romanticSites.some(rs => rs.id === 'default' || rs.slug === 'default') && (
            <div className="bg-gradient-to-br from-rose-50/80 to-red-50/40 rounded-3xl p-6 border-2 border-dashed border-rose-300 flex flex-col justify-between space-y-4 hover:shadow-md transition-all">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold bg-[#780614] text-white px-3 py-1 rounded-full">
                    Romantic Demo
                  </span>
                  <span className="text-xs text-rose-800 font-medium font-mono">{baseHost}/romantic/default</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900">
                  မူလ စံပြ Romantic ဝက်ဘ်ဆိုက်
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Passcode Lock (1500) · 3D Gift Box · Memory Lane · Polaroid JPEG Download
                </p>
              </div>
              <div className="mt-2 flex items-center justify-between bg-white/80 rounded-xl p-2 text-xs border border-rose-200">
                <span className="font-mono text-gray-600 truncate mr-2 select-all">
                  {baseOrigin}/romantic/default
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${baseOrigin}/romantic/default`);
                    setCopiedId('romantic-default');
                    setTimeout(() => setCopiedId(null), 2000);
                  }}
                  className="text-gray-500 hover:text-gray-900 p-1 shrink-0"
                >
                  {copiedId === 'romantic-default' ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                </button>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => {
                    setEditingRomantic({ ...JSON.parse(JSON.stringify(DEFAULT_WEBSITES.default)), id: 'default', slug: 'default' });
                    setIsNewRomantic(false);
                    setIsRomanticModalOpen(true);
                  }}
                  className="flex-1 py-2 px-3 bg-white hover:bg-rose-50 text-[#780614] border border-rose-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Edit3 size={14} /> ပြင်ဆင်မည်
                </button>
                <a
                  href="/romantic/default"
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 bg-white hover:bg-rose-50 text-gray-700 border border-gray-300 rounded-xl transition-colors"
                  title="Demo ဖွင့်ကြည့်မည်"
                >
                  <ExternalLink size={15} />
                </a>
              </div>
            </div>
          )}

          {romanticSites
            .filter((rs) => {
              const q = searchQuery.toLowerCase().trim();
              if (!q) return true;
              return (
                (rs.clientName || '').toLowerCase().includes(q) ||
                (rs.clientPhone || '').includes(q) ||
                (rs.slug || '').toLowerCase().includes(q) ||
                (rs.settings?.boyfriendName || '').toLowerCase().includes(q) ||
                (rs.settings?.girlfriendName || '').toLowerCase().includes(q)
              );
            })
            .map((rs) => {
              const slugOrId = rs.slug || rs.id;
              const publicUrl = `${baseOrigin}/romantic/${slugOrId}`;
              const copyKey = `romantic-${slugOrId}`;
              return (
                <div
                  key={rs.id}
                  className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-[#780614] transition-colors leading-snug">
                          {rs.clientName || `${rs.settings?.boyfriendName} & ${rs.settings?.girlfriendName}`}
                        </h3>
                        <span className="inline-block text-xs font-mono font-medium text-[#780614] bg-rose-50 px-2.5 py-0.5 rounded-full mt-1">
                          {baseHost}/romantic/{slugOrId}
                        </span>
                      </div>
                      <div className="w-11 h-11 rounded-2xl border border-rose-100 overflow-hidden bg-rose-50 shrink-0">
                        <img
                          src={rs.settings?.lockscreenImage || SAMPLE_IMAGES.lockscreen}
                          alt={rs.clientName || slugOrId}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-gray-500 pt-2 border-t border-gray-100">
                      <div className="flex items-center gap-1.5 text-rose-700 font-medium">
                        <span>Passcode: {rs.settings?.passcode || '1500'}</span>
                      </div>
                      {rs.createdAt && (
                        <div className="flex items-center gap-1.5">
                          <Calendar size={13} />
                          <span>{new Date(rs.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        </div>
                      )}
                      {rs.clientPhone && (
                        <div className="flex items-center gap-1.5 text-gray-600">
                          <Phone size={13} />
                          <span>{rs.clientPhone}</span>
                        </div>
                      )}
                      {rs.priceNote && (
                        <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                          <CreditCard size={13} />
                          <span>{rs.priceNote}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between bg-gray-50 rounded-xl p-2 text-xs border border-gray-200">
                      <span className="font-mono text-gray-600 truncate mr-2 select-all">{publicUrl}</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(publicUrl);
                          setCopiedId(copyKey);
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="text-gray-500 hover:text-gray-900 p-1 shrink-0"
                        title="Copy Link"
                      >
                        {copiedId === copyKey ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                    <button
                      onClick={() => {
                        setEditingRomantic(rs);
                        setIsNewRomantic(false);
                        setIsRomanticModalOpen(true);
                      }}
                      className="flex-1 py-2 px-3 bg-gray-100 hover:bg-rose-50 hover:text-[#780614] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Edit3 size={14} />
                      <span>ပြင်ဆင်မည်</span>
                    </button>
                    <a
                      href={`/romantic/${slugOrId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors"
                      title="ဝက်ဘ်ဆိုက် ဖွင့်ကြည့်မည်"
                    >
                      <ExternalLink size={15} />
                    </a>
                    <button
                      onClick={() => setRomanticToDelete(rs)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Dear Crush Demo Card */}
          {!dearCrushSites.some(dc => dc.id === 'default' || dc.slug === 'default') && (
            <div className="bg-gradient-to-br from-pink-50/80 to-rose-50/50 rounded-3xl p-6 border-2 border-dashed border-pink-300 flex flex-col justify-between space-y-4 hover:shadow-md transition-all">
              <div>
                <div className="flex items-center justify-between mb-2 gap-2">
                  <span className="text-xs font-bold bg-[#ff1f6d] text-white px-3 py-1 rounded-full shrink-0">
                    Dear Crush Demo
                  </span>
                  <span className="text-xs text-rose-700 font-medium font-mono truncate">{baseHost}/dearcrush/default</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900">
                  မူလ စံပြ Dear Crush ဝက်ဘ်ဆိုက်
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Crush ဖွင့်ပြောတဲ့ 3-Screen · No ခလုတ် ထွက်ပြေး Interactive Demo
                </p>
              </div>
              <div className="mt-2 flex items-center justify-between bg-white/80 rounded-xl p-2 text-xs border border-pink-200">
                <span className="font-mono text-gray-600 truncate mr-2 select-all">
                  {baseOrigin}/dearcrush/default
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${baseOrigin}/dearcrush/default`);
                    setCopiedId('dearcrush-default');
                    setTimeout(() => setCopiedId(null), 2000);
                  }}
                  className="text-gray-500 hover:text-gray-900 p-1 shrink-0"
                >
                  {copiedId === 'dearcrush-default' ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                </button>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => {
                    setEditingDearCrush({ ...JSON.parse(JSON.stringify(DEFAULT_DEAR_CRUSH_SITE)), id: 'default', slug: 'default' });
                    setIsNewDearCrush(false);
                    setIsDearCrushModalOpen(true);
                  }}
                  className="flex-1 py-2 px-3 bg-white hover:bg-pink-50 text-[#ff1f6d] border border-pink-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Edit3 size={14} /> ပြင်ဆင်မည်
                </button>
                <a
                  href="/dearcrush/default"
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 bg-white hover:bg-pink-50 text-gray-700 border border-gray-300 rounded-xl transition-colors"
                  title="Demo ဖွင့်ကြည့်မည်"
                >
                  <ExternalLink size={15} />
                </a>
              </div>
            </div>
          )}

          {dearCrushSites
            .filter((dc) => {
              const q = searchQuery.toLowerCase().trim();
              if (!q) return true;
              return (
                (dc.clientName || '').toLowerCase().includes(q) ||
                (dc.clientPhone || '').includes(q) ||
                (dc.slug || '').toLowerCase().includes(q)
              );
            })
            .map((dc) => {
              const slugOrId = dc.slug || dc.id;
              const publicUrl = `${baseOrigin}/dearcrush/${slugOrId}`;
              const copyKey = `dearcrush-${slugOrId}`;
              return (
                <div
                  key={dc.id}
                  className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="min-w-0">
                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-[#ff1f6d] transition-colors leading-snug truncate">
                          {dc.clientName || slugOrId}
                        </h3>
                        <span className="inline-block text-xs font-mono font-medium text-[#ff1f6d] bg-pink-50 px-2.5 py-0.5 rounded-full mt-1 max-w-full truncate">
                          {baseHost}/dearcrush/{slugOrId}
                        </span>
                      </div>
                      <div className="w-11 h-11 rounded-2xl border border-pink-100 overflow-hidden bg-pink-50/60 p-1 shrink-0 flex items-center justify-center">
                        <DearCrushMedia
                          src={dc.introImage}
                          fallbackSrc={DEAR_CRUSH_ASSETS.happyPanda}
                          alt={dc.clientName || slugOrId}
                          emojiClassName="text-2xl leading-none select-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-gray-500 pt-2 border-t border-gray-100">
                      {dc.createdAt && (
                        <div className="flex items-center gap-1.5">
                          <Calendar size={13} />
                          <span>{new Date(dc.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        </div>
                      )}
                      {dc.clientPhone && (
                        <div className="flex items-center gap-1.5 text-gray-600">
                          <Phone size={13} />
                          <span>{dc.clientPhone}</span>
                        </div>
                      )}
                      {dc.priceNote && (
                        <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                          <CreditCard size={13} />
                          <span>{dc.priceNote}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between bg-gray-50 rounded-xl p-2 text-xs border border-gray-200">
                      <span className="font-mono text-gray-600 truncate mr-2 select-all">{publicUrl}</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(publicUrl);
                          setCopiedId(copyKey);
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="text-gray-500 hover:text-gray-900 p-1 shrink-0"
                        title="Copy Link"
                      >
                        {copiedId === copyKey ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                    <button
                      onClick={() => {
                        setEditingDearCrush(dc);
                        setIsNewDearCrush(false);
                        setIsDearCrushModalOpen(true);
                      }}
                      className="flex-1 py-2 px-3 bg-gray-100 hover:bg-pink-50 hover:text-[#ff1f6d] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Edit3 size={14} />
                      <span>ပြင်ဆင်မည်</span>
                    </button>
                    <a
                      href={`/dearcrush/${slugOrId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors"
                      title="ဝက်ဘ်ဆိုက် ဖွင့်ကြည့်မည်"
                    >
                      <ExternalLink size={15} />
                    </a>
                    <button
                      onClick={() => setDearCrushToDelete(dc)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Ro-Anniversary Demo Card */}
          {!roAnniversarySites.some(ra => ra.id === 'default' || ra.slug === 'default') && (
            <div className="bg-gradient-to-br from-red-50/85 to-rose-50/50 rounded-3xl p-6 border-2 border-dashed border-red-300 flex flex-col justify-between space-y-4 hover:shadow-md transition-all">
              <div>
                <div className="flex items-center justify-between mb-2 gap-2">
                  <span className="text-xs font-bold bg-[#991b1b] text-white px-3 py-1 rounded-full shrink-0">
                    Ro-Anniversary Demo
                  </span>
                  <span className="text-xs text-[#991b1b] font-medium font-mono truncate">{baseHost}/ro-anniversary/default</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900">
                  မူလ စံပြ Ro-Anniversary ဝက်ဘ်ဆိုက်
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Red Satin Foil · Wax Envelope · Gingham Letter + 4 Photos · Song · Keepsake Polaroid
                </p>
              </div>
              <div className="mt-2 flex items-center justify-between bg-white/80 rounded-xl p-2 text-xs border border-red-200">
                <span className="font-mono text-gray-600 truncate mr-2 select-all">
                  {baseOrigin}/ro-anniversary/default
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${baseOrigin}/ro-anniversary/default`);
                    setCopiedId('roanni-default');
                    setTimeout(() => setCopiedId(null), 2000);
                  }}
                  className="text-gray-500 hover:text-gray-900 p-1 shrink-0"
                >
                  {copiedId === 'roanni-default' ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                </button>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => {
                    setEditingRoAnni({ ...JSON.parse(JSON.stringify(DEFAULT_RO_ANNIVERSARY_SITE)), id: 'default', slug: 'default' });
                    setIsNewRoAnni(false);
                    setIsRoAnniModalOpen(true);
                  }}
                  className="flex-1 py-2 px-3 bg-white hover:bg-red-50 text-[#991b1b] border border-red-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Edit3 size={14} /> ပြင်ဆင်မည်
                </button>
                <a
                  href="/ro-anniversary/default"
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 bg-white hover:bg-red-50 text-gray-700 border border-gray-300 rounded-xl transition-colors"
                  title="Demo ဖွင့်ကြည့်မည်"
                >
                  <ExternalLink size={15} />
                </a>
              </div>
            </div>
          )}

          {roAnniversarySites
            .filter((ra) => {
              const q = searchQuery.toLowerCase().trim();
              if (!q) return true;
              return (
                (ra.clientName || '').toLowerCase().includes(q) ||
                (ra.clientPhone || '').includes(q) ||
                (ra.slug || '').toLowerCase().includes(q)
              );
            })
            .map((ra) => {
              const slugOrId = ra.slug || ra.id;
              const publicUrl = `${baseOrigin}/ro-anniversary/${slugOrId}`;
              const copyKey = `roanni-${slugOrId}`;
              return (
                <div
                  key={ra.id}
                  className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="min-w-0">
                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-[#991b1b] transition-colors leading-snug truncate">
                          {ra.clientName || slugOrId}
                        </h3>
                        <span className="inline-block text-xs font-mono font-medium text-[#991b1b] bg-red-50 px-2.5 py-0.5 rounded-full mt-1 max-w-full truncate">
                          {baseHost}/ro-anniversary/{slugOrId}
                        </span>
                      </div>
                      <div className="w-11 h-11 rounded-2xl border border-red-100 overflow-hidden bg-red-50/60 shrink-0">
                        <RoPhoto
                          src={ra.finalPhoto || ra.collagePhoto1}
                          fallbackSrc={RO_ANNIVERSARY_ASSETS.finalPhoto}
                          alt={ra.clientName || slugOrId}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-gray-500 pt-2 border-t border-gray-100">
                      {ra.createdAt && (
                        <div className="flex items-center gap-1.5">
                          <Calendar size={13} />
                          <span>{new Date(ra.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        </div>
                      )}
                      {ra.clientPhone && (
                        <div className="flex items-center gap-1.5 text-gray-600">
                          <Phone size={13} />
                          <span>{ra.clientPhone}</span>
                        </div>
                      )}
                      {ra.priceNote && (
                        <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                          <CreditCard size={13} />
                          <span>{ra.priceNote}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between bg-gray-50 rounded-xl p-2 text-xs border border-gray-200">
                      <span className="font-mono text-gray-600 truncate mr-2 select-all">{publicUrl}</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(publicUrl);
                          setCopiedId(copyKey);
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="text-gray-500 hover:text-gray-900 p-1 shrink-0"
                        title="Copy Link"
                      >
                        {copiedId === copyKey ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                    <button
                      onClick={() => {
                        setEditingRoAnni(ra);
                        setIsNewRoAnni(false);
                        setIsRoAnniModalOpen(true);
                      }}
                      className="flex-1 py-2 px-3 bg-gray-100 hover:bg-red-50 hover:text-[#991b1b] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Edit3 size={14} />
                      <span>ပြင်ဆင်မည်</span>
                    </button>
                    <a
                      href={`/ro-anniversary/${slugOrId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors"
                      title="ဝက်ဘ်ဆိုက် ဖွင့်ကြည့်မည်"
                    >
                      <ExternalLink size={15} />
                    </a>
                    <button
                      onClick={() => setRoAnniToDelete(ra)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Default Demo Card if not already in sites */}
          {!sites.some(s => s.id === 'demo' || s.id === 'default') && (
            <div className="bg-gradient-to-br from-rose-50/50 to-pink-50/30 rounded-3xl p-6 border-2 border-dashed border-rose-300 flex flex-col justify-between space-y-4 hover:shadow-md transition-all">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold bg-[#881337] text-white px-3 py-1 rounded-full">
                    Demo Site
                  </span>
                  <span className="text-xs text-rose-700 font-medium font-mono">{baseHost}/demo</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900">
                  မူလ စံပြ Demo ဝက်ဘ်ဆိုက်
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Kko & Bby (3 နှစ်နဲ့ ၆ လပြည့် စုံတွဲ ဝက်ဘ်ဆိုက်)
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-rose-200/60 text-xs text-gray-600">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-rose-800">Public Link:</span>
                  <span className="font-mono text-gray-600 truncate">{baseOrigin}/demo</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => {
                    setEditingSite({ ...defaultSiteData, id: 'demo', slug: 'demo' });
                    setIsNewProject(false);
                    setIsModalOpen(true);
                  }}
                  className="flex-1 py-2 px-3 bg-white hover:bg-rose-50 text-[#881337] border border-rose-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Edit3 size={14} /> ပြင်ဆင်မည်
                </button>
                <a
                  href="/demo"
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => {
                    const win = window.open('/demo', '_blank');
                    if (!win) {
                      window.location.href = '/demo';
                    }
                    e.preventDefault();
                  }}
                  className="p-2 bg-white hover:bg-rose-50 text-gray-700 border border-gray-300 rounded-xl transition-colors"
                  title="အစမ်းကြည့်ရှုမည်"
                >
                  <ExternalLink size={15} />
                </a>
              </div>
            </div>
          )}

          {filteredSites.map(site => {
            const slugOrId = site.slug || site.id;
            const clientName = site.clientName || `${site.home?.boyName || ''} & ${site.home?.girlName || ''}` || site.id;
            const publicUrl = `${baseOrigin}/${slugOrId}`;
            const localPreviewUrl = `/${slugOrId}`;
            const isCopied = copiedId === slugOrId;

            return (
              <div 
                key={site.id} 
                className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 group-hover:text-[#881337] transition-colors leading-snug">
                        {clientName}
                      </h3>
                      <span className="inline-block text-xs font-mono font-medium text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full mt-1">
                        {baseHost}/{slugOrId}
                      </span>
                    </div>

                    {/* Boy and Girl Avatars */}
                    <div className="flex -space-x-2 flex-shrink-0">
                      <div className="w-9 h-9 rounded-full border-2 border-white overflow-hidden bg-pink-100 shadow-sm">
                        <MediaAvatar 
                          src={site.home?.boyPhotoUrl || '/kko.jpg'} 
                          fallbackSrc="/kko.jpg"
                          alt="Boy" 
                          className="w-full h-full object-cover" 
                        />
                      </div>
                      <div className="w-9 h-9 rounded-full border-2 border-white overflow-hidden bg-purple-100 shadow-sm">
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
                  <div className="space-y-1.5 text-xs text-gray-500 pt-2 border-t border-gray-100">
                    {site.createdAt && (
                      <div className="flex items-center gap-1.5 text-gray-500">
                        <Calendar size={13} />
                        <span>{new Date(site.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      </div>
                    )}
                    {site.customerPhone && (
                      <div className="flex items-center gap-1.5 text-gray-600">
                        <Phone size={13} />
                        <span>{site.customerPhone}</span>
                      </div>
                    )}
                    {site.paymentNote && (
                      <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                        <CreditCard size={13} />
                        <span>{site.paymentNote}</span>
                      </div>
                    )}
                  </div>

                  {/* Public link input box */}
                  <div className="mt-3 flex items-center justify-between bg-gray-50 rounded-xl p-2 text-xs border border-gray-200">
                    <span className="font-mono text-gray-600 truncate mr-2 select-all">
                      {publicUrl}
                    </span>
                    <button
                      onClick={() => handleCopyLink(slugOrId)}
                      className="text-gray-500 hover:text-gray-900 p-1 flex-shrink-0"
                      title="Copy Link"
                    >
                      {isCopied ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                  <button
                    onClick={() => handleOpenEdit(site)}
                    className="flex-1 py-2 px-3 bg-gray-100 hover:bg-rose-50 hover:text-[#881337] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Edit3 size={14} />
                    <span>ပြင်ဆင်မည်</span>
                  </button>

                  <a
                    href={localPreviewUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => {
                      const win = window.open(localPreviewUrl, '_blank');
                      if (!win) {
                        window.location.href = localPreviewUrl;
                      }
                      e.preventDefault();
                    }}
                    className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors"
                    title="ဝက်ဘ်ဆိုက် ဖွင့်ကြည့်မည်"
                  >
                    <ExternalLink size={15} />
                  </a>

                  <button
                    onClick={() => setSiteToDelete(site)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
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
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900">Dear Crush ပရောဂျက် ဖျက်ရန် သေချာပါသလား?</h3>
            <p className="text-sm text-gray-600">
              <span className="font-semibold text-rose-800">
                "{dearCrushToDelete.clientName || dearCrushToDelete.id}"
              </span> ကို ဖျက်လိုက်ပါက ပြန်လည်ရယူနိုင်မည် မဟုတ်ပါ။
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDearCrushToDelete(null)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
              >
                မဖျက်တော့ပါ
              </button>
              <button
                onClick={handleDeleteDearCrushConfirm}
                disabled={isDeleting}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors"
              >
                {isDeleting ? 'ဖျက်နေသည်...' : 'ဖျက်မည်'}
              </button>
            </div>
          </div>
        </div>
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
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900">Romantic ပရောဂျက် ဖျက်ရန် သေချာပါသလား?</h3>
            <p className="text-sm text-gray-600">
              <span className="font-semibold text-rose-800">
                "{romanticToDelete.clientName || romanticToDelete.id}"
              </span> ကို ဖျက်လိုက်ပါက ပြန်လည်ရယူနိုင်မည် မဟုတ်ပါ။
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setRomanticToDelete(null)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
              >
                မဖျက်တော့ပါ
              </button>
              <button
                onClick={handleDeleteRomanticConfirm}
                disabled={isDeleting}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors"
              >
                {isDeleting ? 'ဖျက်နေသည်...' : 'ဖျက်မည်'}
              </button>
            </div>
          </div>
        </div>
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
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900">Kyuu ပရောဂျက် ဖျက်ရန် သေချာပါသလား?</h3>
            <p className="text-sm text-gray-600">
              <span className="font-semibold text-rose-800">
                "{kyuuToDelete.clientName || kyuuToDelete.id}"
              </span> ကို ဖျက်လိုက်ပါက ပြန်လည်ရယူနိုင်မည် မဟုတ်ပါ။
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setKyuuToDelete(null)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
              >
                မဖျက်တော့ပါ
              </button>
              <button
                onClick={handleDeleteKyuuConfirm}
                disabled={isDeleting}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors"
              >
                {isDeleting ? 'ဖျက်နေသည်...' : 'ဖျက်မည်'}
              </button>
            </div>
          </div>
        </div>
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
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900">ပရောဂျက် ဖျက်ရန် သေချာပါသလား?</h3>
            <p className="text-sm text-gray-600">
              <span className="font-semibold text-rose-800">
                "{siteToDelete.clientName || siteToDelete.id}"
              </span> ကို ဖျက်လိုက်ပါက ပြန်လည်ရယူနိုင်မည် မဟုတ်ပါ။
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setSiteToDelete(null)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
              >
                မဖျက်တော့ပါ
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors"
              >
                {isDeleting ? 'ဖျက်နေသည်...' : 'ဖျက်မည်'}
              </button>
            </div>
          </div>
        </div>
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
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900">Ro-Anniversary ပရောဂျက် ဖျက်ရန် သေချာပါသလား?</h3>
            <p className="text-sm text-gray-600">
              <span className="font-semibold text-[#991b1b]">
                "{roAnniToDelete.clientName || roAnniToDelete.id}"
              </span> ကို ဖျက်လိုက်ပါက ပြန်လည်ရယူနိုင်မည် မဟုတ်ပါ။
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setRoAnniToDelete(null)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
              >
                မဖျက်တော့ပါ
              </button>
              <button
                onClick={handleDeleteRoAnniConfirm}
                disabled={isDeleting}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors"
              >
                {isDeleting ? 'ဖျက်နေသည်...' : 'ဖျက်မည်'}
              </button>
            </div>
          </div>
        </div>
      )}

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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-[#881337] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFBFB] text-gray-800 font-sans pb-12">
      {/* Top Navigation Bar matching screenshot */}
      <nav className="bg-white border-b border-gray-200/80 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#881337] to-pink-500 text-white flex items-center justify-center shadow-sm">
              <Heart size={18} fill="currentColor" />
            </div>
            <div>
              <span className="font-bold text-lg text-gray-900 tracking-tight">
                Tutuchit CMS
              </span>
              <span className="ml-2 text-[10px] uppercase font-bold tracking-wider bg-rose-100 text-[#881337] px-2 py-0.5 rounded-full">
                ADMIN
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs sm:text-sm text-gray-600">
            <span className="hidden sm:inline text-gray-500 font-medium">
              {userEmail}
            </span>
            <div className="h-4 w-px bg-gray-200 hidden sm:block" />
            <button 
              onClick={() => auth.signOut()} 
              className="flex items-center gap-1.5 text-rose-700 hover:text-rose-900 font-semibold transition-colors"
            >
              <LogOut size={15} />
              <span>ထွက်မည်</span>
            </button>
          </div>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<SiteList />} />
        <Route path="/edit/:id" element={<CmsEditSite />} />
      </Routes>
    </div>
  );
}
