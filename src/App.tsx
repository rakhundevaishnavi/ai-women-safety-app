import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  Phone,
  MapPin,
  MessageSquare,
  Compass,
  AlertTriangle,
  UserPlus,
  Trash2,
  Mic,
  Camera,
  Video,
  FolderOpen,
  Wifi,
  WifiOff,
  Volume2,
  VolumeX,
  Play,
  Square,
  ChevronRight,
  Eye,
  Settings,
  X,
  User,
  ExternalLink,
  MapPinHouse,
  Send,
  Zap,
  CheckCircle2,
  AlertOctagon,
  Languages,
  Activity,
  Award,
  CircleDot
} from 'lucide-react';

import MobileFrame from './components/MobileFrame';
import MapSimulator from './components/MapSimulator';
import { translations } from './utils/translations';
import { Contact, EvidenceLog, AppLanguage, SafeWalkState, ChatMessage } from './types';

// Default initial safety contacts
const PRELOADED_CONTACTS: Contact[] = [
  { id: '1', name: 'National Emergency Line', phone: '112', relationship: 'Government Helpline', isEmergency: true },
  { id: '2', name: 'Women Helpline Desk Helpline', phone: '1091', relationship: 'Government Helpline', isEmergency: true },
  { id: '3', name: 'Student Police Command', phone: '100', relationship: 'Police Service', isEmergency: true },
  { id: '4', name: 'Priya Sharma (Best Friend)', phone: '+91 98765 43210', relationship: 'Friend', isEmergency: false },
  { id: '5', name: 'Rajesh Rakhunde (Father)', phone: '+91 91234 56789', relationship: 'Parent', isEmergency: false },
];

