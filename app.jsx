import React, { useState, useEffect, memo, useRef } from 'react';
import { 
  Play, 
  Settings, 
  Plus, 
  Trash2, 
  Layout, 
  Image as ImageIcon, 
  Type, 
  Clock, 
  ChevronLeft,
  ChevronRight,
  Monitor,
  X,
  Upload,
  ChevronDown,
  Globe,
  Link as LinkIcon,
  Type as TypeIcon
} from 'lucide-react';

// Komponen Jam (Memoized) - Desain Tanpa Border
const DigitalClock = memo(() => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-black/40 backdrop-blur-xl p-4 rounded-2xl text-right pointer-events-none">
      <div className="text-white text-4xl font-black tracking-tighter tabular-nums">
        {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </div>
      <div className="text-white/40 text-[10px] font-bold uppercase tracking-[0.2em] mt-1">
        {time.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
      </div>
    </div>
  );
});

// Komponen Marquee (Memoized) - Borderless
const ScrollingMarquee = memo(({ text, themeColor }) => {
  return (
    <div className="h-20 bg-black/80 backdrop-blur-md flex items-center overflow-hidden w-full relative">
      <div 
        className="h-full px-10 flex items-center text-white font-black text-lg italic whitespace-nowrap z-20 shadow-[10px_0_30px_rgba(0,0,0,0.5)]" 
        style={{ backgroundColor: themeColor }}
      >
        INFO
      </div>
      <div className="flex-grow overflow-hidden relative h-full flex items-center">
        <div className="marquee-container">
          <span className="marquee-text text-white text-2xl font-bold whitespace-nowrap px-10 tracking-tight">
            {text}
          </span>
          <span className="marquee-text text-white text-2xl font-bold whitespace-nowrap px-10 tracking-tight">
            {text}
          </span>
        </div>
      </div>
    </div>
  );
});

