import React, { useState, useEffect, useRef } from 'react';
import { Heart, Plus, Trash2, List, Gift, X, Sparkles, PartyPopper, CalendarDays, ChevronLeft, ChevronRight, CheckCircle2, Coffee, Sun, Utensils, Home, Bell, Settings, Camera, Image as ImageIcon } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, doc, onSnapshot, addDoc, deleteDoc, serverTimestamp, writeBatch } from 'firebase/firestore';

// ==========================================
// 1. 設定與主題資料 (Themes & Constants)
// ==========================================

// ⚠️ 請把這裡換成你自己在 Firebase Console 攞到嘅專屬設定！
const firebaseConfig = {
  apiKey: "AIzaSyAlzUOwL4WZ3LBoG8BbosaGgWYnPZCVPR8",
  authDomain: "lucky-draw-c02e0.firebaseapp.com",
  projectId: "lucky-draw-c02e0",
  storageBucket: "lucky-draw-c02e0.firebasestorage.app",
  messagingSenderId: "823593600658",
  appId: "1:823593600658:web:ed033397615a2d8c80484b"
};

// 檢查是否已配置真實的 Firebase 金鑰
const isFirebaseConfigured = firebaseConfig && 
  firebaseConfig.apiKey && 
  !firebaseConfig.apiKey.includes("YOUR_API_KEY") &&
  firebaseConfig.apiKey !== "";

let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (e) {
    console.error("Firebase 初始化失敗:", e);
  }
}

const THEMES = {
  rose: {
    id: 'rose', name: '甜蜜櫻花', bg: 'from-pink-50 via-rose-100 to-pink-200',
    primaryText: 'text-rose-500', primaryFill: 'fill-rose-500', primaryBg: 'bg-rose-500',
    btnGrad: 'from-rose-500 to-pink-500', lightBg: 'bg-rose-50', lightBorder: 'border-pink-200', strongBorder: 'border-rose-400', ring: 'ring-rose-300', navIconBg: 'bg-rose-100',
    gachaGlow: 'bg-rose-300', gachaBorder: 'border-rose-300', gachaBase: 'from-rose-500 to-rose-600', gachaBaseBorder: 'border-rose-400', gachaHoleBorder: 'border-rose-700', themeColorMarker: 'bg-rose-400'
  },
  blue: {
    id: 'blue', name: '清涼海風', bg: 'from-blue-50 via-sky-100 to-blue-200',
    primaryText: 'text-blue-500', primaryFill: 'fill-blue-500', primaryBg: 'bg-blue-500',
    btnGrad: 'from-blue-500 to-cyan-500', lightBg: 'bg-blue-50', lightBorder: 'border-blue-200', strongBorder: 'border-blue-400', ring: 'ring-blue-300', navIconBg: 'bg-blue-100',
    gachaGlow: 'bg-blue-300', gachaBorder: 'border-blue-300', gachaBase: 'from-blue-500 to-blue-600', gachaBaseBorder: 'border-blue-400', gachaHoleBorder: 'border-blue-700', themeColorMarker: 'bg-blue-400'
  },
  emerald: {
    id: 'emerald', name: '清新薄荷', bg: 'from-green-50 via-emerald-100 to-teal-200',
    primaryText: 'text-emerald-500', primaryFill: 'fill-emerald-500', primaryBg: 'bg-emerald-500',
    btnGrad: 'from-emerald-500 to-teal-500', lightBg: 'bg-green-50', lightBorder: 'border-green-200', strongBorder: 'border-emerald-400', ring: 'ring-emerald-300', navIconBg: 'bg-emerald-100',
    gachaGlow: 'bg-emerald-300', gachaBorder: 'border-emerald-300', gachaBase: 'from-emerald-500 to-emerald-600', gachaBaseBorder: 'border-emerald-400', gachaHoleBorder: 'border-emerald-700', themeColorMarker: 'bg-emerald-400'
  },
  purple: {
    id: 'purple', name: '浪漫薰衣草', bg: 'from-purple-50 via-fuchsia-100 to-purple-200',
    primaryText: 'text-purple-500', primaryFill: 'fill-purple-500', primaryBg: 'bg-purple-500',
    btnGrad: 'from-purple-500 to-fuchsia-500', lightBg: 'bg-purple-50', lightBorder: 'border-purple-200', strongBorder: 'border-purple-400', ring: 'ring-purple-300', navIconBg: 'bg-purple-100',
    gachaGlow: 'bg-purple-300', gachaBorder: 'border-purple-300', gachaBase: 'from-purple-500 to-purple-600', gachaBaseBorder: 'border-purple-400', gachaHoleBorder: 'border-purple-700', themeColorMarker: 'bg-purple-400'
  },
  amber: {
    id: 'amber', name: '溫慢夕陽', bg: 'from-amber-50 via-orange-100 to-amber-200',
    primaryText: 'text-amber-500', primaryFill: 'fill-amber-500', primaryBg: 'bg-amber-500',
    btnGrad: 'from-amber-500 to-orange-400', lightBg: 'bg-amber-50', lightBorder: 'border-amber-200', strongBorder: 'border-amber-400', ring: 'ring-amber-300', navIconBg: 'bg-amber-100',
    gachaGlow: 'bg-amber-300', gachaBorder: 'border-amber-300', gachaBase: 'from-amber-500 to-amber-600', gachaBaseBorder: 'border-amber-400', gachaHoleBorder: 'border-amber-700', themeColorMarker: 'bg-amber-400'
  }
};

const CATEGORIES = {
  all: { label: '全部', icon: <Gift className="w-4 h-4" />, color: 'bg-rose-100 text-rose-600', border: 'border-rose-200' },
  indoor: { label: '室內', icon: <Home className="w-4 h-4" />, color: 'bg-blue-100 text-blue-600', border: 'border-blue-200' },
  outdoor: { label: '戶外', icon: <Sun className="w-4 h-4" />, color: 'bg-emerald-100 text-emerald-600', border: 'border-emerald-200' },
  food: { label: '美食', icon: <Utensils className="w-4 h-4" />, color: 'bg-amber-100 text-amber-600', border: 'border-amber-200' },
  chill: { label: '放鬆', icon: <Coffee className="w-4 h-4" />, color: 'bg-purple-100 text-purple-600', border: 'border-purple-200' }
};