export default function App() {
  const [currentLanguage, setCurrentLanguage] = useState<AppLanguage>('en');
  const t = translations[currentLanguage];

  // Screen selection
  // Screens: 'home' | 'sos_alert' | 'live_tracking' | 'contacts' | 'ai_assistant' | 'safe_walk' | 'danger_score' | 'offline_mode' | 'video_capture' | 'evidence_vault' | 'hidden_voice' | 'languages'
  const [activeScreen, setActiveScreen] = useState<string>('home');

  // Core Application States
  const [contacts, setContacts] = useState<Contact[]>(() => {
    const saved = localStorage.getItem('suraksha_contacts');
    return saved ? JSON.parse(saved) : PRELOADED_CONTACTS;
  });

  const [evidenceLogs, setEvidenceLogs] = useState<EvidenceLog[]>(() => {
    const saved = localStorage.getItem('suraksha_evidence');
    if (saved) return JSON.parse(saved);
    // Seed some static secure log references for the user's first experience
    return [
      {
        id: 'log_1',
        type: 'location',
        timestamp: '2026-06-22 10:20:15 UTC',
        location: { lat: 140, lng: 180, address: 'Grand Central Junction Terminal Area' },
        notes: 'Periodic safe check-in coordinates stored'
      },
      {
        id: 'log_2',
        type: 'photo',
        timestamp: '2026-06-22 11:45:00 UTC',
        dataUrl: 'https://images.unsplash.com/photo-1508962914676-134849a727f0?q=80&w=300&auto=format&fit=crop',
        notes: 'Suspicious vehicle plate backup logs archived'
      }
    ];
  });

  const saveContactsToStorage = (updatedList: Contact[]) => {
    setContacts(updatedList);
    localStorage.setItem('suraksha_contacts', JSON.stringify(updatedList));
  };

  const saveEvidenceToStorage = (updatedLogs: EvidenceLog[]) => {
    setEvidenceLogs(updatedLogs);
    localStorage.setItem('suraksha_evidence', JSON.stringify(updatedLogs));
  };

  // Safe Walk State
  const [safeWalk, setSafeWalk] = useState<SafeWalkState>({
    isActive: false,
    destination: 'City Police Station HQ',
    distanceKm: 1.2,
    etaMinutes: 12,
    riskLevel: 'LOW',
    timeRemaining: 720
  });

  // Dangerous Level meter settings
  const [timeRiskMultiplier, setTimeRiskMultiplier] = useState<number>(30); // depend on raw clock
  const [densityRiskMultiplier, setDensityRiskMultiplier] = useState<number>(20); // crowd slider
  const [customHazardScore, setCustomHazardScore] = useState<number>(35); 
  const calculatedDangerScore = Math.min(100, Math.max(12, Math.round(customHazardScore + (timeRiskMultiplier * 0.4) + (densityRiskMultiplier * 0.35))));

  // SOS Active Countdown values
  const [sosActive, setSosActive] = useState<boolean>(false);
  const [sosCountdown, setSosCountdown] = useState<number>(5);
  const [sosLoopTimer, setSosLoopTimer] = useState<any>(null);
  const countdownIntervalRef = useRef<any>(null);

  // Audio Recording (Simulated web streams & status indicators)
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [audioTimer, setAudioTimer] = useState(0);
  const audioIntervalRef = useRef<any>(null);

  // Hidden Voice Trigger mode (Speech Recognition)
  const [isSpeechActive, setIsSpeechActive] = useState(false);
  const [speechLogs, setSpeechLogs] = useState<string[]>(['Voice subsystem initialized.', 'Trigger keyword: "HELP ME NOW" or "BACHAO"']);
  const [voiceKeyword, setVoiceKeyword] = useState('HELP ME NOW');
  
  // Real AI Chat variables
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Greetings. I am your specialized AI Safety Pilot. Tell me your surroundings, destination, or if you feel anxious right now. I will guide you with exact tactical precautions.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Offline / Hardware features simulation
  const [isOnline, setIsOnline] = useState(true);
  const [sirenPlaying, setSirenPlaying] = useState(false);
  const [strobePlaying, setStrobePlaying] = useState(false);
  const [flashlightTimer, setFlashlightTimer] = useState<any>(null);

  // Form Fields
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactRelation, setNewContactRelation] = useState('');
  const [editingContactId, setEditingContactId] = useState<string | null>(null);

  // Custom Walk setup
  const [destNameInput, setDestNameInput] = useState('');

  // Quick Dial and active call simulation states
  const [isQuickDialOpen, setIsQuickDialOpen] = useState(false);
  const [activeCallContact, setActiveCallContact] = useState<Contact | null>(null);
  const [callDuration, setCallDuration] = useState(0);
  const callIntervalRef = useRef<any>(null);

  const startCallSimulation = (contact: Contact) => {
    setActiveCallContact(contact);
    setCallDuration(0);
    if (callIntervalRef.current) clearInterval(callIntervalRef.current);
    callIntervalRef.current = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
  };

  const endCallSimulation = () => {
    if (callIntervalRef.current) clearInterval(callIntervalRef.current);
    setActiveCallContact(null);
    setCallDuration(0);
  };

  useEffect(() => {
    return () => {
      if (callIntervalRef.current) clearInterval(callIntervalRef.current);
    };
  }, []);

  const getTopThreeEmergencyContacts = () => {
    const emergencyOnly = contacts.filter(c => c.isEmergency);
    if (emergencyOnly.length >= 3) {
      return emergencyOnly.slice(0, 3);
    }
    const nonEmergency = contacts.filter(c => !c.isEmergency);
    return [...emergencyOnly, ...nonEmergency].slice(0, 3);
  };

  // Audio elements ref (simulate real siren frequency tone generator)
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);

  // Track network status changes at runtime
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Web Speech API / Simulated Keyword Speech Trigger logic
  useEffect(() => {
    let recognition: any = null;
    if (isSpeechActive) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = currentLanguage === 'hi' ? 'hi-IN' : 'en-US';

        recognition.onstart = () => {
          setSpeechLogs(prev => [...prev, 'Microphone active. Ambient verbal scanning live...']);
        };

        recognition.onresult = (event: any) => {
          const resultIndex = event.resultIndex;
          const transcript = event.results[resultIndex][0].transcript.toUpperCase();
          setSpeechLogs(prev => [...prev, `Detected speech: "${transcript}"`]);

          if (transcript.includes(voiceKeyword.toUpperCase()) || transcript.includes("BACHAO") || transcript.includes("HELP")) {
            setSpeechLogs(prev => [...prev, '🚨 TRIPPED CRITICAL KEYWORD! BRACING SOS RED DIRECTIVE NOW']);
            triggerSosAction();
          }
        };

        recognition.onerror = (e: any) => {
          console.error(e);
          setSpeechLogs(prev => [...prev, `Simulated fallback: listening online for: "${voiceKeyword}"...`]);
        };

        recognition.start();
      } else {
        // Mock recognition triggers after short delays since iframe might block permission
        setSpeechLogs(prev => [...prev, 'Speech Recognition API restricted. Using Simulation Mode.']);
        const timer = setTimeout(() => {
          setSpeechLogs(prev => [...prev, `Simulating periodic ambient voice check: "All looks fine..."`]);
        }, 4000);
        return () => clearTimeout(timer);
      }
    }

    return () => {
      if (recognition) {
        recognition.stop();
      }
    };
  }, [isSpeechActive, voiceKeyword, currentLanguage]);

  // Audio tone generation for realistic security Alarm SIREN
  const toggleSirenTone = (forceStop = false) => {
    if (sirenPlaying || forceStop) {
      if (oscillatorRef.current) {
        try {
          oscillatorRef.current.stop();
        } catch(e){}
        oscillatorRef.current = null;
      }
      setSirenPlaying(false);
    } else {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        // Realistic sweeping frequencies (Siren)
        osc.frequency.linearRampToValueAtTime(1200, ctx.currentTime + 0.5);
        osc.frequency.linearRampToValueAtTime(800, ctx.currentTime + 1);
        
        gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
        
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        osc.start();
        // Sweep interval
        const sweepTimer = setInterval(() => {
          if (!oscillatorRef.current) {
            clearInterval(sweepTimer);
            return;
          }
          const time = ctx.currentTime;
          osc.frequency.setValueAtTime(850, time);
          osc.frequency.linearRampToValueAtTime(1300, time + 0.4);
          osc.frequency.linearRampToValueAtTime(850, time + 0.8);
        }, 800);

        oscillatorRef.current = osc;
        setSirenPlaying(true);
      } catch(e) {
        // Fallback simple alert if Audio API is restricted in iframe
        setSirenPlaying(true);
      }
    }
  };

  // Safe Walk Timer decrement loop
  useEffect(() => {
    let timer: any = null;
    if (safeWalk.isActive && safeWalk.timeRemaining > 0) {
      timer = setInterval(() => {
        setSafeWalk(prev => {
          if (prev.timeRemaining <= 1) {
            // Out of time: Alert contacts simulated
            alert("⚠️ SAFE WALK TIMEOUT EXCEEDED! Notified Priya Sharma and Rajesh Rakhunde with live coordinates archive.");
            return { ...prev, isActive: false, timeRemaining: 0 };
          }
          return {
            ...prev,
            timeRemaining: prev.timeRemaining - 1,
            etaMinutes: Math.ceil((prev.timeRemaining - 1) / 60)
          };
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [safeWalk.isActive, safeWalk.timeRemaining]);

  // SOS Countdown trigger ticker
  const triggerSosAction = () => {
    setActiveScreen('sos_alert');
    setSosActive(true);
    setSosCountdown(5);
    
    // Clear old state timer
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);

    countdownIntervalRef.current = setInterval(() => {
      setSosCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownIntervalRef.current);
          handleSosFullyTripped();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // When Countdown hits zero, perform real backup recordings, log items and signal dispatch simulation
  const handleSosFullyTripped = () => {
    // Append to evidence vault
    const liveSosLog: EvidenceLog = {
      id: `sos_auto_${Date.now()}`,
      type: 'location',
      timestamp: new Date().toISOString().replace('T',' ').substring(0,19),
      location: { lat: 110, lng: 200, address: 'SOS Forced GPS Trigger Location' },
      notes: 'AUTO SAVED: Incident record capture during SOS alert event.'
    };
    saveEvidenceToStorage([liveSosLog, ...evidenceLogs]);

    // Fire sound tone automatically
    if (!sirenPlaying) toggleSirenTone();
    // Start live high-frequency location broadcast
    startSimulatedAudioRecording(8); // record brief audio automatically
  };

  const cancelSosAlert = () => {
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    setSosActive(false);
    toggleSirenTone(true);
    setActiveScreen('home');
  };

  // Simulated live recording audio
  const startSimulatedAudioRecording = (customDuration = 15) => {
    if (isRecordingAudio) return;
    setIsRecordingAudio(true);
    setAudioTimer(0);
    if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);

    let count = 0;
    audioIntervalRef.current = setInterval(() => {
      count++;
      setAudioTimer(count);
      if (count >= customDuration) {
        stopSimulatedAudioRecording();
      }
    }, 1000);
  };

  const stopSimulatedAudioRecording = () => {
    clearInterval(audioIntervalRef.current);
    setIsRecordingAudio(false);
    
    // Append generated recording to vault list
    const newAudioLog: EvidenceLog = {
      id: `audio_${Date.now()}`,
      type: 'audio',
      timestamp: new Date().toISOString().replace('T',' ').substring(0,19),
      duration: `${audioTimer}s`,
      notes: `Manual audio recording saved completely.`
    };
    saveEvidenceToStorage([newAudioLog, ...evidenceLogs]);
  };

  // Quick photo capture simulation
  const capturePhotoLog = () => {
    const randomImageIds = [
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=300&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=300&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=300&auto=format&fit=crop'
    ];
    const pickedPhoto = randomImageIds[Math.floor(Math.random() * randomImageIds.length)];
    
    const newPhotoLog: EvidenceLog = {
      id: `photo_${Date.now()}`,
      type: 'photo',
      timestamp: new Date().toISOString().replace('T',' ').substring(0,19),
      dataUrl: pickedPhoto,
      notes: `Captured Snapshot Secure Backup archived.`
    };
    saveEvidenceToStorage([newPhotoLog, ...evidenceLogs]);
    alert(t.evidenceSaved);
  };

  // Contact list functions
  const handleAddOrEditContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName || !newContactPhone) {
      alert("Name and phone numbers are essential inputs.");
      return;
    }

    if (editingContactId) {
      // Edit
      const updated = contacts.map(c => 
        c.id === editingContactId 
          ? { ...c, name: newContactName, phone: newContactPhone, relationship: newContactRelation }
          : c
      );
      saveContactsToStorage(updated);
      setEditingContactId(null);
    } else {
      // Add
      const newC: Contact = {
        id: `contact_${Date.now()}`,
        name: newContactName,
        phone: newContactPhone,
        relationship: newContactRelation || 'Contact Connection',
        isEmergency: false
      };
      saveContactsToStorage([...contacts, newC]);
    }

    setNewContactName('');
    setNewContactPhone('');
    setNewContactRelation('');
  };

  const deleteContact = (id: string) => {
    if (confirm("Are you certain you wish to delete this connection secure line?")) {
      const filtered = contacts.filter(c => c.id !== id);
      saveContactsToStorage(filtered);
    }
  };

  const startEditContact = (c: Contact) => {
    setEditingContactId(c.id);
    setNewContactName(c.name);
    setNewContactPhone(c.phone);
    setNewContactRelation(c.relationship);
  };

  // AI Assistant Chat trigger using local server endpoint
  const sendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage: ChatMessage = {
      id: `chat_user_${Date.now()}`,
      sender: 'user',
      text: chatInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userMessage.text })
      });
      const data = await response.json();
      
      const botMessage: ChatMessage = {
        id: `chat_bot_${Date.now()}`,
        sender: 'assistant',
        text: data.text || "I was unable to secure connection with the central satellite guidance. Be cautious.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, botMessage]);
    } catch (err) {
      console.error(err);
      const offlineFallback: ChatMessage = {
        id: `chat_bot_${Date.now()}`,
        sender: 'assistant',
        text: "Offline/Local Response: Stay safe. Stay in populated brightly lit locations immediately. I am monitoring your telemetry coordinate checks. Sound SOS is available instantly if someone tracks you.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, offlineFallback]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Map Simulator integration event mapping
  const handleMapLocationSelect = (x: number, y: number, label: string) => {
    // Dynamically calculate hazard for custom clicked points
    const randomizedHazard = Math.round(15 + Math.random() * 70);
    setCustomHazardScore(randomizedHazard);
    
    // Add to simulated logs or walk updates
    setDestNameInput(label);
  };

  return (
    <div className="min-h-screen bg-[#0F0D15] text-slate-100 font-sans flex flex-col">
      
      {/* Upper Global Desktop UI Header Block with system parameters conforming to Geometric Balance */}
      <header className="hidden md:flex justify-between items-center px-10 py-6 border-b border-purple-900/30 bg-[#161320] text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-300">SURAKSHA SHIELD</h1>
            <p className="text-[10px] text-purple-400 uppercase tracking-widest font-mono">Military-Grade Safety Shield</p>
          </div>
        </div>
        
        {/* Dynamic Telemetry stats */}
        <div className="flex gap-6 items-center text-xs font-semibold text-purple-300/70">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-purple-999/40 rounded-full border border-purple-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-purple-200">GPS Status: Calibrated</span>
          </div>
          
          <div className="w-px h-6 bg-purple-900/50"></div>
          
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-purple-400 animate-pulse" />
            <span>Hazard Index: <strong className="text-purple-300">{calculatedDangerScore}%</strong></span>
          </div>

          <button 
            onClick={() => {
              triggerSosAction();
            }}
            className="px-4 py-2 bg-gradient-to-r from-red-600 to-pink-600 text-white font-bold rounded-lg hover:scale-105 transition-all text-xs flex items-center gap-1 shadow-md shadow-red-950"
          >
            <AlertOctagon className="w-3.5 h-3.5" />
            <span>GLOBAL SOS PULL</span>
          </button>
        </div>
      </header>

      {/* Primary Simulator Workspace Layout */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-2 sm:px-6 py-4 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Desktop Quick Nav Menu (Left Column 12-grids) - extremely helpful to easily test screen navigations */}
        <div className="md:col-span-3 bg-[#161320] border border-purple-900/30 rounded-3xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 pb-2 border-b border-purple-900/20">
            <Shield className="w-5 h-5 text-purple-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300">SATELLITE SWITCHBOARD</h3>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-1 gap-2">
            {[
              { id: 'home', label: t.appName, desc: 'Safety Score & SOS Hub', icon: <Shield className="w-4 h-4 text-purple-400" /> },
              { id: 'sos_alert', label: 'SOS Alert Hub', desc: 'Countdown & Sirens', icon: <AlertTriangle className="w-4 h-4 text-red-400" /> },
              { id: 'live_tracking', label: t.liveTracking, desc: 'Interactive GPS Tracker', icon: <MapPin className="w-4 h-4 text-indigo-400" /> },
              { id: 'safe_walk', label: t.safeWalk, desc: 'Secured Walk Patrols', icon: <Compass className="w-4 h-4 text-yellow-400" /> },
              { id: 'danger_score', label: t.dangerScore, desc: 'Risk Gauge & Tip Center', icon: <Activity className="w-4 h-4 text-pink-400" /> },
              { id: 'ai_assistant', label: t.aiAssistant, desc: 'Real Gemini Safe Advisor', icon: <MessageSquare className="w-4 h-4 text-emerald-400" /> },
              { id: 'contacts', label: 'Safety Contacts', desc: 'Manage Encodes', icon: <UserPlus className="w-4 h-4 text-blue-400" /> },
              { id: 'offline_mode', label: t.offlineMode, desc: 'Non-Net SMS & Sirens', icon: <WifiOff className="w-4 h-4 text-slate-400" /> },
              { id: 'video_capture', label: t.cameraEvidence, desc: 'Rec Camera Feeds', icon: <Camera className="w-4 h-4 text-cyan-400" /> },
              { id: 'evidence_vault', label: t.evidenceVault, desc: 'Review Crypt Logs', icon: <FolderOpen className="w-4 h-4 text-teal-400" /> },
              { id: 'hidden_voice', label: t.hiddenVoice, desc: 'Verbal Audio Lock', icon: <Mic className="w-4 h-4 text-amber-400" /> }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveScreen(item.id);
                  if (item.id === 'sos_alert' && !sosActive) {
                    // Pre-trigger active timer so screen operates flawlessly
                    triggerSosAction();
                  }
                }}
                className={`w-full p-2.5 rounded-2xl text-left transition-all flex items-center justify-between group ${
                  activeScreen === item.id 
                    ? 'bg-gradient-to-r from-purple-950/80 to-slate-900 border border-purple-500/40 text-purple-100 shadow-md' 
                    : 'bg-slate-900/40 hover:bg-slate-800/60 border border-transparent hover:border-purple-900/30 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded-lg bg-slate-950/80">{item.icon}</div>
                  <div>
                    <h4 className="text-xs font-bold leading-tight group-hover:text-purple-300">{item.label}</h4>
                    <p className="text-[9px] text-slate-400 font-medium leading-none mt-0.5">{item.desc}</p>
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-55 text-purple-400 group-hover:translate-x-0.5 transition-transform" />
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-purple-900/20 text-center">
            <span className="text-[9px] text-purple-400 uppercase tracking-widest block">SECURE ENCRYPTION SHA-256</span>
          </div>
        </div>

        {/* Center Screen Viewer (Grid-9 holds Smartphone simulation framework containing React state pages) */}
        <div className="col-span-1 md:col-span-9 flex justify-center">
          
          <MobileFrame
            currentLanguage={currentLanguage}
            onChangeLanguage={(lang) => setCurrentLanguage(lang)}
            sosTriggered={sosActive}
            onExitSos={cancelSosAlert}
          >
            
            {/* 1. HOME SCREEN */}
            {activeScreen === 'home' && (
              <div className="flex-1 flex flex-col p-4 space-y-5 animate-fadeIn relative">
                
                {/* Header Welcome & Safety Score */}
                <div className="flex justify-between items-center bg-[#1A1625] p-3.5 rounded-2xl border border-purple-900/10 shadow">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-purple-700/50 flex items-center justify-center border border-purple-500/30">
                      <User className="w-4 h-4 text-purple-300" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-200">Hello, Priya Sharma</h3>
                      <p className="text-[8px] text-purple-400 uppercase font-mono">Secure Node Verified</p>
                    </div>
                  </div>

                  <div className="px-2.5 py-1 bg-purple-900/40 rounded-full border border-purple-500/30 flex items-center gap-1 cursor-pointer" onClick={() => setActiveScreen('languages')}>
                    <span className="text-[9px] font-mono text-purple-300 uppercase">LANG: {currentLanguage.toUpperCase()}</span>
                  </div>
                </div>

                {/* Score Widget */}
                <div 
                  className="bg-gradient-to-br from-purple-600 via-indigo-700 to-indigo-900 p-4 rounded-3xl shadow-lg relative overflow-hidden group cursor-pointer"
                  onClick={() => setActiveScreen('danger_score')}
                >
                  <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-10 font-bold text-9xl">🛡️</div>
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-purple-200 tracking-wider flex items-center gap-1 font-mono">
                        <Activity className="w-3.5 h-3.5 text-pink-300" />
                        {t.safetyScore}
                      </p>
                      <h2 className="text-3xl font-black text-white mt-1">{(100 - calculatedDangerScore)}%</h2>
                    </div>
                    <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full ${
                      calculatedDangerScore < 30 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                      calculatedDangerScore < 60 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                      'bg-red-500/20 text-rose-300 border border-red-500/40'
                    }`}>
                      {calculatedDangerScore < 30 ? 'SECURE ZONE' : calculatedDangerScore < 60 ? 'CAUTION MINOR' : 'ALERT ZONE'}
                    </span>
                  </div>

                  <div className="w-full h-2 bg-slate-950/40 rounded-full mt-3 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        calculatedDangerScore < 35 ? 'bg-emerald-400' : calculatedDangerScore < 65 ? 'bg-yellow-400' : 'bg-rose-500'
                      }`}
                      style={{ width: `${(100 - calculatedDangerScore)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center text-[8.5px] text-purple-200 mt-2 font-mono">
                    <span>HIGH SECURITY RADIUS</span>
                    <span>UPDATED JUST NOW</span>
                  </div>
                </div>

                {/* LARGE RADIAL SOS CALL TRIGGER BUTTON CONTAINER */}
                <div className="flex flex-col items-center justify-center py-4 bg-[#14121F] rounded-3xl border border-purple-950/40 shadow-inner">
                  <div className="w-32 h-32 rounded-full bg-red-500/10 border-4 border-red-500/20 flex items-center justify-center relative">
                    <div className="absolute inset-0 rounded-full animate-ping bg-red-500/15 opacity-50"></div>
                    
                    <button
                      onClick={() => {
                        triggerSosAction();
                      }}
                      className="w-24 h-24 rounded-full bg-gradient-to-b from-red-500 to-red-700 active:from-red-650 hover:to-red-800 flex flex-col items-center justify-center shadow-xl shadow-red-500/30 transform transition-transform active:scale-95 focus:outline-none"
                    >
                      <span className="text-2xl font-black text-white tracking-widest uppercase">{t.sosBtn}</span>
                      <span className="text-[8px] font-mono font-bold text-red-100 opacity-90 mt-1 uppercase">TAP TO ALARM</span>
                    </button>
                  </div>
                  <p className="text-[10px] text-red-400 font-bold font-mono tracking-wider text-center mt-3 animate-pulse">
                    🚨 {t.sosHoldMsg}
                  </p>
                </div>

                {/* Quick actions grid (Conforms to specification) */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300 font-mono mb-2">{t.quickActions}</h3>
                  <div className="grid grid-cols-2 gap-3">
                    
                    <button
                      onClick={() => setActiveScreen('live_tracking')}
                      className="bg-slate-900/80 hover:bg-purple-950/20 p-3 rounded-2xl border border-purple-950/50 hover:border-purple-800/40 text-left transition-all group flex flex-col justify-between h-20"
                    >
                      <MapPin className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition-transform" />
                      <p className="text-[10px] font-bold text-slate-200">{t.liveTracking}</p>
                    </button>

                    <button
                      onClick={() => setActiveScreen('safe_walk')}
                      className="bg-slate-900/80 hover:bg-purple-950/20 p-3 rounded-2xl border border-purple-950/50 hover:border-purple-800/40 text-left transition-all group flex flex-col justify-between h-20"
                    >
                      <Compass className="w-5 h-5 text-yellow-400 group-hover:scale-110 transition-transform" />
                      <p className="text-[10px] font-bold text-slate-200">{t.safeWalk}</p>
                    </button>

                    <button
                      onClick={() => setActiveScreen('danger_score')}
                      className="bg-slate-900/80 hover:bg-purple-950/20 p-3 rounded-2xl border border-purple-950/50 hover:border-purple-800/40 text-left transition-all group flex flex-col justify-between h-20"
                    >
                      <Activity className="w-5 h-5 text-pink-450 text-pink-400 group-hover:scale-110 transition-transform" />
                      <p className="text-[10px] font-bold text-slate-200">{t.dangerScore}</p>
                    </button>

                    <button
                      onClick={() => setActiveScreen('offline_mode')}
                      className="bg-slate-900/80 hover:bg-purple-950/20 p-3 rounded-2xl border border-purple-950/50 hover:border-purple-800/40 text-left transition-all group flex flex-col justify-between h-20"
                    >
                      <WifiOff className="w-5 h-5 text-slate-400 group-hover:scale-110 transition-transform" />
                      <p className="text-[10px] font-bold text-slate-200">{t.offlineMode}</p>
                    </button>

                  </div>
                </div>

                {/* Simulated Bottom Navigation bar mockup */}
                <div className="mt-auto bg-[#13111C]/95 border border-purple-900/20 rounded-2xl py-2 px-3 flex justify-around items-center select-none text-[9px] font-bold text-purple-400">
                  <button onClick={() => setActiveScreen('home')} className="flex flex-col items-center gap-0.5 text-purple-300">
                    <Shield className="w-4.5 h-4.5 text-purple-400" />
                    <span>Home</span>
                  </button>
                  <button onClick={() => setActiveScreen('live_tracking')} className="flex flex-col items-center gap-0.5 hover:text-purple-300 transition-colors">
                    <MapPin className="w-4.5 h-4.5" />
                    <span>Tracks</span>
                  </button>
                  <button onClick={() => setActiveScreen('ai_assistant')} className="flex flex-col items-center gap-0.5 hover:text-purple-300 transition-colors">
                    <MessageSquare className="w-4.5 h-4.5" />
                    <span>AI Guidance</span>
                  </button>
                  <button onClick={() => setActiveScreen('evidence_vault')} className="flex flex-col items-center gap-0.5 hover:text-purple-300 transition-colors">
                    <FolderOpen className="w-4.5 h-4.5" />
                    <span>Vault</span>
                  </button>
                </div>

                {/* --- Quick Dial Floating Widget --- */}
                <div className="absolute bottom-[68px] right-4 z-40 flex flex-col items-end gap-2">
                  {isQuickDialOpen && (
                    <div 
                      className="bg-[#1A1625] border-2 border-purple-500/40 rounded-2xl p-3 shadow-2xl w-56 animate-fadeIn text-left backdrop-blur-md"
                      id="quick-dial-panel"
                    >
                      <div className="flex justify-between items-center border-b border-purple-900/40 pb-1.5 mb-2">
                        <span className="text-[10px] font-extrabold uppercase text-purple-300 tracking-wider flex items-center gap-1 font-mono">
                          <Phone className="w-3 h-3 text-red-500 animate-pulse" /> Quick Dial
                        </span>
                        <button 
                          onClick={() => setIsQuickDialOpen(false)}
                          className="text-slate-400 hover:text-white p-0.5"
                          id="close-quick-dial"
                          type="button"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-2">
                        {getTopThreeEmergencyContacts().length === 0 ? (
                          <div className="text-[9px] text-slate-400 italic text-center py-2">
                            No emergency contacts saved.
                          </div>
                        ) : (
                          getTopThreeEmergencyContacts().map((contact) => (
                            <button
                              key={contact.id}
                              onClick={() => {
                                setIsQuickDialOpen(false);
                                startCallSimulation(contact);
                              }}
                              className="w-full flex items-center justify-between p-2 rounded-xl bg-slate-900 hover:bg-purple-950/40 border border-purple-900/30 text-left transition-all group"
                              id={`quick-dial-btn-${contact.id}`}
                              type="button"
                            >
                              <div className="truncate pr-1">
                                <h4 className="text-[10px] font-bold text-slate-200 truncate tracking-tight mb-0.5 group-hover:text-purple-300">
                                  {contact.name}
                                </h4>
                                <p className="text-[8px] font-mono text-purple-300 font-semibold leading-none truncate">
                                  {contact.relationship} &bull; {contact.phone}
                                </p>
                              </div>
                              <div className="w-6 h-6 rounded-lg bg-red-650/15 group-hover:bg-red-650/30 flex items-center justify-center text-red-500 transition-colors flex-shrink-0">
                                <Phone className="w-3 h-3 text-red-400" />
                              </div>
                            </button>
                          ))
                        )}
                        
                        <button
                          onClick={() => {
                            setIsQuickDialOpen(false);
                            setActiveScreen('contacts');
                          }}
                          className="w-full text-center text-[9.5px] font-bold uppercase tracking-wider text-purple-400 hover:text-purple-200 hover:underline pt-1.5 block border-t border-purple-900/20 mt-1"
                          type="button"
                        >
                          Manage Contacts
                        </button>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => setIsQuickDialOpen(!isQuickDialOpen)}
                    className="w-11 h-11 rounded-full bg-gradient-to-br from-red-500 to-purple-600 border border-purple-450/60 flex items-center justify-center shadow-lg shadow-purple-950 hover:scale-105 active:scale-95 transition-all text-white relative group"
                    title="Quick Dial Emergency Contacts"
                    id="quick-dial-trigger"
                    type="button"
                  >
                    {isQuickDialOpen ? (
                      <X className="w-5 h-5 text-white" />
                    ) : (
                      <>
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white font-mono font-bold text-[8px] px-1 py-0.5 rounded-full border border-slate-950 animate-bounce">
                          {getTopThreeEmergencyContacts().length}
                        </span>
                        <Phone className="w-5 h-5 text-white animate-pulse" />
                      </>
                    )}
                  </button>
                </div>

              </div>
            )}

            {/* --- IMMERSIVE DIAL CALL SCREEN OVERLAY --- */}
            {activeCallContact && (
              <div 
                className="absolute inset-0 z-50 bg-[#0A0812] flex flex-col justify-between p-6 animate-slideUp select-none text-center"
                id="active-call-overlay"
              >
                {/* Pulse wave effects */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full border border-purple-500/30 animate-ping"></div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full border border-indigo-500/20 animate-pulse"></div>
                </div>

                {/* Top header status */}
                <div className="pt-8">
                  <span className="text-[9px] font-black tracking-[0.3em] text-red-400 font-mono uppercase block animate-pulse">
                    SECURED EMERGENCY VOICE TRUNK
                  </span>
                  <div className="h-0.5 w-12 bg-red-500 mx-auto mt-2.5 animate-pulse"></div>
                </div>

                {/* Main Contact info */}
                <div className="my-auto space-y-6">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-red-500 to-purple-600 flex items-center justify-center mx-auto shadow-2xl border-2 border-red-400/50 relative">
                    <Phone className="w-8 h-8 text-white animate-bounce" />
                    <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-green-505 bg-green-500 border-2 border-[#0A0812] flex items-center justify-center animate-pulse">
                      <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                    </span>
                  </div>

                  <div>
                    <h2 className="text-lg font-extrabold text-white tracking-wide">
                      {activeCallContact.name}
                    </h2>
                    <p className="text-xs text-purple-300 font-semibold mt-1">
                      {activeCallContact.relationship}
                    </p>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">
                      {activeCallContact.phone}
                    </p>
                  </div>

                  {/* Active call duration log */}
                  <div className="px-4 py-2 bg-slate-900/60 border border-purple-500/20 rounded-2xl max-w-xs mx-auto">
                    <span className="text-[9px] font-mono text-purple-300 uppercase tracking-widest block font-bold mb-1">
                      ESTABLISHING AUDIO LINE LINK...
                    </span>
                    <span className="text-base font-mono text-white font-bold">
                      {Math.floor(callDuration / 60).toString().padStart(2, '0')}:
                      {(callDuration % 60).toString().padStart(2, '0')}
                    </span>
                  </div>
                </div>

                {/* Quick actions row and End Call button */}
                <div className="space-y-6 pb-8">
                  <div className="flex justify-center gap-6 text-slate-400 text-[9px] font-semibold">
                    <button className="flex flex-col items-center gap-2 hover:text-white transition-colors" type="button">
                      <div className="w-8 h-8 rounded-full bg-slate-900 border border-purple-900/40 flex items-center justify-center">
                        <Volume2 className="w-4 h-4" />
                      </div>
                      <span>Speaker</span>
                    </button>
                    <button className="flex flex-col items-center gap-2 hover:text-white transition-colors" type="button">
                      <div className="w-8 h-8 rounded-full bg-slate-900 border border-purple-900/40 flex items-center justify-center">
                        <Mic className="w-4 h-4" />
                      </div>
                      <span>Mute</span>
                    </button>
                    <button className="flex flex-col items-center gap-2 hover:text-white transition-colors" type="button" onClick={() => {
                      alert("Piping direct audio logging track telemetry to backup Cloud Run server.");
                    }}>
                      <div className="w-8 h-8 rounded-full bg-slate-900 border border-purple-900/40 flex items-center justify-center">
                        <Shield className="w-4 h-4" />
                      </div>
                      <span>Encrypt</span>
                    </button>
                  </div>

                  <button
                    onClick={endCallSimulation}
                    className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-750 active:scale-95 flex items-center justify-center mx-auto shadow-lg shadow-red-900/30 transition-transform"
                    id="end-call-btn"
                    type="button"
                  >
                    <Phone className="w-6 h-6 text-white transform rotate-[135deg]" />
                  </button>
                </div>
              </div>
            )}


            {/* 2. SOS ALERT SCREEN (Flashing Red Urgent HUD view) */}
            {activeScreen === 'sos_alert' && (
              <div className="flex-1 flex flex-col p-4 bg-[#0F0D15] justify-between text-center overflow-hidden animate-flashRed select-none relative">
                
                {/* Visual red flash overlays */}
                <div className="absolute inset-0 border-[6px] border-red-650/80 rounded-2xl pointer-events-none animate-pulse"></div>

                <div className="pt-4">
                  <span className="text-red-500 font-black tracking-[0.25em] text-xs uppercase animate-pulse block">
                    {t.activeAlert}
                  </span>
                  <div className="h-0.5 w-[60px] bg-red-650 mx-auto mt-2.5"></div>
                </div>

                {/* Large countdown state */}
                <div className="my-auto flex flex-col items-center">
                  {sosCountdown > 0 ? (
                    <>
                      <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold mb-1">
                        {t.countdownTrigger}
                      </p>
                      <h2 className="text-7xl font-sans font-black text-white leading-none tracking-tight">
                        {sosCountdown}
                      </h2>
                      <p className="text-[10px] text-red-400 mt-2 font-mono">
                        {t.sec}...
                      </p>
                    </>
                  ) : (
                    <div className="space-y-2">
                      <div className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center mx-auto animate-ping opacity-90">
                        <AlertOctagon className="w-8 h-8 text-white" />
                      </div>
                      <h3 className="text-lg font-black text-white tracking-wide uppercase">TRANSMISSION BROADCASTED</h3>
                      <p className="text-[9px] text-green-400 font-mono px-3 py-1 bg-green-950/50 border border-green-500/20 rounded-md">
                        {t.locationBroadcasting}
                      </p>
                    </div>
                  )}
                </div>

                {/* Simulated Emergency Contact List */}
                <div className="bg-slate-900/90 rounded-2xl p-3 border border-red-950/50 text-left">
                  <p className="text-[9px] text-purple-300 font-bold uppercase tracking-wider mb-2 font-mono">BROADCAST TARGET CODES:</p>
                  <div className="space-y-1.5 max-h-24 overflow-y-auto">
                    {contacts.slice(0, 3).map(c => (
                      <div key={c.id} className="flex justify-between items-center text-[10px] bg-purple-950/20 p-1.5 rounded border border-purple-900/10">
                        <span className="font-bold text-slate-200 truncate">{c.name}</span>
                        <span className="text-purple-400 font-mono text-[9px]">{c.phone}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Live Controls */}
                <div className="space-y-2.5 pt-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => capturePhotoLog()}
                      className="bg-slate-900 hover:bg-slate-800 text-[10px] font-bold py-2 rounded-xl border border-purple-500/30 flex items-center justify-center gap-1 text-slate-200"
                    >
                      <Camera className="w-3.5 h-3.5 text-cyan-400" />
                      <span>PHOTO EVIDENCE</span>
                    </button>

                    <button
                      onClick={() => {
                        if (isRecordingAudio) stopSimulatedAudioRecording();
                        else startSimulatedAudioRecording(15);
                      }}
                      className={`text-[10px] font-bold py-2 rounded-xl transition-all flex items-center justify-center gap-1 ${
                        isRecordingAudio 
                          ? 'bg-red-600 text-white animate-pulse' 
                          : 'bg-slate-900 border border-purple-500/30 text-slate-200'
                      }`}
                    >
                      <Mic className="w-3.5 h-3.5 text-amber-500" />
                      <span>{isRecordingAudio ? `REC (${audioTimer}s)` : 'START AUDIO'}</span>
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      alert("Connecting voice trunk with local Dial 112 command unit...");
                    }}
                    className="w-full bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white font-bold py-3.5 rounded-2xl text-xs uppercase shadow-md shadow-red-950"
                  >
                    📞 {t.callPolice}
                  </button>

                  <button
                    onClick={() => cancelSosAlert()}
                    className="w-full border border-red-500/40 text-red-400 bg-slate-950 hover:bg-red-950/20 font-bold py-2 rounded-2xl text-[10px] uppercase font-mono tracking-wide"
                  >
                    🛡️ {t.cancelSos}
                  </button>
                </div>

              </div>
            )}


            {/* 3. LIVE TRACKING SCREEN */}
            {activeScreen === 'live_tracking' && (
              <div className="flex-1 flex flex-col p-4 space-y-4 animate-fadeIn">
                <div className="flex justify-between items-center bg-[#1A1625] p-3 rounded-xl border border-purple-900/10">
                  <div>
                    <h3 className="text-xs font-bold text-slate-200">{t.liveTracking}</h3>
                    <p className="text-[8px] text-purple-400 uppercase font-mono">Interactive GIS Simulation</p>
                  </div>
                  <GlobeStatus />
                </div>

                {/* Map Simulator */}
                <MapSimulator 
                  onSelectLocation={handleMapLocationSelect} 
                  activeDestination={safeWalk.isActive ? safeWalk.destination : undefined}
                />

                {/* Custom Pick Indicator */}
                <div className="bg-slate-900/90 rounded-2xl p-3 border border-purple-500/20 space-y-2">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-purple-300 font-bold uppercase tracking-wider font-mono">SELECTED FOCUS POINT:</span>
                    <span className="text-[10px] font-bold text-pink-400">Hazard Score: {customHazardScore}%</span>
                  </div>
                  
                  <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-lg border border-purple-900/20">
                    <MapPin className="w-4.5 h-4.5 text-pink-500" />
                    <span className="text-[10px] font-bold text-slate-200">
                      {destNameInput || 'Tap any landmark on the vector canvas above.'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => {
                        if (!destNameInput) {
                          alert("Kindly pick a waypoint location on the canvas first.");
                          return;
                        }
                        setSafeWalk({
                          isActive: true,
                          destination: destNameInput,
                          distanceKm: Math.round(5 + Math.random() * 25) / 10,
                          etaMinutes: Math.round(4 + Math.random() * 15),
                          riskLevel: customHazardScore < 35 ? 'LOW' : customHazardScore < 65 ? 'MEDIUM' : 'HIGH',
                          timeRemaining: 600
                        });
                        setActiveScreen('safe_walk');
                      }}
                      className="w-full bg-purple-600/30 border border-purple-500/50 text-purple-200 text-[10px] font-bold py-1.5 rounded-lg hover:bg-purple-600/50 transition-colors uppercase tracking-wider"
                    >
                      🚶 LOCK IN DESTINATION
                    </button>

                    <button
                      onClick={() => {
                        alert("Safety Coordinate link shared successfully via Mock SMS network API.");
                      }}
                      className="w-full bg-slate-800 text-slate-200 hover:bg-slate-750 text-[10px] font-bold py-1.5 rounded-lg transition-colors uppercase tracking-wider"
                    >
                      🔗 SHARE LIVE TRACKS
                    </button>
                  </div>
                </div>

                <div className="text-[9.5px] text-slate-400 italic bg-purple-950/10 p-2 rounded border border-purple-950/20 text-center">
                  *Tip: Touch on police stations, underpass hazard warnings or empty junctions inside the custom map layer to analyze real-time live threat estimations instantly.
                </div>
              </div>
            )}


            {/* 4. EMERGENCY CONTACTS SCREEN */}
            {activeScreen === 'contacts' && (
              <div className="flex-1 flex flex-col p-4 space-y-4 animate-fadeIn">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xs font-bold text-slate-200">Guardians Contacts</h3>
                    <p className="text-[8px] text-purple-400 uppercase font-mono">Emergency Alert Receivers</p>
                  </div>
                  <UserPlus className="w-5 h-5 text-purple-400" />
                </div>

                {/* Form to Add or Edit contacts */}
                <form onSubmit={handleAddOrEditContact} className="bg-slate-900/95 p-3.5 rounded-2xl border border-purple-900/20 space-y-2.5">
                  <h4 className="text-[10px] font-bold text-purple-300 uppercase tracking-widest font-mono">
                    {editingContactId ? '🔧 MODIFY SECURE LINE' : '➕ ADD NEW SAFETY CONTACT'}
                  </h4>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Name"
                      value={newContactName}
                      onChange={e => setNewContactName(e.target.value)}
                      className="bg-slate-950 border border-purple-950 text-xs px-2.5 py-1.5 rounded-md focus:border-purple-500 outline-none text-slate-200"
                    />
                    <input
                      type="text"
                      placeholder="Phone Code"
                      value={newContactPhone}
                      onChange={e => setNewContactPhone(e.target.value)}
                      className="bg-slate-950 border border-purple-950 text-xs px-2.5 py-1.5 rounded-md focus:border-purple-500 outline-none text-slate-205"
                    />
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="flex-1 bg-slate-950 border border-purple-950 text-xs px-2.5 py-1.5 rounded-md focus:border-purple-500 outline-none text-slate-200"
                      placeholder="Relationship (e.g. Mentor, Father)"
                      value={newContactRelation}
                      onChange={e => setNewContactRelation(e.target.value)}
                    />
                    <button
                      type="submit"
                      className="bg-purple-600 hover:bg-purple-700 text-white px-4 text-xs font-bold rounded-md transition-colors"
                    >
                      {editingContactId ? 'Save' : 'Register'}
                    </button>
                  </div>
                  
                  {editingContactId && (
                    <button 
                      type="button" 
                      onClick={() => {
                        setEditingContactId(null);
                        setNewContactName('');
                        setNewContactPhone('');
                        setNewContactRelation('');
                      }}
                      className="text-[9px] text-red-400 underline font-mono cursor-pointer"
                    >
                      Cancel Modification
                    </button>
                  )}
                </form>

                {/* Display Lists */}
                <div className="space-y-2 flex-1 overflow-y-auto max-h-[340px]">
                  {contacts.map(c => (
                    <div key={c.id} className="bg-slate-900/60 p-3 rounded-2xl border border-purple-950/40 flex justify-between items-center">
                      <div className="flex-1 min-w-0 pr-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-slate-100 truncate block">{c.name}</span>
                          {c.isEmergency && (
                            <span className="px-1 py-0.2 bg-red-650 text-white text-[7px] font-mono rounded">
                              OFFICIAL
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 flex items-center gap-1 font-semibold">{c.relationship}</p>
                        <p className="text-[10px] font-mono text-purple-400 tracking-wide mt-0.5">{c.phone}</p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            alert(`Simulating outbound cellular safety call to line: ${c.phone}`);
                          }}
                          className="p-1.5 rounded-lg bg-emerald-900/40 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-900/60 transition-colors"
                          title="Call Securely"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </button>
                        
                        <button
                          onClick={() => {
                            alert(`Instant SOS template pre-filled for SMS dispatch: "Emergency! Shield Priya. Threat near coordinates." to ${c.phone}`);
                          }}
                          className="p-1.5 rounded-lg bg-indigo-900/40 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-900/60 transition-colors"
                          title="SMS Template Alert"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>

                        {!c.isEmergency && (
                          <>
                            <button
                              onClick={() => startEditContact(c)}
                              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
                              title="Edit"
                            >
                              ⚙️
                            </button>
                            <button
                              onClick={() => deleteContact(c.id)}
                              className="p-1.5 rounded-lg bg-rose-955/40 text-red-400 hover:bg-rose-950/60 transition-colors border border-rose-500/10"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}


            {/* 5. AI SAFETY ASSISTANT SCREEN */}
            {activeScreen === 'ai_assistant' && (
              <div className="flex-1 flex flex-col bg-[#1A1625] rounded-3xl overflow-hidden animate-fadeIn justify-between">
                
                {/* Header view */}
                <div className="p-3.5 bg-purple-900/30 border-b border-purple-500/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center border border-purple-400/40">
                      <Zap className="w-4 h-4 text-white animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-100">{t.aiAssistant}</h3>
                      <p className="text-[7.5px] text-green-400 uppercase font-mono font-bold tracking-wider">● Gemini 3.5 Active Guidance</p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setChatMessages([
                        {
                          id: `welcome_${Date.now()}`,
                          sender: 'assistant',
                          text: 'Secure buffer refreshed. Let me know your destination check status or if you need police precinct advice.',
                          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        }
                      ]);
                    }}
                    className="text-[8px] border border-purple-500/30 text-purple-300 px-1.5 py-0.5 rounded uppercase font-mono hover:bg-purple-900/30 transition-colors"
                  >
                    Clear History
                  </button>
                </div>

                {/* Messages view */}
                <div className="flex-1 p-3.5 space-y-3.5 overflow-y-auto max-h-[380px] bg-slate-950/40">
                  {chatMessages.map(msg => {
                    const isAsst = msg.sender === 'assistant';
                    return (
                      <div
                        key={msg.id}
                        className={`max-w-[85%] rounded-2xl p-2.5 text-[10.5px] leading-relaxed transition-all ${
                          isAsst 
                            ? 'bg-purple-600/10 rounded-tl-none text-slate-150 border border-purple-900/30 self-start float-left mr-8' 
                            : 'bg-indigo-600 text-white rounded-br-none self-end float-right ml-8'
                        }`}
                      >
                        <p>{msg.text}</p>
                        <span className="text-[7.5px] text-slate-400 mt-1 block tracking-tight font-mono text-right font-bold uppercase">{msg.timestamp}</span>
                      </div>
                    );
                  })}
                  
                  {isChatLoading && (
                    <div className="bg-purple-600/10 rounded-tl-none rounded-2xl p-3 border border-purple-900/30 text-[10.5px] text-purple-300 animate-pulse flex items-center gap-2 max-w-[85%]">
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce [animation-delay:0.2s]"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce [animation-delay:0.4s]"></div>
                      <span>Synthesizing localized security advice...</span>
                    </div>
                  )}
                </div>

                {/* Suggestions quick tags */}
                <div className="px-3.5 py-1 bg-slate-950 flex gap-1.5 overflow-x-auto select-none border-t border-purple-900/10">
                  {[
                    "Anxious on night path",
                    "Closest Safe Havens?",
                    "Tactical defense move",
                    "Police contact logic"
                  ].map(tag => (
                    <button
                      key={tag}
                      onClick={() => {
                        setChatInput(tag);
                      }}
                      className="text-[8.5px] bg-purple-950/40 hover:bg-purple-900/40 text-purple-300 border border-purple-500/20 rounded-md px-2 py-1 whitespace-nowrap transition-colors"
                    >
                      {tag}
                    </button>
                  ))}
                </div>

                {/* Input form */}
                <form onSubmit={sendChatMessage} className="p-2 bg-[#161320] border-t border-purple-500/10 flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder="Describe place or danger factor..."
                    className="flex-1 bg-slate-950 rounded-full border border-purple-950 text-xs px-4 py-2 text-slate-200 outline-none focus:border-purple-500"
                  />
                  <button
                    type="submit"
                    className="p-2 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:scale-105 active:scale-95 transition-all outline-none"
                    title="Send Secure advice"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>

              </div>
            )}


            {/* 6. SAFE WALK MODE SCREEN */}
            {activeScreen === 'safe_walk' && (
              <div className="flex-1 flex flex-col p-4 space-y-4 animate-fadeIn">
                <div className="flex justify-between items-center bg-[#1A1625] p-3 rounded-xl border border-purple-900/10">
                  <div>
                    <h3 className="text-xs font-bold text-slate-200">{t.safeWalk}</h3>
                    <p className="text-[8px] text-purple-400 uppercase font-mono">Live Route Guard Ticker</p>
                  </div>
                  <Compass className="w-5 h-5 text-yellow-400 animate-spin-slow" />
                </div>

                {/* Active check indicator */}
                {safeWalk.isActive ? (
                  <div className="bg-gradient-to-tr from-purple-950 to-indigo-950 border border-purple-500/40 rounded-3xl p-4 space-y-3 shadow-lg">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                        <span className="text-[10px] font-bold text-emerald-400 uppercase font-mono">ENROUTE PATROLING LIVE</span>
                      </div>
                      <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                        safeWalk.riskLevel === 'LOW' ? 'bg-emerald-500/20 text-emerald-300' :
                        safeWalk.riskLevel === 'MEDIUM' ? 'bg-amber-500/20 text-amber-300' :
                        'bg-red-500/20 text-rose-350'
                      }`}>
                        {safeWalk.riskLevel} RISK ZONE
                      </span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[9px] uppercase font-mono text-purple-400">Current Destination locked</span>
                      <p className="text-sm font-black text-slate-100">{safeWalk.destination}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 bg-slate-950/80 p-2.5 rounded-2xl border border-purple-900/15 text-center font-mono">
                      <div>
                        <span className="text-[8px] text-slate-400 uppercase">Distance</span>
                        <p className="text-xs font-bold text-indigo-300">{safeWalk.distanceKm} KM</p>
                      </div>
                      <div>
                        <span className="text-[8px] text-slate-400 uppercase">ETA Watch</span>
                        <p className="text-xs font-bold text-yellow-400">~{safeWalk.etaMinutes} Min</p>
                      </div>
                      <div>
                        <span className="text-[8px] text-slate-400 uppercase">Time limit</span>
                        <p className="text-xs font-bold text-red-400">
                          {Math.floor(safeWalk.timeRemaining / 60)}:{(safeWalk.timeRemaining % 60).toString().padStart(2, '0')}
                        </p>
                      </div>
                    </div>

                    <div className="text-[9px] text-slate-400 italic font-semibold leading-relaxed">
                      ⚠️ Warning: If the countdown ticks completely to 00:00 without reaching target point, automated alerts with GPS hashes will fire to Contacts immediately.
                    </div>

                    <div className="bg-purple-950/50 p-2 border border-purple-800/30 rounded-lg flex items-center justify-between text-[10px]">
                      <span>Contacts to notify:</span>
                      <strong className="text-purple-300">Priya Sharma & Rajesh R.</strong>
                    </div>

                    <button
                      onClick={() => {
                        setSafeWalk(prev => ({ ...prev, isActive: false }));
                        alert("Safewalk patrol terminated check-ins manually. Location broadcast halted.");
                      }}
                      className="w-full bg-slate-900 border border-purple-500/40 hover:bg-slate-800 text-slate-100 font-bold py-2 rounded-xl text-[10px] uppercase font-mono tracking-wider transition-all"
                    >
                      🛑 TERMINATE SAFE CHECK-IN
                    </button>
                  </div>
                ) : (
                  <div className="bg-slate-900/80 p-4 rounded-3xl border border-purple-950/50 space-y-3">
                    <p className="text-xs text-slate-350 leading-relaxed font-semibold">
                      Configure your path destination. We will supervise your countdown, live telemetry trails, and automatically warn contacts if you fail to reach within ETA duration.
                    </p>

                    <div className="space-y-2">
                      <label className="text-[9px] text-purple-300 font-bold uppercase font-mono">CHOOSE DESTINATION END POINT:</label>
                      <input
                        type="text"
                        value={destNameInput}
                        onChange={e => setDestNameInput(e.target.value)}
                        placeholder="e.g. Brightside All-Night Pharmacy"
                        className="w-full bg-slate-950 border border-purple-950 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-purple-550"
                      />
                    </div>

                    <div className="bg-purple-950/20 p-2.5 rounded-xl border border-purple-900/20 space-y-1 text-xs">
                      <p className="text-[9.5px] font-bold text-purple-300">PRE-MAPPED DEFAULT PRE-LOADS:</p>
                      <div className="flex flex-wrap gap-1">
                        {[
                          "City Police Station HQ",
                          "Safe Haven Community Centre",
                          "Brightside All-Night Pharmacy",
                          "Grand Central Junction Terminal"
                        ].map(loc => (
                          <button
                            key={loc}
                            onClick={() => {
                              setDestNameInput(loc);
                              setCustomHazardScore(Math.round(15 + Math.random() * 65));
                            }}
                            className="bg-slate-950 hover:bg-purple-950 text-[9px] px-2 py-1 rounded border border-purple-900/20 text-slate-300"
                          >
                            {loc.split(' ')[0]}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        if (!destNameInput) {
                          alert("Kindly key in or capture destination marker.");
                          return;
                        }
                        setSafeWalk({
                          isActive: true,
                          destination: destNameInput,
                          distanceKm: Math.round(8 + Math.random() * 20) / 10,
                          etaMinutes: 12,
                          riskLevel: customHazardScore < 30 ? 'LOW' : customHazardScore < 60 ? 'MEDIUM' : 'HIGH',
                          timeRemaining: 720
                        });
                        alert(`Starting Safe Walk patrol towards "${destNameInput}" successfully.`);
                      }}
                      className="w-full bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 text-white font-bold py-2.5 rounded-xl text-[10px] uppercase font-mono tracking-widest hover:scale-[1.01] transition-all"
                    >
                      🚀 {t.startWalk}
                    </button>
                  </div>
                )}

                {/* Extra guidance */}
                <div className="bg-slate-950 p-3 rounded-2xl border border-purple-950/40 text-center space-y-1">
                  <span className="text-[9px] text-pink-400 font-bold uppercase tracking-widest font-mono block">AUTOMATED GUARDIAN CHECKS</span>
                  <p className="text-[9px] text-slate-400 font-semibold leading-relaxed">
                    Once active, we lock-in GPS tracking logs. Contacts receive real-time SMS tracking coordinate links.
                  </p>
                </div>
              </div>
            )}


            {/* 7. SMART DANGER SCORE SCREEN */}
            {activeScreen === 'danger_score' && (
              <div className="flex-1 flex flex-col p-4 space-y-4 animate-fadeIn">
                <div className="flex justify-between items-center bg-[#1A1625] p-3 rounded-xl border border-purple-900/10">
                  <div>
                    <h3 className="text-xs font-bold text-slate-200">{t.dangerScore}</h3>
                    <p className="text-[8px] text-purple-400 uppercase font-mono">Live Hazard Estimation Meter</p>
                  </div>
                  <Activity className="w-5 h-5 text-pink-400 animate-pulse" />
                </div>

                {/* Safety Gauge Meter Container with classic geometric balance styling */}
                <div className="bg-slate-900/90 rounded-3xl p-4 border border-purple-950/45 flex flex-col items-center">
                  <span className="text-[10px] text-purple-400 uppercase tracking-wider font-mono font-bold mb-2">
                    {t.safetyMeter}
                  </span>

                  {/* HTML/CSS-driven custom Circular Safety Gauge dial */}
                  <div className="relative w-40 h-24 flex justify-center overflow-hidden">
                    {/* Semi-circular meter rim */}
                    <div className="absolute top-0 w-40 h-40 rounded-full border-[10px] border-slate-950/70"></div>
                    
                    {/* Active dynamic threat segment arcs */}
                    <div className={`absolute top-0 w-40 h-4s rounded-full border-[12px] border-transparent border-t-purple-500/20 border-l-purple-500/20 rounded-t-full transition-all duration-300`}></div>
                    
                    {/* Gauge needle indicator representing danger level */}
                    <div 
                      className="absolute bottom-0 w-1.5 h-16 origin-bottom -translate-x-1/2 bg-gradient-to-t from-[#c084fc] to-[#e11d48] transition-transform duration-500"
                      style={{ 
                        transform: `rotate(${-90 + (calculatedDangerScore * 1.8)}deg)` 
                      }}
                    ></div>

                    <div className="absolute bottom-0 inset-x-0 text-center">
                      <span className="text-xs text-purple-400 font-mono">RISK</span>
                      <h4 className="text-2xl font-black text-white">{calculatedDangerScore}%</h4>
                    </div>
                  </div>

                  <p className="text-[10.5px] tracking-wide font-semibold mt-3 text-center text-slate-250">
                    {calculatedDangerScore < 30 ? `🟢 ${t.riskLow}` : calculatedDangerScore < 60 ? `🟡 ${t.riskMedium}` : `🔴 ${t.riskHigh}`}
                  </p>
                </div>

                {/* Live Variables Adjuster HUD to test calculations */}
                <div className="bg-slate-900/40 p-3 rounded-2xl border border-purple-950/40 space-y-2">
                  <span className="text-[9px] text-pink-400 font-bold uppercase font-mono block">DYNAMIC HAZARD MODIFIERS:</span>
                  
                  <div className="space-y-1">
                    <div className="flex justify-between text-[9px] text-slate-350">
                      <span>{t.timeBasedRisk}</span>
                      <strong className="text-purple-300">{timeRiskMultiplier}%</strong>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="90"
                      value={timeRiskMultiplier}
                      onChange={e => setTimeRiskMultiplier(Number(e.target.value))}
                      className="w-full accent-purple-500 bg-slate-950 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[9px] text-slate-350">
                      <span>{t.crowdDensity}</span>
                      <strong className="text-purple-300">{densityRiskMultiplier}%</strong>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="90"
                      value={densityRiskMultiplier}
                      onChange={e => setDensityRiskMultiplier(Number(e.target.value))}
                      className="w-full accent-purple-500 bg-slate-950 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Suggested Safe locations list based on state */}
                <div className="space-y-2">
                  <p className="text-[10px] text-purple-350 font-bold uppercase tracking-wider font-mono">{t.nearbySafeHavens}:</p>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-slate-950 p-2 rounded-xl border border-emerald-500/20 text-left">
                      <span className="text-[8px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.2 rounded font-mono font-bold">112 COPS</span>
                      <h4 className="text-[10px] font-bold text-slate-205 mt-1">Police Booth Sect-10</h4>
                      <p className="text-[8.5px] text-slate-400">120m away • Active patrol</p>
                    </div>

                    <div className="bg-slate-950 p-2 rounded-xl border border-purple-500/20 text-left">
                      <span className="text-[8px] bg-purple-500/20 text-purple-300 px-1.5 py-0.2 rounded font-mono font-bold">SAFE SPACE</span>
                      <h4 className="text-[10px] font-bold text-slate-205 mt-1">Brightside Apothecary</h4>
                      <p className="text-[8.5px] text-slate-400">220m • 24Hrs Open</p>
                    </div>
                  </div>
                </div>
              </div>
            )}


            {/* 8. OFFLINE EMERGENCY MODE */}
            {activeScreen === 'offline_mode' && (
              <div className="flex-1 flex flex-col p-4 space-y-4 animate-fadeIn">
                <div className="flex justify-between items-center bg-[#1A1625] p-3 rounded-xl border border-purple-900/10">
                  <div>
                    <h3 className="text-xs font-bold text-slate-200">{t.offlineMode}</h3>
                    <p className="text-[8px] text-purple-400 uppercase font-mono">No network emergency utility hub</p>
                  </div>
                  <div className={`p-1 rounded font-mono text-[8px] font-bold tracking-widest ${
                    isOnline ? 'bg-indigo-900/40 text-purple-300 border border-purple-500/20' : 'bg-amber-900/40 text-amber-300 border border-amber-500/20'
                  }`}>
                    {isOnline ? 'ONLINE' : 'MOCK OFFLINE'}
                  </div>
                </div>

                <div className="bg-slate-900/40 p-3 rounded-2xl border border-purple-950/40 space-y-3">
                  <p className="text-xs text-slate-350 font-semibold leading-relaxed">
                    Designed to alert surroundings & pre-fire emergency messaging when mobile internet signals drop entirely.
                  </p>

                  <div className="grid grid-cols-2 gap-2.5">
                    {/* SMS SOS Broadcast button */}
                    <button
                      onClick={() => {
                        alert(t.smsSent);
                      }}
                      className="bg-indigo-650 hover:bg-indigo-700 p-3 rounded-2xl flex flex-col items-center justify-center text-center gap-1.5 transition-all outline-none"
                    >
                      <MessageSquare className="w-6 h-6 text-white" />
                      <span className="text-[9.5px] font-bold text-white uppercase tracking-wider">SMS BROADCAST</span>
                    </button>

                    {/* Direct Local Dial */}
                    <button
                      onClick={() => {
                        alert("Triggering device mobile call command desk: dialing national unit 112");
                      }}
                      className="bg-red-650 hover:bg-red-700 p-3 rounded-2xl flex flex-col items-center justify-center text-center gap-1.5 transition-all outline-none"
                    >
                      <Phone className="w-6 h-6 text-white" />
                      <span className="text-[9.5px] font-bold text-white uppercase tracking-wider">DIAL COPS 112</span>
                    </button>
                  </div>
                </div>

                {/* Alarm and Loud Siren Switcher */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => toggleSirenTone()}
                    className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center transition-all ${
                      sirenPlaying 
                        ? 'bg-red-600/20 border-red-500 text-red-300 animate-pulse' 
                        : 'bg-slate-900 border-purple-950 text-slate-300 hover:bg-slate-850'
                    }`}
                  >
                    <Volume2 className={`w-5 h-5 ${sirenPlaying ? 'animate-bounce text-red-500' : 'text-slate-400'}`} />
                    <span className="text-[9.5px] font-bold uppercase tracking-wider mt-1.5">{t.loudAlarm}</span>
                    <span className="text-[8px] font-mono text-purple-400 block mt-0.5">{sirenPlaying ? 'ALARM BLASTING' : 'TAP RANGE SIREN'}</span>
                  </button>

                  <button
                    onClick={() => {
                      if (strobePlaying) {
                        clearInterval(flashlightTimer);
                        setStrobePlaying(false);
                      } else {
                        // Blink strobe interval representation
                        let state = false;
                        const tId = setInterval(() => {
                          state = !state;
                          setStrobePlaying(state);
                        }, 250);
                        setFlashlightTimer(tId);
                        setStrobePlaying(true);
                      }
                    }}
                    className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center transition-all ${
                      strobePlaying 
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300' 
                        : 'bg-slate-900 border-purple-950 text-slate-300 hover:bg-slate-850'
                    }`}
                  >
                    <Zap className={`w-5 h-5 ${strobePlaying ? 'text-amber-400 animate-spin-slow' : 'text-slate-400'}`} />
                    <span className="text-[9.5px] font-bold uppercase tracking-wider mt-1.5">{t.flashlightSos}</span>
                    <span className="text-[8px] font-mono text-purple-400 block mt-0.5">{strobePlaying ? 'STROBE PULSING' : 'STROBE ON'}</span>
                  </button>
                </div>

                {strobePlaying && (
                  <div className="h-6 w-full rounded bg-amber-400 animate-flashStrobe text-center text-slate-950 text-[10px] font-black tracking-widest flex items-center justify-center select-none">
                    ⚡ FLASHLIGHT SOS STROBE FLASHING ⚡
                  </div>
                )}
              </div>
            )}


            {/* 9. VIDEO EVIDENCE CAPTURE SCREEN */}
            {activeScreen === 'video_capture' && (
              <div className="flex-1 flex flex-col p-4 space-y-4 animate-fadeIn">
                <div className="flex justify-between items-center bg-[#1A1625] p-3 rounded-xl border border-purple-900/10">
                  <div>
                    <h3 className="text-xs font-bold text-slate-205">{t.cameraEvidence}</h3>
                    <p className="text-[8px] text-purple-400 uppercase font-mono">Encrypted Evidence Captures</p>
                  </div>
                  <Video className="w-5 h-5 text-cyan-400" />
                </div>

                {/* Simulated Lens Viewfinder viewport frame background representation */}
                <div className="relative h-64 w-full rounded-2xl bg-neutral-900 border border-purple-500/20 overflow-hidden flex flex-col justify-between p-3">
                  
                  {/* Subtle retro camera scan line overlay */}
                  <div className="absolute inset-0 bg-linear-gradient-[rgba(18,18,18,0)_95%,rgba(0,0,0,0.5)_5%] [background-size:100%_12px] opacity-10 pointer-events-none"></div>

                  <div className="flex justify-between items-center text-[9px] font-mono bg-slate-950/80 px-2 py-1 rounded backdrop-blur">
                    <span className="text-pink-400 flex items-center gap-1 text-[8px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-ping"></span>
                      REC 1080P
                    </span>
                    <span className="text-purple-300">FPS 30 // SHA-ENC</span>
                  </div>

                  {/* Aesthetic grid markers */}
                  <div className="absolute inset-x-8 top-12 bottom-12 border border-slate-500/10 pointer-events-none">
                    <div className="absolute left-1/2 top-0 h-full w-px bg-slate-500/5"></div>
                    <div className="absolute top-1/2 left-0 w-full h-px bg-slate-500/5"></div>
                  </div>

                  {/* Lens simulator graphics background placeholder */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                    <div className="w-32 h-32 rounded-full border border-purple-400 flex items-center justify-center">
                      <div className="w-16 h-16 rounded-full border-2 border-purple-400/45"></div>
                    </div>
                  </div>

                  <div className="mt-auto flex justify-between items-center text-[9px] font-mono bg-slate-950/80 px-2 py-1 rounded backdrop-blur">
                    <span className="text-slate-350">AUTO EXPOSURE LOCK</span>
                    <span className="text-slate-350">AUDIO: ON</span>
                  </div>
                </div>

                {/* Secure Trigger Controls */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => {
                      capturePhotoLog();
                    }}
                    className="bg-slate-900 border border-purple-500/30 hover:bg-slate-850 p-3 rounded-2xl flex flex-col items-center justify-center text-center gap-1 transition-all"
                  >
                    <Camera className="w-5 h-5 text-cyan-400" />
                    <span className="text-[10px] font-bold text-slate-200 uppercase tracking-wide">TAP SHUTTER</span>
                    <span className="text-[8px] font-mono text-purple-400 block font-semibold">PHOTO EVIDENCE</span>
                  </button>

                  <button
                    onClick={() => {
                      // Trigger mock video capturing
                      alert("Secured backup video sequence initialized. Captured bytes piped instantly into encrypted Vault filesystem.");
                      // auto add log
                      const newVideo: EvidenceLog = {
                        id: `video_${Date.now()}`,
                        type: 'video',
                        timestamp: new Date().toISOString().replace('T',' ').substring(0,19),
                        duration: '0:14m',
                        notes: 'Video evidence clip encoded completely.'
                      };
                      saveEvidenceToStorage([newVideo, ...evidenceLogs]);
                    }}
                    className="bg-slate-900 border border-purple-500/30 hover:bg-slate-850 p-3 rounded-2xl flex flex-col items-center justify-center text-center gap-1 transition-all"
                  >
                    <Video className="w-5 h-5 text-red-500" />
                    <span className="text-[10px] font-bold text-slate-205 uppercase tracking-wide">RECORD VIDEO</span>
                    <span className="text-[8px] font-mono text-purple-400 block font-semibold font-mono">15s CLIP OVERWRITE</span>
                  </button>
                </div>

                <div className="bg-purple-950/20 p-2.5 rounded-xl border border-purple-900/20 text-center">
                  <span className="text-[8.5px] text-purple-300 font-bold uppercase tracking-wider font-mono block">CLOUD PROTECTED ARCHIVE</span>
                  <p className="text-[8.5px] text-slate-400">All feeds write directly to local sandboxed memory blocks and upload sequentially.</p>
                </div>
              </div>
            )}


            {/* 10. EVIDENCE VAULT SCREEN */}
            {activeScreen === 'evidence_vault' && (
              <div className="flex-1 flex flex-col p-4 space-y-4 animate-fadeIn">
                <div className="flex justify-between items-center bg-[#1A1625] p-3 rounded-xl border border-purple-900/10">
                  <div>
                    <h3 className="text-xs font-bold text-slate-205">{t.evidenceVault}</h3>
                    <p className="text-[8px] text-purple-400 uppercase font-mono">Secure Cryptography Hub</p>
                  </div>
                  <FolderOpen className="w-5 h-5 text-teal-400" />
                </div>

                <div className="flex justify-between items-center text-[10px] text-purple-30s font-mono bg-purple-950/25 px-3 py-1.5 rounded-xl border border-purple-900/15">
                  <span>TOTAL ARCHIVES: <strong>{evidenceLogs.length}</strong></span>
                  <span>CIPHER: SHA-256 (MOCK)</span>
                </div>

                {/* Logs lists */}
                <div className="space-y-3 flex-1 overflow-y-auto max-h-[380px]">
                  {evidenceLogs.length === 0 ? (
                    <div className="text-center py-10 text-slate-500 text-xs">
                      No active security logs found. Use cameras or recording modes to capture parameters.
                    </div>
                  ) : (
                    evidenceLogs.map(log => {
                      return (
                        <div key={log.id} className="bg-slate-900/80 p-3 rounded-2xl border border-purple-955/40 space-y-2 text-left">
                          <div className="flex justify-between items-center">
                            <span className="text-[8.5px] font-mono px-2 py-0.5 rounded-full font-bold uppercase bg-purple-950/60 text-purple-300 border border-purple-500/20 flex items-center gap-1">
                              {log.type === 'location' ? '📍 MAP CHECK' : log.type === 'audio' ? '🎙️ VOICE MIC' : log.type === 'photo' ? '🖼️ SNAPSHOT' : '🎥 VIDEO FEED'}
                            </span>
                            <span className="text-[8px] font-mono text-slate-400">{log.timestamp}</span>
                          </div>

                          <div className="text-[10.5px] text-slate-200">
                            {log.notes}
                            {log.duration && <span className="text-purple-400 font-mono font-bold ml-1 text-[9px]">({log.duration} duration)</span>}
                            {log.location && <p className="text-[9px] font-mono text-indigo-300 mt-1">📌 {log.location.address}</p>}
                          </div>

                          {log.dataUrl && (
                            <div className="rounded-xl overflow-hidden mt-1 max-w-[120px] max-h-[80px] border border-purple-900/30">
                              <img src={log.dataUrl} alt="evidence" className="w-full h-full object-cover" />
                            </div>
                          )}

                          <div className="flex gap-2 justify-end pt-1 border-t border-purple-900/10">
                            <button
                              onClick={() => {
                                alert(`Opening localized tamper-proof signature key check for log index ID: ${log.id}`);
                              }}
                              className="text-[9px] text-purple-300 hover:underline font-mono"
                            >
                              Verify Signature (SHA256)
                            </button>
                            <button
                              onClick={() => {
                                if (confirm("Do you want to permanently erase this evidence from disk?")) {
                                  const filtered = evidenceLogs.filter(e => e.id !== log.id);
                                  saveEvidenceToStorage(filtered);
                                }
                              }}
                              className="text-[9px] text-rose-455 hover:underline font-mono text-rose-400"
                            >
                              Erase
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <button
                  onClick={() => {
                    const confirmDump = confirm("Dump all sandbox logs into system log output?");
                    if (confirmDump) {
                      console.log("SURAKSHA SHIELD SECURE EXPORT: ", evidenceLogs);
                      alert("Decrypted stream successfully exported to browser development console.");
                    }
                  }}
                  className="w-full bg-slate-900 hover:bg-slate-850 text-purple-400 py-1.5 rounded-xl text-[9px] font-bold uppercase tracking-widest font-mono border border-purple-900/30"
                >
                  📥 EXPORT COPIES FOR COPS
                </button>
              </div>
            )}


            {/* 11. HIDDEN VOICE SOS SCREEN */}
            {activeScreen === 'hidden_voice' && (
              <div className="flex-1 flex flex-col p-4 space-y-4 animate-fadeIn">
                <div className="flex justify-between items-center bg-[#1A1625] p-3 rounded-xl border border-purple-900/10">
                  <div>
                    <h3 className="text-xs font-bold text-slate-205">{t.hiddenVoice}</h3>
                    <p className="text-[8px] text-purple-400 uppercase font-mono">Silent Microphone Sentinel</p>
                  </div>
                  <Mic className={`w-5 h-5 ${isSpeechActive ? 'text-red-500 animate-pulse' : 'text-purple-400'}`} />
                </div>

                <div className="bg-slate-900/40 p-3.5 rounded-2xl border border-purple-950/40 space-y-2.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-purple-300 font-bold uppercase font-mono">Sentinel Microphone state</span>
                    <button
                      onClick={() => setIsSpeechActive(!isSpeechActive)}
                      className={`px-3 py-1 text-[9px] font-bold rounded-lg uppercase transition-all ${
                        isSpeechActive 
                          ? 'bg-red-600 text-white animate-pulse' 
                          : 'bg-slate-950 text-slate-400 border border-purple-900/30'
                      }`}
                    >
                      {isSpeechActive ? 'MIC ON (ACTIVE)' : 'ACTIVATE MIC'}
                    </button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-400 font-bold uppercase font-mono block">Secret Voice Keyword:</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={voiceKeyword}
                        onChange={e => setVoiceKeyword(e.target.value)}
                        placeholder="HELP ME NOW"
                        className="flex-1 bg-slate-950 border border-purple-950 text-xs px-2.5 py-1.5 rounded focus:border-purple-500 outline-none text-slate-200 uppercase font-mono"
                      />
                    </div>
                  </div>
                  <p className="text-[9px] text-slate-400 leading-relaxed font-semibold">
                    *Verbal prompt triggers automatic speed-of-light SOS dispatch in the background without needing physical screen touch actions.
                  </p>
                </div>

                {/* Speech Activity logs logs */}
                <div className="space-y-1 rounded-2xl bg-black/90 p-3 border border-purple-900/30 font-mono text-[9.5px]">
                  <span className="text-[8.5px] text-pink-400 uppercase font-bold tracking-wider block border-b border-purple-900/20 pb-1 mb-1">
                    Live SENTINEL Logs Desk
                  </span>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {speechLogs.map((log, idx) => (
                      <div key={idx} className="text-slate-350 select-none">
                        <span className="text-purple-400 font-bold mr-1">&gt;</span>
                        {log}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="text-[9px] text-center text-slate-400 italic">
                  *Tip keys: "BACHAO" or "HELP ME NOW" acts as universal triggers while this custom microphone sentinel mode operates.
                </div>
              </div>
            )}


            {/* 12. LANGUAGE SETTINGS SCREEN */}
            {activeScreen === 'languages' && (
              <div className="flex-1 flex flex-col p-4 space-y-4 animate-fadeIn">
                <div className="flex justify-between items-center bg-[#1A1625] p-3 rounded-xl border border-purple-900/10">
                  <div>
                    <h3 className="text-xs font-bold text-slate-205">{t.languageSetting}</h3>
                    <p className="text-[8px] text-purple-400 uppercase font-mono">Dynamic translations system</p>
                  </div>
                  <Languages className="w-5 h-5 text-purple-400" />
                </div>

                <div className="bg-slate-900/40 p-4 rounded-3xl border border-purple-950/50 space-y-3">
                  <p className="text-xs text-slate-350 leading-relaxed font-semibold">
                    Select your custom mother-tongue. The whole application labels, emergency panic alerts, sire messages and offline template indicators adapts instantly.
                  </p>

                  <div className="space-y-2">
                    {[
                      { code: 'en', native: 'English', region: 'Global Unified' },
                      { code: 'hi', native: 'हिन्दी', region: 'Hindi (India Office)' },
                      { code: 'mr', native: 'मराठी', region: 'Maharashtra State' },
                      { code: 'gu', native: 'ગુજરાતી', region: 'Gujarat Division' },
                      { code: 'ta', native: 'தமிழ்', region: 'Tamil Nadu Line' },
                      { code: 'te', native: 'తెలుగు', region: 'Andhra / Telangana' },
                      { code: 'kn', native: 'ಕನ್ನಡ', region: 'Karnataka Post' }
                    ].map(lang => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setCurrentLanguage(lang.code as AppLanguage);
                          alert(`Application language successfully calibrated to standard ${lang.native}.`);
                        }}
                        className={`w-full p-2.5 rounded-2xl text-left border flex items-center justify-between transition-colors ${
                          currentLanguage === lang.code 
                            ? 'bg-purple-600/20 border-purple-500/80 text-purple-200 font-bold' 
                            : 'bg-slate-950 border-purple-950 text-slate-350 hover:bg-slate-900'
                        }`}
                      >
                        <div>
                          <h4 className="text-xs font-bold leading-none">{lang.native}</h4>
                          <span className="text-[8px] text-purple-400 font-mono uppercase mt-1 block tracking-wider">{lang.region}</span>
                        </div>
                        {currentLanguage === lang.code && (
                          <div className="w-2 h-2 rounded-full bg-purple-400 animate-pulse"></div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setActiveScreen('home')}
                  className="w-full bg-purple-600 text-white font-bold py-2 rounded-xl text-xs uppercase"
                >
                  Return to Home Desk
                </button>
              </div>
            )}

          </MobileFrame>

        </div>

      </div>

      {/* Modern High contrast Geometric footer conforming to requested styles */}
      <footer className="mt-8 px-10 py-5 flex flex-col sm:flex-row justify-between items-center bg-[#161320] text-[10px] text-purple-400/60 uppercase tracking-[0.2em] border-t border-purple-900/20 gap-3">
        <div className="flex gap-6 flex-wrap justify-center">
          <span>Real-time GPS: Active</span>
          <span>Firebase Auth: Bound</span>
          <span>Google Maps API: Sandbox V3</span>
          <span>Microphone Trigger: Live</span>
        </div>
        <div className="flex gap-4">
          <span className="text-purple-300">Suraksha Shield Ecosystem v2.4</span>
          <span>&copy; 2026 SURAKSHA SHIELD LABS</span>
        </div>
      </footer>

    </div>
  );
}

// Subordinate dynamic indicators
function GlobeStatus() {
  return (
    <div className="flex items-center gap-1.5 text-[9px] font-mono text-emerald-400 font-medium bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20">
      <CircleDot className="w-2.5 h-2.5 text-emerald-400 animate-pulse" />
      <span>SATELLITE POSITION LOCKED</span>
    </div>
  );
}
