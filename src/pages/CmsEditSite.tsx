import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { SiteData, defaultSiteData } from '../contexts/SiteContext';
import { CmsSiteModal } from '../components/CmsSiteModal';

export default function CmsEditSite() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<SiteData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!id) return;
      try {
        const snap = await getDoc(doc(db, 'sites', id));
        if (snap.exists()) {
          setData({ ...defaultSiteData, id: snap.id, ...snap.data() } as SiteData);
        } else if (id === 'demo') {
          setData(defaultSiteData);
        } else {
          setData({ ...defaultSiteData, id, slug: id });
        }
      } catch (err) {
        console.error('Error loading site data:', err);
        setData({ ...defaultSiteData, id, slug: id });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const handleSave = async (savedData: SiteData) => {
    if (!id) return;
    const saveId = savedData.id || id;
    await setDoc(doc(db, 'sites', saveId), savedData);
    navigate('/cms');
  };

  if (loading) {
    return (
      <div className="cms-root min-h-[100dvh] bg-slate-50 flex flex-col items-center justify-center p-8 text-center text-slate-500 font-['Plus_Jakarta_Sans','Noto_Sans_Myanmar',sans-serif]">
        <div className="w-8 h-8 border-2 border-slate-200 border-t-rose-600 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm font-medium text-slate-600">အချက်အလက်များ ရယူနေပါသည်...</p>
      </div>
    );
  }

  return (
    <div className="cms-root">
      <CmsSiteModal
        isOpen={true}
        initialData={data}
        isNew={false}
        onClose={() => navigate('/cms')}
        onSave={handleSave}
      />
    </div>
  );
}