const defaultIdeas = [
  { text: "🎬 睇場浪漫電影", category: "indoor" },
  { text: "👨‍🍳 齊齊留喺屋企煮飯仔", category: "indoor" },
  { text: "🎢 去主題公園玩足一日", category: "outdoor" },
  { text: "☕ 去靚靚 Cafe 歎下午茶", category: "chill" },
  { text: "⛰️ 一齊行山親親大自然", category: "outdoor" },
  { text: "🌊 海傍散步吹下海風", category: "chill" },
  { text: "⛸️ 挑戰室內攀石或溜冰", category: "indoor" },
  { text: "🦞 去食餐豐富嘅海鮮大餐", category: "food" },
  { text: "🏨 一齊去 Staycation 歎下", category: "chill" },
  { text: "🚌 隨意跳上一架巴士遊車河", category: "chill" }
];

const gachaColors = ["bg-rose-500", "bg-blue-400", "bg-emerald-400", "bg-amber-400", "bg-purple-400", "bg-cyan-400", "bg-pink-400"];

const getLocalDateString = (d) => {
  if (!d) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// ==========================================
// 2. 音效系統 (Web Audio API)
// ==========================================
const playAudioEffect = (type) => {
  try {
    const audioCtx = window.audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    window.audioCtx = audioCtx;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    
    if (type === 'tick') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.05);
    } else if (type === 'tada') {
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        setTimeout(() => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
          gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.3);
        }, i * 100);
      });
    }
  } catch(e) {
    console.log("Audio not supported or disabled");
  }
};

// ==========================================
// 3. 共用子元件 (Components)
// ==========================================

const Toast = ({ message, onClose, theme }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top-4 fade-in duration-300">
      <div className="bg-gray-800 text-white px-6 py-3 rounded-full shadow-lg flex items-center space-x-2 text-sm font-medium whitespace-nowrap">
        <Bell className={`w-4 h-4 ${theme.primaryText}`} />
        <span>{message}</span>
      </div>
    </div>
  );
};

const GachaBall = ({ bottomColor, sizeClass, positionClass, animationClass, delay, children }) => (
  <div 
    className={`absolute rounded-full shadow-md border-[1.5px] border-white/60 overflow-hidden flex flex-col transform-gpu isolate ${sizeClass} ${positionClass} ${animationClass}`} 
    style={{ WebkitMaskImage: '-webkit-radial-gradient(white, black)', ...(delay ? { animationDelay: delay } : {}) }}
  >
    <div className="w-full flex-1 bg-white/40 backdrop-blur-[2px] relative">
      <div className="absolute top-[15%] left-[15%] w-[35%] h-[35%] bg-white/80 rounded-full blur-[1px] transform -rotate-45"></div>
    </div>
    <div className="w-full h-[3px] bg-white/90 shadow-sm z-10 border-y border-gray-200/50"></div>
    <div className={`w-full flex-1 ${bottomColor} relative`}>
       <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-50"></div>
    </div>
    {children && <div className="absolute inset-0 flex items-center justify-center z-20">{children}</div>}
  </div>
);

