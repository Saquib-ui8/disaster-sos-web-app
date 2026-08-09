import { useState } from 'react';
import {
  HeartPulse,
  Flame,
  Waves,
  Construction,
  CircleAlert,
  MapPin,
  Users,
  Clock,
  Phone,
  Trash2,
  CheckCircle2,
  Radio,
  Navigation,
  AlertTriangle,
} from 'lucide-react';
import type { SosAlert, AlertStatus } from '@/lib/supabase';
import { timeAgo } from '@/lib/utils';

const ICON_MAP: Record<string, typeof HeartPulse> = {
  'heart-pulse': HeartPulse,
  flame: Flame,
  waves: Waves,
  construction: Construction,
  'circle-alert': CircleAlert,
};

const TYPE_META: Record<
  string,
  { color: string; bg: string; border: string; text: string }
> = {
  medical: { color: '#ef4444', bg: 'bg-rose-500/15', border: 'border-rose-500/30', text: 'text-rose-300' },
  fire: { color: '#f97316', bg: 'bg-orange-500/15', border: 'border-orange-500/30', text: 'text-orange-300' },
  flood: { color: '#3b82f6', bg: 'bg-blue-500/15', border: 'border-blue-500/30', text: 'text-blue-300' },
  trapped: { color: '#eab308', bg: 'bg-yellow-500/15', border: 'border-yellow-500/30', text: 'text-yellow-300' },
  other: { color: '#8b5cf6', bg: 'bg-violet-500/15', border: 'border-violet-500/30', text: 'text-violet-300' },
};

const TYPE_ICONS: Record<string, string> = {
  medical: 'heart-pulse',
  fire: 'flame',
  flood: 'waves',
  trapped: 'construction',
  other: 'circle-alert',
};

const STATUS_META: Record<
  AlertStatus,
  { label: string; dot: string; text: string; bg: string; border: string; blink?: boolean }
> = {
  active: { label: 'Active', dot: 'bg-red-500', text: 'text-red-300', bg: 'bg-red-500/10', border: 'border-red-500/30', blink: true },
  responding: { label: 'Responding', dot: 'bg-amber-500', text: 'text-amber-300', bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
  resolved: { label: 'Resolved', dot: 'bg-teal-500', text: 'text-teal-300', bg: 'bg-teal-500/10', border: 'border-teal-500/30' },
};

interface Props {
  alerts: SosAlert[];
  loading: boolean;
  onStatusChange: (id: string, status: AlertStatus) => void;
  onDelete: (id: string) => void;
}

export default function AlertFeed({ alerts, loading, onStatusChange, onDelete }: Props) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-500">
        <div className="h-8 w-8 rounded-full border-2 border-teal-500/20 border-t-teal-400 animate-spin mb-3" />
        <p className="text-sm">Loading live alerts…</p>
      </div>
    );
  }

  if (alerts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-500/10 border border-teal-500/20 mb-4">
          <Radio className="h-8 w-8 text-teal-400" />
        </div>
        <h3 className="text-base font-semibold text-slate-300">No active alerts</h3>
        <p className="mt-1 text-sm text-slate-500 max-w-xs">
          When someone sends an SOS, it will appear here in real time across all
          connected devices.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {alerts.map((alert) => (
        <AlertCard
          key={alert.id}
          alert={alert}
          onStatusChange={onStatusChange}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

function AlertCard({
  alert,
  onStatusChange,
  onDelete,
}: {
  alert: SosAlert;
  onStatusChange: (id: string, status: AlertStatus) => void;
  onDelete: (id: string) => void;
}) {
  const meta = TYPE_META[alert.emergency_type] || TYPE_META.other;
  const Icon = ICON_MAP[TYPE_ICONS[alert.emergency_type] || 'circle-alert'];
  const status = STATUS_META[alert.status];
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const cycleStatus = () => {
    const next: AlertStatus =
      alert.status === 'active'
        ? 'responding'
        : alert.status === 'responding'
        ? 'resolved'
        : 'active';
    onStatusChange(alert.id, next);
  };

  return (
    <div
      className={`slide-in rounded-xl border ${status.border} bg-gradient-to-br from-[#0a1f26]/60 to-[#061318]/60 backdrop-blur overflow-hidden transition-all hover:from-[#0a1f26]/80 hover:to-[#061318]/80`}
    >
      <div className="h-1" style={{ backgroundColor: meta.color }} />

      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${meta.bg} border ${meta.border}`}
          >
            <Icon className="h-5 w-5" style={{ color: meta.color }} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-white">{alert.reporter_name}</span>
              <span className="text-xs font-mono text-slate-500">
                {alert.alert_code}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${status.bg} ${status.text} border ${status.border} ${status.blink ? 'blink' : ''}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                {status.label}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {alert.people_count} {alert.people_count === 1 ? 'person' : 'people'}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                <span className="truncate max-w-[200px]">{alert.location}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Phone className="h-3.5 w-3.5" />
                {alert.phone}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {timeAgo(alert.created_at)}
              </span>
            </div>

            <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
              {alert.description}
            </p>

            {alert.latitude !== null && alert.longitude !== null && (
              <a
                href={`https://www.openstreetmap.org/?mlat=${alert.latitude}&mlon=${alert.longitude}#map=16/${alert.latitude}/${alert.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300 transition"
              >
                <Navigation className="h-3.5 w-3.5" />
                View on map
              </a>
            )}

            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={cycleStatus}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition"
              >
                {alert.status === 'resolved' ? (
                  <>
                    <AlertTriangle className="h-3.5 w-3.5" /> Reactivate
                  </>
                ) : alert.status === 'responding' ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Mark Resolved
                  </>
                ) : (
                  <>
                    <Radio className="h-3.5 w-3.5" /> Mark Responding
                  </>
                )}
              </button>

              {confirmingDelete ? (
                <div className="inline-flex items-center gap-1">
                  <button
                    onClick={() => onDelete(alert.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/15 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/25 transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Confirm
                  </button>
                  <button
                    onClick={() => setConfirmingDelete(false)}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10 transition"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-red-300 hover:border-red-500/30 transition"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
