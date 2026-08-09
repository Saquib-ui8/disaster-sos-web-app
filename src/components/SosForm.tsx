import { useState, useEffect } from 'react';
import {
  HeartPulse,
  Flame,
  Waves,
  Construction,
  CircleAlert,
  MapPin,
  LocateFixed,
  X,
  Users,
  Phone,
  User,
  Loader2,
  Send,
} from 'lucide-react';
import { supabase, EMERGENCY_TYPES, type EmergencyType } from '@/lib/supabase';
import { generateAlertCode } from '@/lib/utils';

const ICON_MAP: Record<string, typeof HeartPulse> = {
  'heart-pulse': HeartPulse,
  flame: Flame,
  waves: Waves,
  construction: Construction,
  'circle-alert': CircleAlert,
};

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmitted: () => void;
}

export default function SosForm({ open, onClose, onSubmitted }: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [peopleCount, setPeopleCount] = useState(1);
  const [emergencyType, setEmergencyType] = useState<EmergencyType>('medical');
  const [location, setLocation] = useState('');
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [description, setDescription] = useState('');
  const [geoLoading, setGeoLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) setError(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  const useGps = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setGeoLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setLat(latitude);
        setLng(longitude);
        setLocation(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        setGeoLoading(false);
      },
      (err) => {
        let msg = 'Could not get your location.';
        if (err.code === err.PERMISSION_DENIED)
          msg = 'Location permission denied. Enter your location manually.';
        else if (err.code === err.TIMEOUT) msg = 'Location request timed out.';
        setError(msg);
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !phone.trim() || !location.trim() || !description.trim()) {
      setError('Please fill in all required fields.');
      return;
    }
    setSubmitting(true);
    const alertCode = generateAlertCode();
    const { error: insertError } = await supabase.from('sos_alerts').insert({
      alert_code: alertCode,
      reporter_name: name.trim(),
      phone: phone.trim(),
      people_count: peopleCount,
      emergency_type: emergencyType,
      location: location.trim(),
      latitude: lat,
      longitude: lng,
      description: description.trim(),
      status: 'active',
    });
    setSubmitting(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setName('');
    setPhone('');
    setPeopleCount(1);
    setEmergencyType('medical');
    setLocation('');
    setLat(null);
    setLng(null);
    setDescription('');
    onSubmitted();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm p-0 sm:items-center sm:p-4 fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto scrollbar-thin bg-[#0a1f26] border border-white/10 rounded-t-2xl sm:rounded-2xl shadow-2xl scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-[#0a1f26]/95 backdrop-blur border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/15 border border-teal-500/30">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full rounded-full bg-teal-500 blink" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-teal-500" />
              </span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Send SOS Alert</h2>
              <p className="text-xs text-slate-400">
                Your alert will be visible to responders instantly.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:text-white hover:bg-white/10 transition"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 py-5 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              Emergency Type
            </label>
            <div className="grid grid-cols-5 gap-2">
              {EMERGENCY_TYPES.map((t) => {
                const Icon = ICON_MAP[t.icon];
                const selected = emergencyType === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setEmergencyType(t.value)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 transition-all ${
                      selected
                        ? `border-white/30 bg-white/10 ring-2 ${t.ring} scale-[1.03]`
                        : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                    }`}
                  >
                    <Icon
                      className="h-6 w-6"
                      style={{ color: selected ? t.color : '#94a3b8' }}
                    />
                    <span
                      className={`text-[11px] font-medium ${
                        selected ? 'text-white' : 'text-slate-400'
                      }`}
                    >
                      {t.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Your Name" icon={<User className="h-4 w-4" />}>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="input"
              />
            </Field>
            <Field label="Phone Number" icon={<Phone className="h-4 w-4" />}>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555 0100"
                inputMode="tel"
                className="input"
              />
            </Field>
          </div>

          <Field label="Number of People Affected" icon={<Users className="h-4 w-4" />}>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPeopleCount((n) => Math.max(1, n - 1))}
                className="h-10 w-10 shrink-0 rounded-lg bg-white/5 border border-white/10 text-white text-lg font-bold hover:bg-white/10 transition"
              >
                −
              </button>
              <div className="flex-1 text-center text-xl font-bold text-white tabular-nums">
                {peopleCount}
              </div>
              <button
                type="button"
                onClick={() => setPeopleCount((n) => Math.min(999, n + 1))}
                className="h-10 w-10 shrink-0 rounded-lg bg-white/5 border border-white/10 text-white text-lg font-bold hover:bg-white/10 transition"
              >
                +
              </button>
            </div>
          </Field>

          <Field label="Location" icon={<MapPin className="h-4 w-4" />}>
            <div className="flex gap-2">
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Street, city, or landmark"
                className="input flex-1"
              />
              <button
                type="button"
                onClick={useGps}
                disabled={geoLoading}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-sky-500/15 border border-sky-500/30 px-3 text-sm font-medium text-sky-300 hover:bg-sky-500/25 transition disabled:opacity-50"
              >
                {geoLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LocateFixed className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">GPS</span>
              </button>
            </div>
            {lat !== null && (
              <p className="mt-1.5 text-xs text-sky-400/80">
                GPS captured: {lat.toFixed(4)}, {lng?.toFixed(4)}
              </p>
            )}
          </Field>

          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Describe the situation — injuries, hazards, access routes, what help is needed…"
              className="input resize-none"
            />
          </div>

          {error && (
            <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-white/10 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-[2] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-teal-500 to-cyan-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-teal-500/30 hover:from-teal-400 hover:to-cyan-500 transition disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" /> Send SOS
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-300 mb-2">
        <span className="text-slate-500">{icon}</span>
        {label}
      </label>
      {children}
    </div>
  );
}
