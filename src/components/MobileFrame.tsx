import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Signal, Maximize2, Minimize2, Languages } from 'lucide-react';
import { AppLanguage } from '../types';

interface MobileFrameProps {
  children: React.ReactNode;
  currentLanguage: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  sosTriggered: boolean;
  onExitSos?: () => void;
}

export default function MobileFrame({
  children,
  currentLanguage,
  onChangeLanguage,
  sosTriggered,
  onExitSos
}: MobileFrameProps) {
  const [fullscreen, setFullscreen] = useState(false);
  const [time, setTime] = useState('');
  const [batteryLevel, setBatteryLevel] = useState(94);
  const [showLangMenu, setShowLangMenu] = useState(false);

  // Keep simulated dynamic time updated
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // Simulating battery discharge
  useEffect(() => {
    const interval = setInterval(() => {
      setBatteryLevel(b => Math.max(15, b - (Math.random() > 0.7 ? 1 : 0)));
    }, 180000);
    return () => clearInterval(interval);
  }, []);

  const languageLabels: Record<AppLanguage, string> = {
    en: 'English',
    hi: 'हिन्दी',
    mr: 'मराठी',
    gu: 'ગુજરાતી',
    ta: 'தமிழ்',
    te: 'తెలుగు',
    kn: 'ಕನ್ನಡ'
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-950 p-2 sm:p-6 text-slate-100 overflow-x-hidden">
      
      {/* Decorative Brand Header */}
      <div className="mb-4 text-center select-none pointer-events-none">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent tracking-wide font-sans">
          Suraksha Shield
        </h1>
        <p className="text-xs text-purple-400/50 uppercase tracking-widest font-mono mt-0.5">
          Women Tactical Safety Engine • Web Prototype
        </p>
      </div>

      {/* Frame Container */}
      <div className={`relative transition-all duration-300 ${
        fullscreen ? 'w-full max-w-full h-screen border-0 rounded-none' : 'w-full max-w-[400px] h-[820px] rounded-[50px] border-[12px] border-slate-900 shadow-2xl ring-4 ring-purple-900/30'
      } bg-slate-950 flex flex-col overflow-hidden`}>
        
        {/* Dynamic Frame Ornaments (Speaker and Island) */}
        {!fullscreen && (
          <>
            {/* Speaker hole */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-4 bg-slate-900 rounded-full z-40 flex items-center justify-center">
              <div className="w-10 h-1 bg-slate-800 rounded-full"></div>
            </div>

            {/* Dynamic Camera Notch Island */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-16 h-4 bg-black rounded-full z-40 flex items-center justify-center opacity-90">
              <span className="w-2 h-2 rounded-full bg-indigo-950/90 border border-purple-500/30 animate-pulse"></span>
            </div>

            {/* Simulated Frame Side Physical Buttons */}
            <div className="absolute -left-[14px] top-32 w-[3px] h-12 bg-slate-800 rounded-l-lg"></div>
            <div className="absolute -left-[14px] top-48 w-[3px] h-12 bg-slate-800 rounded-l-lg"></div>
            <div className="absolute -right-[14px] top-40 w-[3px] h-16 bg-slate-800 rounded-r-lg"></div>
          </>
        )}

        {/* Top Status Area */}
        <div className="w-full h-11 px-6 pt-3 flex items-center justify-between text-[11px] font-semibold text-purple-300 bg-slate-950 select-none z-30">
          <div className="flex items-center gap-1 font-mono">
            <span>{time}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Signal className="w-3.5 h-3.5 text-purple-400" />
            <span className="font-mono text-[9px] mr-0.5">5G</span>
            <Wifi className="w-3.5 h-3.5 text-purple-400" />
            <div className="flex items-center gap-1">
              <span className="font-mono text-[10px]">{batteryLevel}%</span>
              <Battery className={`w-4 h-4 ${batteryLevel < 20 ? 'text-red-500 animate-pulse' : 'text-emerald-400'}`} />
            </div>
          </div>
        </div>

        {/* Quick Menu Overlay for Quick Language Tuning & Mode toggle */}
        <div className="w-full h-8 px-4 flex items-center justify-between border-b border-purple-900/20 bg-slate-950/80 backdrop-blur-md z-20">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="p-1 rounded-full hover:bg-purple-950/30 text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1 text-[10px] font-medium"
              title="Change Language"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{languageLabels[currentLanguage]}</span>
            </button>
          </div>

          {/* Quick HUD indicator for SOS alert */}
          <div className="flex items-center gap-2">
            {sosTriggered && (
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
            )}
            <button
              onClick={() => setFullscreen(!fullscreen)}
              className="p-1 rounded-full hover:bg-purple-950/30 text-purple-400 hover:text-purple-300 transition-colors"
              title={fullscreen ? "Minimize Frame" : "Maximize Screen"}
            >
              {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Language Selection overlay */}
        {showLangMenu && (
          <div className="absolute top-[84px] left-0 right-0 py-2 px-3 mx-4 bg-slate-900/95 border border-purple-500/40 backdrop-blur-md rounded-xl shadow-xl z-50 animate-fadeIn text-xs">
            <h4 className="text-[10px] text-purple-400 font-bold tracking-widest uppercase mb-1 px-1">SELECT PREFERRED LANGUAGE</h4>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(languageLabels) as AppLanguage[]).map(lang => (
                <button
                  key={lang}
                  onClick={() => {
                    onChangeLanguage(lang);
                    setShowLangMenu(false);
                  }}
                  className={`px-2 py-1.5 rounded-lg text-left transition-colors flex items-center justify-between ${
                    currentLanguage === lang ? 'bg-purple-600/40 text-purple-200 font-bold border border-purple-500/60' : 'bg-slate-800/40 hover:bg-slate-800/80 text-slate-300'
                  }`}
                >
                  <span>{languageLabels[lang]}</span>
                  {currentLanguage === lang && <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Web app Viewport children area */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden relative flex flex-col bg-slate-950">
          {children}
        </div>

        {/* Phone bottom virtual anchor bar */}
        {!fullscreen && (
          <div className="w-full h-6 pb-2 flex items-center justify-center bg-slate-950 select-none z-30">
            <div className="w-28 h-1 bg-slate-700/60 rounded-full"></div>
          </div>
        )}

      </div>
    </div>
  );
}