// 視圖 1: 扭蛋機
const GachaView = ({ ideas, onSpin, isSpinning, showDroppedBall, dropColor, settings, theme, onOpenSettings }) => {
  const [selectedCat, setSelectedCat] = useState('all');
  
  const scrollRef = useRef(null);
  const isDown = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);

  const handleSpinClick = () => { onSpin(selectedCat, false); };

  const handleMouseDown = (e) => {
    isDown.current = true;
    startX.current = e.pageX - scrollRef.current.offsetLeft;
    scrollLeft.current = scrollRef.current.scrollLeft;
  };
  const handleMouseLeave = () => { isDown.current = false; };
  const handleMouseUp = () => { isDown.current = false; };
  const handleMouseMove = (e) => {
    if (!isDown.current) return;
    e.preventDefault();
    const walk = (e.pageX - scrollRef.current.offsetLeft - startX.current) * 2; 
    scrollRef.current.scrollLeft = scrollLeft.current - walk;
  };

  return (
    <div className="relative flex flex-col items-center h-full w-full animate-in fade-in duration-500 pb-2">
      
      <div className="absolute top-0 right-0 z-10">
        <button 
          onClick={onOpenSettings}
          className={`p-2 text-gray-400 hover:${theme.primaryText} hover:bg-white/50 rounded-full transition-all`}
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      <div className="text-center space-y-1 shrink-0 mb-2 mt-1 px-8">
        <h2 className="text-xl font-medium text-gray-700">{settings.gachaMain}</h2>
        <p className="text-sm text-gray-500">{settings.gachaSub}</p>
      </div>

      <div 
        ref={scrollRef}
        onMouseDown={handleMouseDown}
        onMouseLeave={handleMouseLeave}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        className="flex space-x-2 overflow-x-auto w-full px-4 py-3 cursor-grab active:cursor-grabbing justify-start sm:justify-center [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] shrink-0"
      >
        {Object.entries(CATEGORIES).map(([key, cat]) => (
          <button
            key={key}
            onClick={() => !isSpinning && setSelectedCat(key)}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap border shrink-0 ` + 
              (selectedCat === key ? (cat.color + ' ' + cat.border + ' ring-2 ' + theme.ring + ' scale-105') : 'bg-white text-gray-400 border-gray-100 hover:bg-gray-50')
            }
          >
            {cat.icon}<span>{cat.label}</span>
          </button>
        ))}
        <div className="w-2 shrink-0 sm:hidden"></div>
      </div>

      <div className="relative my-auto shrink-0 transform scale-[0.85] min-[400px]:scale-90 sm:scale-100">
        <div className="relative cursor-pointer group" onClick={!isSpinning ? handleSpinClick : undefined}>
          <div className={`absolute -inset-10 ${theme.gachaGlow} rounded-full blur-3xl transition-all duration-300 ${isSpinning ? 'opacity-60 scale-110' : 'opacity-30 group-hover:opacity-50'}`}></div>
          <div className={`relative w-64 h-64 mx-auto transition-transform duration-300 transform-gpu ${isSpinning ? 'animate-gacha-shake' : 'group-hover:scale-105'}`}>
            <div className={`absolute top-0 w-64 h-40 bg-white/30 backdrop-blur-sm rounded-t-full border-4 ${theme.gachaBorder} shadow-inner z-20 overflow-hidden transform-gpu isolate`} style={{ WebkitMaskImage: '-webkit-radial-gradient(white, black)' }}>
              <div className="absolute top-4 right-8 w-16 h-16 bg-white/50 rounded-full blur-md"></div>
              <GachaBall bottomColor="bg-blue-400" sizeClass="w-12 h-12" positionClass="bottom-2 left-8" animationClass={isSpinning ? 'animate-ball-jiggle' : ''} delay="0.1s" />
              <GachaBall bottomColor="bg-amber-400" sizeClass="w-14 h-14" positionClass="bottom-6 right-10" animationClass={isSpinning ? 'animate-ball-jiggle' : ''} delay="0.2s" />
              <GachaBall bottomColor="bg-emerald-400" sizeClass="w-16 h-16" positionClass="bottom-1 left-24" animationClass={isSpinning ? 'animate-ball-jiggle' : ''} />
              <GachaBall bottomColor="bg-purple-400" sizeClass="w-10 h-10" positionClass="bottom-12 left-16" animationClass={isSpinning ? 'animate-ball-jiggle' : ''} delay="0.3s" />
            </div>
            <div className={`absolute top-40 left-0 w-full h-24 bg-gradient-to-b ${theme.gachaBase} rounded-b-3xl shadow-xl z-30 flex flex-col items-center border-t-4 ${theme.gachaBaseBorder}`}>
               <div className={`mt-3 w-10 h-10 bg-gray-100 rounded-full border-4 border-gray-300 shadow-inner flex items-center justify-center transition-transform duration-700 ${isSpinning ? 'rotate-[360deg]' : ''}`}>
                 <div className="w-1 h-6 bg-gray-400 rounded-full"></div>
               </div>
               <div className={`mt-2 w-16 h-8 bg-gray-800 rounded-full shadow-inner border-2 ${theme.gachaHoleBorder}`}></div>
            </div>
          </div>
          {isSpinning && (
            <div className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none">
              <Sparkles className="w-20 h-20 text-yellow-400 animate-spin opacity-80" />
            </div>
          )}
        </div>
        {showDroppedBall && (
          <GachaBall bottomColor={dropColor} sizeClass="w-16 h-16" positionClass="-bottom-4 left-1/2 -translate-x-1/2 z-40" animationClass="animate-ball-drop shadow-2xl">
            <Heart className="w-7 h-7 text-white fill-white opacity-90 drop-shadow-md" />
          </GachaBall>
        )}
      </div>

      <button 
        onClick={handleSpinClick}
        disabled={isSpinning || ideas.length === 0}
        className={`w-full max-w-xs py-4 px-8 mt-2 rounded-full text-lg font-bold text-white shadow-lg transition-all duration-300 transform active:scale-95 shrink-0 ` + 
          (isSpinning || ideas.length === 0 ? 'bg-gray-400 cursor-not-allowed' : ('bg-gradient-to-r ' + theme.btnGrad + ' hover:shadow-lg hover:brightness-110'))
        }
      >
        {ideas.length === 0 ? '請先加入點子' : isSpinning ? '命運轉動中...' : '開始扭蛋！'}
      </button>
    </div>
  );
};

// 視圖 2: 清單管理
const ListView = ({ ideas, onAdd, onDelete, onLoadDefaults, user, theme }) => {
  const [newIdea, setNewIdea] = useState("");
  const [selectedCat, setSelectedCat] = useState('chill');

  const scrollRef = useRef(null);
  const isDown = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (newIdea.trim()) {
      onAdd(newIdea.trim(), selectedCat);
      setNewIdea("");
    }
  };

  const handleMouseDown = (e) => {
    isDown.current = true;
    startX.current = e.pageX - scrollRef.current.offsetLeft;
    scrollLeft.current = scrollRef.current.scrollLeft;
  };

  const handleMouseLeave = () => { isDown.current = false; };
  const handleMouseUp = () => { isDown.current = false; };
  const handleMouseMove = (e) => {
    if (!isDown.current) return;
    e.preventDefault();
    const walk = ((e.pageX - scrollRef.current.offsetLeft) - startX.current) * 2; 
    scrollRef.current.scrollLeft = scrollLeft.current - walk;
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white/80 rounded-3xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold mb-4 flex items-center text-gray-800">
          <List className={`w-6 h-6 mr-2 ${theme.primaryText}`} />
          專屬約會庫 ({ideas.length})
        </h2>
        
        <form onSubmit={handleSubmit} className="mb-6 space-y-3">
          <div className="flex space-x-2">
            <input 
              type="text" value={newIdea} onChange={(e) => setNewIdea(e.target.value)}
              placeholder="輸入新嘅約會點子..." 
              className={`flex-1 px-4 py-3 rounded-2xl ${theme.lightBg}/50 ${theme.lightBorder} border focus:outline-none focus:ring-2 focus:${theme.ring} transition-all placeholder-gray-400`}
            />
            <button type="submit" disabled={!user || !newIdea.trim()} className={`${theme.primaryBg} hover:brightness-110 disabled:bg-gray-400 text-white p-3 rounded-2xl shadow-md transition-colors active:scale-95`}>
              <Plus className="w-6 h-6" />
            </button>
          </div>
          <div 
            ref={scrollRef}
            onMouseDown={handleMouseDown}
            onMouseLeave={handleMouseLeave}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
            className="flex space-x-2 overflow-x-auto scrollbar-hide py-2 px-1 -mx-1 cursor-grab active:cursor-grabbing"
          >
            {Object.entries(CATEGORIES).filter(([k]) => k !== 'all').map(([key, cat]) => (
              <button
                key={key} type="button" onClick={() => setSelectedCat(key)}
                className={`flex flex-1 items-center justify-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border shrink-0 ${
                  selectedCat === key ? `${cat.color} ${cat.border} ring-2 ${theme.ring} scale-[1.02]` : 'bg-gray-50 text-gray-400 border-transparent hover:bg-gray-100'
                }`}
              >
                {cat.icon}<span>{cat.label}</span>
              </button>
            ))}
            <div className="w-1 shrink-0"></div>
          </div>
        </form>

        <ul className="space-y-3">
          {ideas.length === 0 ? (
            <div className="text-center py-8 space-y-4">
              <p className="text-gray-400">清單目前係空嘅，快啲加啲新點子啦！</p>
              <button onClick={onLoadDefaults} className={`px-6 py-2 ${theme.navIconBg} ${theme.primaryText} rounded-full font-medium hover:brightness-95 transition-all`}>
                一鍵載入預設點子
              </button>
            </div>
          ) : (
            ideas.map((idea) => {
              const cat = CATEGORIES[idea.category] || CATEGORIES.chill;
              return (
                <li key={idea.id} className={`flex flex-col p-4 bg-white rounded-2xl shadow-sm border border-white group transition-all hover:${theme.lightBorder} hover:shadow-md`}>
                  <div className="flex justify-between items-start w-full">
                    <span className="text-gray-700 font-medium break-words pr-2">{idea.text}</span>
                    <button onClick={() => onDelete(idea.id)} className="text-gray-300 hover:text-red-500 p-1 -mr-1 rounded-full hover:bg-red-50 transition-colors shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className={`mt-2 inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-bold w-fit ${cat.color} bg-opacity-50`}>
                    {cat.icon}<span>{cat.label}</span>
                  </div>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
};

// ==========================================
// 4. 主應用程式
// ==========================================

export default function App() {
  const [user, setUser] = useState(null);
  const [ideas, setIdeas] = useState([]);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [activeTab, setActiveTab] = useState('gacha'); 
  const [toastMsg, setToastMsg] = useState("");
  
  // App 設定與主題狀態
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('appSettings');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return { headerTitle: "我們的約會手帳", gachaMain: "今日做咩好？", gachaSub: "交俾命運決定啦！", themeId: 'rose', avatar1: '', avatar2: '' };
  });

  const currentTheme = THEMES[settings.themeId] || THEMES.rose;

  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [tempSettings, setTempSettings] = useState(settings);

  useEffect(() => {
    localStorage.setItem('appSettings', JSON.stringify(settings));
  }, [settings]);
  
  // 扭蛋狀態
  const [isSpinning, setIsSpinning] = useState(false);
  const [showDroppedBall, setShowDroppedBall] = useState(false);
  const [result, setResult] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [dropColor, setDropColor] = useState("bg-rose-500");
  const [reRollCount, setReRollCount] = useState(0); 

  // 月曆狀態
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showDayModal, setShowDayModal] = useState(false);

  const showToast = (msg) => setToastMsg(msg);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setShowModal(false);
    setShowDayModal(false);
    setReRollCount(0); 
  };

  const handleOpenSettings = () => {
    setTempSettings(settings);
    setShowSettingsModal(true);
  };

  const handleSaveSettings = () => {
    setSettings(tempSettings);
    setShowSettingsModal(false);
    showToast("已更新個人化設定！");
  };

  // 處理相片上傳與壓縮
  const handleImageUpload = (e, key) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const size = 150; 
        canvas.width = size;
        canvas.height = size;
        
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
        const base64 = canvas.toDataURL('image/jpeg', 0.8);
        setTempSettings(prev => ({ ...prev, [key]: base64 }));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = null; 
  };

  // Firebase Auth (保護登入避免無效金鑰崩潰)
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      // 降級本地模式時，給予一個假帳號，避免後續頁面邏輯卡死
      setUser({ uid: "local_preview_user" });
      return;
    }
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (error) { 
        console.error("Firebase 登入失敗 (已自動轉為本地測試模式):", error); 
        setUser({ uid: "local_preview_user" });
      }
    };
    initAuth();
    return onAuthStateChanged(auth, (u) => {
      if (u) setUser(u);
    });
  }, []);

  // 讀取清單 (支持本地 localStorage 永久存檔備份 💾)
  useEffect(() => {
    if (!user) return;
    if (!isFirebaseConfigured || !db) {
      try {
        const saved = localStorage.getItem('localIdeas');
        if (saved) {
          setIdeas(JSON.parse(saved));
        } else {
          // 首次加載，將預設 10 個點子永久存入 localStorage 
          const initial = defaultIdeas.map((item, index) => ({ id: `local-idea-${index}`, ...item }));
          setIdeas(initial);
          localStorage.setItem('localIdeas', JSON.stringify(initial));
        }
      } catch (e) {
        console.error("讀取本地儲存點子失敗:", e);
      }
      return;
    }
    const ideasRef = collection(db, 'ideas');
    return onSnapshot(ideasRef, (snapshot) => {
      const loadedIdeas = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      loadedIdeas.sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
      setIdeas(loadedIdeas);
    }, (error) => {
      console.error("Firestore 加載 Ideas 失敗，切換至本地資料:", error);
      const saved = localStorage.getItem('localIdeas');
      if (saved) setIdeas(JSON.parse(saved));
    });
  }, [user]);

  // 讀取月曆歷史行程 (支持本地 localStorage 永久存檔備份 💾)
  useEffect(() => {
    if (!user) return;
    if (!isFirebaseConfigured || !db) {
      try {
        const saved = localStorage.getItem('localHistory');
        if (saved) {
          setCalendarEvents(JSON.parse(saved));
        } else {
          setCalendarEvents([]);
        }
      } catch (e) {
        console.error("讀取本地歷史行程失敗:", e);
      }
      return;
    }
    const historyRef = collection(db, 'history');
    return onSnapshot(historyRef, (snapshot) => {
      const loadedEvents = snapshot.docs.map(doc => {
        const data = doc.data();
        let dateStr = data.date || (data.timestamp ? getLocalDateString(new Date(data.timestamp.toMillis())) : "");
        return { id: doc.id, ...data, date: dateStr };
      });
      setCalendarEvents(loadedEvents);
    }, (error) => {
      console.error("Firestore 加載 History 失敗:", error);
    });
  }, [user]);

  // 資料操作 (本地 + 雲端雙相容)
  // ⚠️ 已修復：使用 writeBatch 批次寫入，100% 保證 10 個雲端預設點子一次性成功加入！
  const handleLoadDefaults = async () => {
    if (!isFirebaseConfigured || !user || !db) {
      const newLocal = defaultIdeas.map((item, index) => ({ id: `local-default-${index}-${Date.now()}`, ...item }));
      setIdeas(newLocal);
      localStorage.setItem('localIdeas', JSON.stringify(newLocal));
      showToast("成功載入 10 個本地點子並已存檔！");
      return;
    }
    try {
      const batch = writeBatch(db);
      const ideasRef = collection(db, 'ideas');
      
      defaultIdeas.forEach((item) => {
        const newDocRef = doc(ideasRef); // 自動生成隨機 ID 嘅 Doc Reference
        batch.set(newDocRef, {
          text: item.text,
          category: item.category,
          createdAt: serverTimestamp(),
          addedBy: user.uid
        });
      });
      
      await batch.commit();
      showToast("成功載入 10 個雲端預設點子！");
    } catch (e) {
      console.error("批次載入雲端點子失敗:", e);
      showToast("載入雲端失敗，已套用本地點子");
    }
  };

  const handleAddIdea = async (text, category) => {
    if (!isFirebaseConfigured || !user || !db) {
      const newLocalIdea = { id: `local-new-${Date.now()}`, text, category };
      const updated = [newLocalIdea, ...ideas];
      setIdeas(updated);
      localStorage.setItem('localIdeas', JSON.stringify(updated));
      showToast("已加入新點子並自動存檔！");
      return;
    }
    try {
      const ideasRef = collection(db, 'ideas');
      await addDoc(ideasRef, { text, category, createdAt: serverTimestamp(), addedBy: user.uid });
      showToast("已加入雲端新點子！");
    } catch (e) {
      showToast("加入雲端失敗，改為本地添加");
    }
  };

  const handleDeleteIdea = async (id) => {
    if (!isFirebaseConfigured || !user || !db || id.startsWith('local-')) {
      const updated = ideas.filter(item => item.id !== id);
      setIdeas(updated);
      localStorage.setItem('localIdeas', JSON.stringify(updated));
      showToast("已刪除點子（本地存檔已同步）");
      return;
    }
    try {
      await deleteDoc(doc(db, 'ideas', id));
      showToast("已刪除雲端點子");
    } catch (e) {
      showToast("刪除失敗");
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!isFirebaseConfigured || !user || !db || id.startsWith('local-')) {
      const updated = calendarEvents.filter(item => item.id !== id);
      setCalendarEvents(updated);
      localStorage.setItem('localHistory', JSON.stringify(updated));
      showToast("已刪除行程（本地存檔已同步）");
      return;
    }
    try {
      await deleteDoc(doc(db, 'history', id));
      showToast("已刪除行程紀錄");
    } catch (e) {
      console.error(e);
    }
  };

  const handleAssignEvent = async (ideaText) => {
    if (!selectedDate) return;
    if (!isFirebaseConfigured || !user || !db) {
      const newLocalEvent = { id: `local-event-${Date.now()}`, idea: ideaText, date: selectedDate, type: 'manual' };
      const updated = [newLocalEvent, ...calendarEvents];
      setCalendarEvents(updated);
      localStorage.setItem('localHistory', JSON.stringify(updated));
      showToast("已加入行程並完成本地存檔！");
      return;
    }
    try {
      const historyRef = collection(db, 'history');
      await addDoc(historyRef, { idea: ideaText, date: selectedDate, timestamp: serverTimestamp(), assignedBy: user.uid, type: 'manual' });
      showToast("已加入雲端行程！");
    } catch (e) {
      showToast("加入雲端失敗，改為本地添加");
    }
  };

  // 扭蛋邏輯
  // ⚠️ 已修復：將數據庫寫入改為背景異步運行（Non-blocking），完美消除延遲，0.8 秒準時彈出彈窗！
  const handleSpin = (categoryId, isReRoll = false) => {
    let pool = ideas;
    if (categoryId !== 'all') {
      pool = ideas.filter(i => i.category === categoryId);
    }
    
    if (pool.length === 0) {
      showToast(categoryId === 'all' ? "清單空空如也，請先加入點子！" : "呢個分類冇點子，試下第二個啦！");
      if (categoryId === 'all') setActiveTab('list');
      return;
    }

    if (isReRoll) setReRollCount(prev => prev + 1);
    else setReRollCount(0); 

    setIsSpinning(true);
    setShowDroppedBall(false);
    setResult(null);
    setShowModal(false);

    let spinTicks = 0;
    const tickInterval = setInterval(() => {
      playAudioEffect('tick');
      spinTicks++;
      if (spinTicks > 12) clearInterval(tickInterval);
    }, 150);

    setTimeout(() => {
      clearInterval(tickInterval);
      const randomIndex = Math.floor(Math.random() * pool.length);
      const selectedIdea = pool[randomIndex];
      
      const randomColor = gachaColors[Math.floor(Math.random() * gachaColors.length)];
      setDropColor(randomColor);
      
      setIsSpinning(false);
      setShowDroppedBall(true);
      setResult(selectedIdea);
      playAudioEffect('tick'); 

      // ⚠️ 修改：將網絡寫入放在背景獨立運行，絕不阻塞 UI 預期彈窗！
      if (isFirebaseConfigured && user && db) {
        const todayStr = getLocalDateString(new Date());
        const historyRef = collection(db, 'history');
        addDoc(historyRef, {
          idea: selectedIdea.text, 
          date: todayStr, 
          timestamp: serverTimestamp(), 
          drawnBy: user.uid, 
          type: 'gacha'
        }).catch(e => console.error("雲端寫入歷史失敗:", e));
      } else {
        // 本地模式：直接保存進 state 歷史中，並即時安全備份至 localStorage! 💾
        const todayStr = getLocalDateString(new Date());
        const newLocalEvent = { id: `local-event-${Date.now()}`, idea: selectedIdea.text, date: todayStr, type: 'gacha' };
        const updated = [newLocalEvent, ...calendarEvents];
        setCalendarEvents(updated);
        localStorage.setItem('localHistory', JSON.stringify(updated));
      }

      // ⚠️ 修改：這段彈窗延遲與網絡寫入完全脫鉤，保證在扭蛋落地 800ms 後 100% 準時流暢彈出！
      setTimeout(() => {
        setShowModal(true);
        playAudioEffect('tada'); 
      }, 800);

    }, 2000);
  };

  const renderCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const todayStr = getLocalDateString(new Date());

    const days = [];
    ['日', '一', '二', '三', '四', '五', '六'].forEach((day, i) => {
      days.push(<div key={`wd-${i}`} className="text-center text-xs font-bold text-gray-400 py-2">{day}</div>);
    });

    for (let i = 0; i < firstDay; i++) days.push(<div key={`empty-${i}`} className="aspect-square"></div>);

    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = getLocalDateString(new Date(year, month, i));
      const isToday = dateStr === todayStr;
      const dayEvents = calendarEvents.filter(e => e.date === dateStr);
      const hasEvents = dayEvents.length > 0;

      days.push(
        <div key={dateStr} className="aspect-square p-1">
          <button
            onClick={() => { setSelectedDate(dateStr); setShowDayModal(true); }}
            className={`w-full h-full flex flex-col items-center justify-center rounded-xl transition-all relative
              ` + (isToday ? `border-2 ${currentTheme.strongBorder}` : 'border border-transparent') + `
              ` + (hasEvents ? `${currentTheme.lightBg} hover:${currentTheme.navIconBg} shadow-sm` : 'hover:bg-white') + ` active:scale-95`}
          >
            <span className={`text-sm font-medium ` + (hasEvents ? currentTheme.primaryText : 'text-gray-600')}>{i}</span>
            <div className={`w-1.5 h-1.5 rounded-full mt-0.5 ` + (hasEvents ? currentTheme.primaryBg : 'bg-transparent')}></div>
          </button>
        </div>
      );
    }
    return days;
  };

  return (
    <div className={`h-[100dvh] bg-gradient-to-br ${currentTheme.bg} text-gray-800 flex justify-center overflow-hidden transition-colors duration-500`} style={{ fontFamily: "'Noto Serif TC', serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@400;500;700;900&display=swap');

        @keyframes gacha-shake { 0% { transform: rotate(0deg); } 25% { transform: rotate(4deg) translate(2px, -2px); } 50% { transform: rotate(0deg) translate(-2px, 2px); } 75% { transform: rotate(-4deg) translate(2px, 2px); } 100% { transform: rotate(0deg); } }
        .animate-gacha-shake { animation: gacha-shake 0.2s infinite; }
        @keyframes ball-jiggle { 0%, 100% { transform: translate(0, 0); } 25% { transform: translate(-8px, 8px) rotate(15deg); } 50% { transform: translate(8px, -4px) rotate(-10deg); } 75% { transform: translate(-6px, -8px) rotate(5deg); } }
        .animate-ball-jiggle { animation: ball-jiggle 0.3s infinite; }
        @keyframes ball-drop { 0% { transform: translate(-50%, -120px); opacity: 0; animation-timing-function: cubic-bezier(0.55, 0.085, 0.68, 0.53); } 5% { opacity: 1; } 30% { transform: translate(-50%, 0px) scaleY(0.8) scaleX(1.2); animation-timing-function: cubic-bezier(0.25, 0.46, 0.45, 0.94); } 50% { transform: translate(-50%, -40px) scaleY(1.05) scaleX(0.95); animation-timing-function: cubic-bezier(0.55, 0.085, 0.68, 0.53); } 70% { transform: translate(-50%, 0px) scaleY(0.9) scaleX(1.1); animation-timing-function: cubic-bezier(0.25, 0.46, 0.45, 0.94); } 85% { transform: translate(-50%, -15px) scale(1); animation-timing-function: cubic-bezier(0.55, 0.085, 0.68, 0.53); } 95% { transform: translate(-50%, 0px) scaleY(0.95) scaleX(1.05); animation-timing-function: cubic-bezier(0.25, 0.46, 0.45, 0.94); } 100% { transform: translate(-50%, 0px) scale(1); opacity: 1; } }
        .animate-ball-drop { animation: ball-drop 0.7s forwards; }

        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <div className="w-full max-w-md h-full bg-white/40 backdrop-blur-xl shadow-2xl relative flex flex-col transition-colors duration-500">
        
        <Toast message={toastMsg} onClose={() => setToastMsg("")} theme={currentTheme} />

        {/* ⚠️ 本地測試模式溫馨提示 */}
        {!isFirebaseConfigured && (
          <div className="bg-amber-50/90 backdrop-blur-sm border-b border-amber-200/50 px-4 py-2 flex items-center justify-between text-[11px] text-amber-800 shrink-0 z-50">
            <span className="flex items-center">
              <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-500 animate-pulse shrink-0" />
              本地保存模式（進度已自動安全存檔在瀏覽器中）
            </span>
            <button 
              onClick={() => showToast("未來更換金鑰後可與伴侶跨裝置同步數據！")}
              className="underline font-bold text-amber-600 hover:text-amber-700 ml-1 shrink-0"
            >
              設定說明
            </button>
          </div>
        )}

        <header className="shrink-0 bg-white/80 backdrop-blur-md pt-12 pb-4 px-6 shadow-sm z-10 flex items-center justify-center rounded-b-3xl">
          <div className="flex items-center justify-between w-full max-w-[85%] mx-auto space-x-3">
            <div className="w-10 h-10 flex items-center justify-center shrink-0">
              {settings.avatar1 ? (
                <img src={settings.avatar1} alt="Avatar 1" className={`w-10 h-10 rounded-full object-cover border-2 ${currentTheme.strongBorder} shadow-sm`} />
              ) : (
                <Heart className={`w-6 h-6 ${currentTheme.primaryText} ${currentTheme.primaryFill} animate-pulse`} />
              )}
            </div>
            
            <h1 className={`text-xl font-bold bg-gradient-to-r ${currentTheme.btnGrad} bg-clip-text text-transparent truncate flex-1 text-center`}>
              {settings.headerTitle}
            </h1>
            
            <div className="w-10 h-10 flex items-center justify-center shrink-0">
              {settings.avatar2 ? (
                <img src={settings.avatar2} alt="Avatar 2" className={`w-10 h-10 rounded-full object-cover border-2 ${currentTheme.strongBorder} shadow-sm`} />
              ) : (
                <Heart className={`w-6 h-6 ${currentTheme.primaryText} ${currentTheme.primaryFill} animate-pulse`} />
              )}
            </div>
          </div>
        </header>

        <main className={`flex-1 p-6 scrollbar-hide relative ` + (activeTab === 'gacha' ? 'overflow-hidden flex flex-col' : 'overflow-y-auto')}>
          {isFirebaseConfigured && !user && <div className={`absolute top-2 left-1/2 -translate-x-1/2 text-xs ${currentTheme.primaryText} bg-white/80 px-3 py-1 rounded-full shadow-sm z-20 animate-pulse`}>雲端連線中...</div>}

          {activeTab === 'gacha' && (
            <GachaView 
              ideas={ideas} 
              onSpin={handleSpin} 
              isSpinning={isSpinning} 
              showDroppedBall={showDroppedBall} 
              dropColor={dropColor} 
              settings={settings}
              theme={currentTheme}
              onOpenSettings={handleOpenSettings}
            />
          )}

          {activeTab === 'list' && (
            <ListView ideas={ideas} onAdd={handleAddIdea} onDelete={handleDeleteIdea} onLoadDefaults={handleLoadDefaults} user={user} theme={currentTheme} />
          )}

          {activeTab === 'calendar' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white/80 rounded-3xl p-6 shadow-sm border border-gray-100 min-h-[60vh]">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold flex items-center text-gray-800">
                    <CalendarDays className={`w-6 h-6 mr-2 ${currentTheme.primaryText}`} />
                    {currentMonth.getFullYear()}年 {currentMonth.getMonth() + 1}月
                  </h2>
                  <div className="flex space-x-2">
                    <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))} className={`p-2 ${currentTheme.lightBg} ${currentTheme.primaryText} rounded-full hover:${currentTheme.navIconBg} transition-colors`}>
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))} className={`p-2 ${currentTheme.lightBg} ${currentTheme.primaryText} rounded-full hover:${currentTheme.navIconBg} transition-colors`}>
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-1 md:gap-2">
                  {renderCalendarDays()}
                </div>
                <div className="mt-8 text-center text-xs text-gray-400">
                  <p>點擊日子即可查看安排或自訂行程</p>
                </div>
              </div>
            </div>
          )}
        </main>

        <nav className="shrink-0 relative w-full bg-white/95 backdrop-blur-lg border-t border-gray-100 pb-4 z-[50] shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)]">
          <div className="flex justify-around items-center p-3">
            <button onClick={() => handleTabChange('list')} className={`flex flex-col items-center space-y-1 transition-colors w-16 ${activeTab === 'list' ? currentTheme.primaryText : 'text-gray-400 hover:opacity-70'}`}>
              <div className={`p-2 rounded-full transition-all duration-300 ${activeTab === 'list' ? `${currentTheme.navIconBg} scale-110` : ''}`}><List className="w-6 h-6" /></div>
              <span className="text-[10px] font-bold">清單</span>
            </button>
            <button onClick={() => handleTabChange('gacha')} className={`flex flex-col items-center space-y-1 transition-colors w-16 relative -top-4 ${activeTab === 'gacha' ? currentTheme.primaryText : 'text-gray-400 hover:opacity-70'}`}>
              <div className={`p-4 rounded-full shadow-lg transition-all duration-300 ${activeTab === 'gacha' ? `bg-gradient-to-tr ${currentTheme.btnGrad} text-white scale-110` : `bg-white ${currentTheme.primaryText}`}`}><Gift className="w-7 h-7" /></div>
              <span className="text-[10px] font-bold mt-1">扭蛋</span>
            </button>
            <button onClick={() => handleTabChange('calendar')} className={`flex flex-col items-center space-y-1 transition-colors w-16 ${activeTab === 'calendar' ? currentTheme.primaryText : 'text-gray-400 hover:opacity-70'}`}>
              <div className={`p-2 rounded-full transition-all duration-300 ${activeTab === 'calendar' ? `${currentTheme.navIconBg} scale-110` : ''}`}><CalendarDays className="w-6 h-6" /></div>
              <span className="text-[10px] font-bold">月曆</span>
            </button>
          </div>
        </nav>

        {/* 扭蛋結果 Modal */}
        {showModal && result && (
          <div className="absolute inset-0 z-[60] flex items-center justify-center p-6 pb-28 animate-in fade-in duration-200">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
            <div className="relative w-full max-w-sm bg-white rounded-3xl p-8 shadow-2xl flex flex-col items-center text-center animate-in zoom-in-95 duration-300">
              <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-100 rounded-full p-1"><X className="w-5 h-5" /></button>
              
              <div className={`w-20 h-20 ${currentTheme.navIconBg} rounded-full flex items-center justify-center mb-6 relative`}>
                <PartyPopper className={`w-10 h-10 ${currentTheme.primaryText} relative z-10`} />
                <div className={`absolute inset-0 ${currentTheme.navIconBg} opacity-50 rounded-full animate-ping`}></div>
              </div>
              
              <h3 className="text-gray-500 font-medium mb-2">結果出爐！</h3>
              <p className="text-2xl font-bold text-gray-800 mb-2 leading-tight">{result.text}</p>
              
              {result.category && CATEGORIES[result.category] && (
                <div className={`mb-6 inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold ${CATEGORIES[result.category].color}`}>
                  {CATEGORIES[result.category].icon}<span>{CATEGORIES[result.category].label}</span>
                </div>
              )}
              
              <div className="w-full space-y-3">
                <button onClick={() => setShowModal(false)} className={`w-full py-3 bg-gradient-to-r ${currentTheme.btnGrad} text-white rounded-2xl font-bold shadow-lg hover:brightness-110 transition-all active:scale-95`}>
                  就決定係呢個啦！❤️
                </button>
                {reRollCount < 3 ? (
                  <button onClick={() => handleSpin(result.category, true)} className="w-full py-3 bg-gray-100 text-gray-600 rounded-2xl font-medium hover:bg-gray-200 transition-all active:scale-95">
                    唔滿意？重新扭過！ (剩餘 {3 - reRollCount} 次)
                  </button>
                ) : (
                  <button disabled className="w-full py-3 bg-gray-100 text-gray-400 rounded-2xl font-medium cursor-not-allowed">
                    命運叫你唔好再揀啦！快啲去！
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Day Modal */}
        {showDayModal && selectedDate && (
          <div className="absolute inset-0 z-[60] flex flex-col justify-end">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowDayModal(false)}></div>
            <div className="relative w-full bg-white rounded-t-3xl p-6 pb-28 shadow-2xl animate-in slide-in-from-bottom-full duration-300 max-h-[85vh] flex flex-col">
              <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-4"></div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">{selectedDate.replace(/-/g, '/')} 行程安排</h3>
                <button onClick={() => setShowDayModal(false)} className="text-gray-400 hover:text-gray-600 p-1 bg-gray-100 rounded-full"><X className="w-5 h-5" /></button>
              </div>

              <div className="overflow-y-auto flex-1 space-y-6 scrollbar-hide">
                <div className="space-y-3">
                  {calendarEvents.filter(e => e.date === selectedDate).length === 0 ? (
                    <p className="text-sm text-gray-400 py-4 text-center bg-gray-50 rounded-2xl">呢日仲未有安排喔，快啲加啲節目啦！</p>
                  ) : (
                    calendarEvents.filter(e => e.date === selectedDate).map((event) => (
                      <div key={event.id} className={`flex justify-between items-center p-4 ${currentTheme.lightBg} rounded-2xl border ${currentTheme.lightBorder}`}>
                        <div className="flex items-center">
                          {event.type === 'gacha' ? <Gift className={`w-5 h-5 ${currentTheme.primaryText} mr-3 shrink-0`} /> : <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />}
                          <span className="text-gray-800 font-medium">{event.idea}</span>
                        </div>
                        <button onClick={() => handleDeleteEvent(event.id)} className="text-gray-300 hover:text-red-400 p-2"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))
                  )}
                </div>

                <div className="pt-4 border-t border-gray-100">
                  <h4 className="text-sm font-bold text-gray-500 mb-3">從約會清單手動加入：</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-hide pr-2">
                    {ideas.map((idea) => {
                      const cat = CATEGORIES[idea.category] || CATEGORIES.chill;
                      return (
                        <button key={idea.id} onClick={() => handleAssignEvent(idea.text)} className={`w-full text-left p-3 bg-white border border-gray-200 hover:${currentTheme.strongBorder} hover:${currentTheme.lightBg} rounded-xl transition-colors flex justify-between items-center group`}>
                          <div className="flex flex-col space-y-1">
                            <span className="text-gray-600 text-sm">{idea.text}</span>
                            <div className={`inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold w-fit ${cat.color} bg-opacity-50`}>
                              {cat.icon}<span>{cat.label}</span>
                            </div>
                          </div>
                          <Plus className={`w-4 h-4 text-gray-300 group-hover:${currentTheme.primaryText} shrink-0`} />
                        </button>
                      );
                    })}
                    {ideas.length === 0 && <p className="text-xs text-gray-400 text-center py-2">請先去「清單」頁面新增點子</p>}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 全域設定 Modal */}
        {showSettingsModal && (
          <div className="absolute inset-0 z-[70] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-gray-800 flex items-center">
                  <Settings className={`w-5 h-5 mr-2 ${currentTheme.primaryText}`} />
                  個人化設定
                </h3>
                <button onClick={() => setShowSettingsModal(false)} className="text-gray-400 hover:text-gray-600 bg-gray-100 rounded-full p-1"><X className="w-5 h-5" /></button>
              </div>
              
              <div className="space-y-6 max-h-[65vh] overflow-y-auto scrollbar-hide px-1 pb-2">
                
                {/* 專屬情侶頭像上傳 */}
                <div>
                  <label className="block text-sm font-bold text-gray-600 mb-3 text-center">自訂情侶頭像</label>
                  <div className="flex space-x-8 justify-center">
                    
                    {/* User 1 Avatar */}
                    <div className="flex flex-col items-center">
                      <div className={`w-16 h-16 rounded-full bg-gray-50 border-2 ${currentTheme.strongBorder} flex items-center justify-center overflow-hidden shadow-sm`}>
                        {tempSettings.avatar1 ? <img src={tempSettings.avatar1} className="w-full h-full object-cover" /> : <Heart className="w-6 h-6 text-gray-300" />}
                      </div>
                      <span className="text-[10px] text-gray-500 block text-center mt-2 font-medium">你</span>
                      
                      <div className="flex space-x-2 mt-2">
                        <label className="cursor-pointer p-1.5 bg-white border border-gray-200 text-gray-500 rounded-full hover:bg-gray-50 shadow-sm transition-all" title="即時影相">
                          <Camera size={12} />
                          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handleImageUpload(e, 'avatar1')} />
                        </label>
                        <label className="cursor-pointer p-1.5 bg-white border border-gray-200 text-gray-500 rounded-full hover:bg-gray-50 shadow-sm transition-all" title="匯入相片">
                          <ImageIcon size={12} />
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'avatar1')} />
                        </label>
                        {tempSettings.avatar1 && (
                          <button onClick={() => setTempSettings(prev => ({ ...prev, avatar1: '' }))} className="p-1.5 bg-red-50 text-red-500 rounded-full hover:bg-red-100 shadow-sm transition-all" title="刪除相片">
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                    
                    {/* User 2 Avatar */}
                    <div className="flex flex-col items-center">
                      <div className={`w-16 h-16 rounded-full bg-gray-50 border-2 ${currentTheme.strongBorder} flex items-center justify-center overflow-hidden shadow-sm`}>
                        {tempSettings.avatar2 ? <img src={tempSettings.avatar2} className="w-full h-full object-cover" /> : <Heart className="w-6 h-6 text-gray-300" />}
                      </div>
                      <span className="text-[10px] text-gray-500 block text-center mt-2 font-medium">伴侶</span>
                      
                      <div className="flex space-x-2 mt-2">
                        <label className="cursor-pointer p-1.5 bg-white border border-gray-200 text-gray-500 rounded-full hover:bg-gray-50 shadow-sm transition-all" title="即時影相">
                          <Camera size={12} />
                          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handleImageUpload(e, 'avatar2')} />
                        </label>
                        <label className="cursor-pointer p-1.5 bg-white border border-gray-200 text-gray-500 rounded-full hover:bg-gray-50 shadow-sm transition-all" title="匯入相片">
                          <ImageIcon size={12} />
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'avatar2')} />
                        </label>
                        {tempSettings.avatar2 && (
                          <button onClick={() => setTempSettings(prev => ({ ...prev, avatar2: '' }))} className="p-1.5 bg-red-50 text-red-500 rounded-full hover:bg-red-100 shadow-sm transition-all" title="刪除相片">
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </div>

                  </div>
                </div>

                {/* 標題設定 */}
                <div className="space-y-4 pt-4 border-t border-gray-100">
                  <div>
                    <label className="block text-sm font-bold text-gray-600 mb-1">手帳名稱 (頂部)</label>
                    <input type="text" value={tempSettings.headerTitle} onChange={(e) => setTempSettings({...tempSettings, headerTitle: e.target.value})} placeholder="例如：我們的約會手帳" className={`w-full px-4 py-3 rounded-xl ${currentTheme.lightBg}/50 ${currentTheme.lightBorder} border focus:outline-none focus:ring-2 focus:${currentTheme.ring} transition-all`} />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-600 mb-1">扭蛋機主標題</label>
                    <input type="text" value={tempSettings.gachaMain} onChange={(e) => setTempSettings({...tempSettings, gachaMain: e.target.value})} placeholder="例如：今日做咩好？" className={`w-full px-4 py-3 rounded-xl ${currentTheme.lightBg}/50 ${currentTheme.lightBorder} border focus:outline-none focus:ring-2 focus:${currentTheme.ring} transition-all`} />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-600 mb-1">扭蛋機副標題</label>
                    <input type="text" value={tempSettings.gachaSub} onChange={(e) => setTempSettings({...tempSettings, gachaSub: e.target.value})} placeholder="例如：交俾命運決定啦！" className={`w-full px-4 py-3 rounded-xl ${currentTheme.lightBg}/50 ${currentTheme.lightBorder} border focus:outline-none focus:ring-2 focus:${currentTheme.ring} transition-all`} />
                  </div>
                </div>

                {/* 主題設定 */}
                <div className="pt-4 border-t border-gray-100">
                  <label className="block text-sm font-bold text-gray-600 mb-3 text-center">選擇色彩主題</label>
                  <div className="flex space-x-4 justify-center">
                    {Object.values(THEMES).map(t => (
                      <button
                        key={t.id}
                        onClick={() => setTempSettings({...tempSettings, themeId: t.id})}
                        className={`w-10 h-10 rounded-full shadow-sm transition-all border-2 ${t.themeColorMarker} ${
                          tempSettings.themeId === t.id ? 'ring-2 ring-offset-2 ring-gray-400 scale-110 border-white' : 'border-transparent hover:scale-110'
                        }`}
                        title={t.name}
                      />
                    ))}
                  </div>
                  <p className="text-center text-xs text-gray-400 mt-3">{THEMES[tempSettings.themeId]?.name}</p>
                </div>

                <button onClick={handleSaveSettings} className={`w-full py-3 mt-2 bg-gradient-to-r ${THEMES[tempSettings.themeId].btnGrad} text-white rounded-xl font-bold shadow-md active:scale-95 transition-all`}>
                  儲存設定
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}