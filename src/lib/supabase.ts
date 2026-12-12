import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: { params: { eventsPerSecond: 10 } },
});

export type EmergencyType = 'medical' | 'fire' | 'flood' | 'trapped' | 'other';
export type AlertStatus = 'active' | 'responding' | 'resolved';

export interface SosAlert {
  id: string;
  alert_code: string;
  reporter_name: string;
  phone: string;
  people_count: number;
  emergency_type: EmergencyType;
  location: string;
  latitude: number | null;
  longitude: number | null;
  description: string;
  status: AlertStatus;
  responder_notes: string | null;
  created_at: string;
  updated_at: string;
}

export const EMERGENCY_TYPES: {
  value: EmergencyType;
  label: string;
  icon: string;
  color: string;
  ring: string;
  bg: string;
  text: string;
}[] = [
  {
    value: 'medical',
    label: 'Medical',
    icon: 'heart-pulse',
    color: '#ef4444',
    ring: 'ring-rose-500',
    bg: 'bg-rose-500',
    text: 'text-rose-400',
  },
  {
    value: 'fire',
    label: 'Fire',
    icon: 'flame',
    color: '#f97316',
    ring: 'ring-orange-500',
    bg: 'bg-orange-500',
    text: 'text-orange-400',
  },
  {
    value: 'flood',
    label: 'Flood',
    icon: 'waves',
    color: '#3b82f6',
    ring: 'ring-blue-500',
    bg: 'bg-blue-500',
    text: 'text-blue-400',
  },
  {
    value: 'trapped',
    label: 'Trapped',
    icon: 'construction',
    color: '#eab308',
    ring: 'ring-yellow-500',
    bg: 'bg-yellow-500',
    text: 'text-yellow-400',
  },
  {
    value: 'other',
    label: 'Other',
    icon: 'circle-alert',
    color: '#8b5cf6',
    ring: 'ring-violet-500',
    bg: 'bg-violet-500',
    text: 'text-violet-400',
  },
];
