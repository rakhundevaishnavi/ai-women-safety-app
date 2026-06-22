export interface Contact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isEmergency: boolean;
}

export type EvidenceType = 'audio' | 'video' | 'photo' | 'location';

export interface EvidenceLog {
  id: string;
  type: EvidenceType;
  timestamp: string;
  dataUrl?: string; // base64 or objectUrl
  duration?: string; // for audio/video
  location?: {
    lat: number;
    lng: number;
    address: string;
  };
  notes?: string;
}

export type AppLanguage = 'en' | 'hi' | 'mr' | 'gu' | 'ta' | 'te' | 'kn';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface SafeWalkState {
  isActive: boolean;
  destination: string;
  distanceKm: number;
  etaMinutes: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  timeRemaining: number; // in seconds
}