const App = () => {
  const fileInputRef = useRef(null);
  const dropdownRef = useRef(null);
  
  const [slides, setSlides] = useState([
    { id: 1, type: 'image', content: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1200', duration: 5000, title: 'Selamat Datang' },
    { id: 2, type: 'text', content: 'Sesi briefing pagi akan dimulai pada pukul 09:00 WIB di Ruang Rapat Utama.', duration: 7000, title: 'Pengumuman' },
    { id: 3, type: 'image', content: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=1200', duration: 5000, title: 'Kesehatan & Keselamatan' }
  ]);

  const [settings, setSettings] = useState({
    marqueeText: 'Selamat Datang di Layanan Digital Signage Kami - Tetap Jaga Protokol Kesehatan dan Kebersihan Lingkungan.',
    themeColor: '#2563eb',
    showClock: true,
    fontSize: '52px',
    fontWeight: '800'
  });

  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (slides.length > 0 && isPreviewMode) {
      const currentSlide = slides[currentSlideIndex];
      const timer = setTimeout(() => {
        setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
      }, currentSlide?.duration || 5000);
      return () => clearTimeout(timer);
    }
  }, [currentSlideIndex, slides.length, isPreviewMode]);

  const addSlide = (type, content = null) => {
    const newSlide = {
      id: Date.now(),
      type,
      content: content || (type === 'image' ? 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800' : 'Tulis pesan Anda di sini...'),
      duration: 5000,
      title: content && content.startsWith('data:') ? 'Lokal' : (type === 'text' ? 'Teks Baru' : 'Gambar Baru')
    };
    setSlides([...slides, newSlide]);
    setCurrentSlideIndex(slides.length);
    setIsDropdownOpen(false);
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => addSlide('image', e.target.result);
      reader.readAsDataURL(file);
    }
    event.target.value = null;
  };

  const updateSlide = (id, field, value) => {
    setSlides(slides.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const removeSlide = (id) => {
    const newSlides = slides.filter(s => s.id !== id);
    setSlides(newSlides);
    if (currentSlideIndex >= newSlides.length) setCurrentSlideIndex(0);
  };

  const DisplayScreen = ({ isKiosk = false }) => {
    const activeSlide = slides[currentSlideIndex];

    if (!activeSlide) return <div className="h-full w-full bg-black flex items-center justify-center text-white/20 font-black">NO SIGNAL</div>;

    return (
      <div className="relative h-full w-full overflow-hidden bg-black flex flex-col select-none font-sans">
        {/* Header Overlay - Borderless */}
        <div className="absolute top-0 left-0 right-0 z-30 p-8 flex justify-between items-start pointer-events-none">
          <div className="bg-black/30 backdrop-blur-xl p-5 rounded-2xl">
            <h1 className="text-white text-3xl font-black uppercase tracking-tighter italic">
              {activeSlide.title}
            </h1>
          </div>
          {settings.showClock && <DigitalClock />}
        </div>

        <div className="flex-grow flex items-center justify-center relative z-10 overflow-hidden">
          {activeSlide.type === 'image' ? (
            <img 
              key={`slide-${activeSlide.id}`} 
              src={activeSlide.content} 
              className="w-full h-full object-cover animate-fade-in" 
              alt="Content"
            />
          ) : (
            <div key={`slide-${activeSlide.id}`} className="w-full h-full flex items-center justify-center bg-gradient-to-b from-gray-900 to-black p-20 animate-fade-in text-center">
              <p className="text-white tracking-tight leading-tight drop-shadow-2xl" style={{ fontSize: settings.fontSize, fontWeight: settings.fontWeight }}>
                {activeSlide.content}
              </p>
            </div>
          )}
        </div>

        <ScrollingMarquee text={settings.marqueeText} themeColor={settings.themeColor} />

        {isKiosk && (
           <button 
            onClick={() => setIsPreviewMode(false)}
            className="absolute bottom-24 right-8 bg-white/10 hover:bg-white/20 p-3 rounded-full text-white backdrop-blur-xl transition-all group z-50 border border-white/5"
           >
             <X size={24} className="group-hover:scale-110 transition-transform" />
           </button>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9] font-sans text-slate-800">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap');
        * { font-family: 'Inter', sans-serif; }
        .marquee-container { display: flex; width: max-content; animation: marquee-scroll 40s linear infinite; will-change: transform; }
        @keyframes marquee-scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @keyframes fade-in { from { opacity: 0; transform: scale(1.05); } to { opacity: 1; transform: scale(1); } }
        .animate-fade-in { animation: fade-in 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .select-none { user-select: none; }
      `}</style>

      {isPreviewMode ? (
        <div className="fixed inset-0 z-[100] bg-black">
          <DisplayScreen isKiosk={true} />
        </div>
      ) : (
        <div className="flex h-screen overflow-hidden">
          {/* Sidebar - Borderless Cards */}
          <div className="w-[380px] bg-white border-r border-slate-200 flex flex-col h-full z-10">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Monitor className="text-blue-600" size={20} />
                <h1 className="font-black text-lg tracking-tight uppercase">Signage Labschool</h1>
              </div>
              <button 
                onClick={() => setIsPreviewMode(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl transition-all flex items-center gap-2 text-xs font-black shadow-lg shadow-blue-200 active:scale-95"
              >
                <Play size={14} fill="currentColor" /> LIVE
              </button>
            </div>

            <div className="flex-grow overflow-y-auto p-5 space-y-8">
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />

              {/* SECTION 1: GLOBAL */}
              <section className="space-y-4">
                <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-2">
                  <Settings size={12} /> Pengaturan Global
                </h2>
                <div className="bg-slate-50 p-4 rounded-2xl space-y-4">
                  <div className="flex items-center gap-3">
                    <input type="color" value={settings.themeColor} onChange={(e) => setSettings({...settings, themeColor: e.target.value})} className="w-10 h-10 rounded-full cursor-pointer border-4 border-white shadow-sm" />
                    <div className="flex-grow">
                        <label className="block text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Ukuran Font Teks</label>
                        <input type="range" min="20" max="100" value={parseInt(settings.fontSize)} onChange={(e) => setSettings({...settings, fontSize: `${e.target.value}px`})} className="w-full accent-blue-600" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Running Text</label>
                    <textarea value={settings.marqueeText} onChange={(e) => setSettings({...settings, marqueeText: e.target.value})} className="w-full p-3 text-xs bg-white border-0 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none h-16 resize-none shadow-sm" />
                  </div>
                </div>
              </section>

              {/* SECTION 2: SLIDES - BORDERLESS CARDS */}
              <section className="space-y-4">
                <div className="flex justify-between items-center px-2">
                  <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Layout size={12} /> Daftar Slide
                  </h2>
                  <div className="relative" ref={dropdownRef}>
                    <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="flex items-center gap-1 bg-slate-100 text-slate-600 px-3 py-1.5 rounded-xl text-[10px] font-black hover:bg-slate-200 transition-colors uppercase tracking-wider">
                      Tambah <ChevronDown size={12} />
                    </button>
                    {isDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-2xl z-50 py-2 animate-fade-in origin-top-right ring-1 ring-black/5">
                        <button onClick={() => fileInputRef.current.click()} className="w-full px-4 py-2 text-left text-[11px] font-bold hover:bg-blue-50 flex items-center gap-3 text-slate-700">
                          <Upload size={14} className="text-emerald-500" /> <span>Unggah Lokal</span>
                        </button>
                        <button onClick={() => addSlide('image')} className="w-full px-4 py-2 text-left text-[11px] font-bold hover:bg-blue-50 flex items-center gap-3 text-slate-700">
                          <Globe size={14} className="text-blue-500" /> <span>URL Gambar</span>
                        </button>
                        <button onClick={() => addSlide('text')} className="w-full px-4 py-2 text-left text-[11px] font-bold hover:bg-blue-50 flex items-center gap-3 text-slate-700">
                          <TypeIcon size={14} className="text-purple-500" /> <span>Pesan Teks</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  {slides.map((slide, index) => {
                    const isActive = currentSlideIndex === index;
                    return (
                      <div key={slide.id} className={`rounded-2xl transition-all duration-300 overflow-hidden ${isActive ? 'shadow-xl shadow-blue-100' : 'hover:shadow-md'}`}>
                        {/* Slide Card - No Border */}
                        <div 
                          onClick={() => setCurrentSlideIndex(index)}
                          className={`p-4 cursor-pointer transition-all flex items-center gap-4 ${isActive ? 'bg-blue-600 text-white' : 'bg-white text-slate-600'}`}
                        >
                          <div className={`p-2 rounded-xl ${isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-400'}`}>
                            {slide.type === 'image' ? <ImageIcon size={16} /> : <TypeIcon size={16} />}
                          </div>
                          <div className="flex-grow min-w-0">
                            <p className="font-bold text-[11px] truncate uppercase tracking-tight">{slide.title}</p>
                            <p className={`text-[9px] font-medium opacity-60`}>{slide.duration}ms</p>
                          </div>
                          <ChevronDown size={14} className={`transition-transform duration-300 ${isActive ? 'rotate-180 opacity-100' : 'opacity-20'}`} />
                        </div>

                        {/* Inline Editor - Minimalist No Border */}
                        {isActive && (
                          <div className="bg-slate-50 p-4 space-y-4">
                            <div>
                              <label className="block text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Judul Slide</label>
                              <input type="text" value={slide.title} onChange={(e) => updateSlide(slide.id, 'title', e.target.value)} className="w-full p-2 text-xs bg-white border-0 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none shadow-sm" />
                            </div>
                            
                            {slide.type === 'text' ? (
                              <div>
                                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Konten Pesan</label>
                                <textarea value={slide.content} onChange={(e) => updateSlide(slide.id, 'content', e.target.value)} className="w-full p-2 text-xs bg-white border-0 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-20 resize-none shadow-sm" />
                              </div>
                            ) : !slide.content.startsWith('data:') && (
                              <div>
                                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">URL Media</label>
                                <input type="text" value={slide.content} onChange={(e) => updateSlide(slide.id, 'content', e.target.value)} className="w-full p-2 text-xs bg-white border-0 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none shadow-sm font-mono" />
                              </div>
                            )}

                            <div className="flex items-center gap-3">
                              <div className="flex-grow">
                                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Durasi</label>
                                <input type="number" value={slide.duration} onChange={(e) => updateSlide(slide.id, 'duration', parseInt(e.target.value) || 1000)} className="w-full p-2 text-xs bg-white border-0 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none shadow-sm" />
                              </div>
                              <button onClick={() => removeSlide(slide.id)} className="mt-4 p-2.5 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all" title="Hapus"><Trash2 size={16} /></button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          </div>

          {/* Canvas Preview Area - Frame Hapus */}
          <div className="flex-grow flex flex-col bg-[#f8fafc] overflow-hidden relative">
            <div className="p-5 flex justify-between items-center bg-white/50 backdrop-blur-md z-10">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Workspace Preview</span>
              </div>
              <div className="flex items-center gap-4">
                <button onClick={() => setCurrentSlideIndex(prev => (prev - 1 + slides.length) % slides.length)} className="p-1.5 hover:bg-slate-200 rounded-full transition-colors text-slate-400"><ChevronLeft size={20} /></button>
                <span className="text-[10px] font-black font-mono text-blue-600">SLIDE {slides.length > 0 ? currentSlideIndex + 1 : 0} / {slides.length}</span>
                <button onClick={() => setCurrentSlideIndex(prev => (prev + 1) % slides.length)} className="p-1.5 hover:bg-slate-200 rounded-full transition-colors text-slate-400"><ChevronRight size={20} /></button>
              </div>
            </div>
            
            <div className="flex-grow p-10 flex items-center justify-center overflow-auto">
              {/* Bingkai TV Dihapus - Diganti Bayangan Layar Saja */}
              <div className="w-full max-w-5xl aspect-video bg-black shadow-[0_30px_60px_-15px_rgba(0,0,0,0.4)] overflow-hidden relative rounded-lg scale-[0.98]">
                <DisplayScreen isKiosk={false} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
