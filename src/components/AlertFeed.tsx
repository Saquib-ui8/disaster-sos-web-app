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
  Lock,
  Share2,
  StickyNote,
  X,
  Loader2,
} from 'lucide-react';
import { useState } from 'react';
import type { SosAlert, AlertStatus } from '@/lib/supabase';
import { timeAgo } from '@/lib/utils';
import { adminSetStatus, adminDeleteAlert } from '@/lib/adminActions';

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
  medical: { color: '#dc2626', bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700' },
  fire: { color: '#ea580c', bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700' },
  flood: { color: '#2563eb', bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700' },
  trapped: { color: '#ca8a04', bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700' },
  other: { color: '#7c3aed', bg: 'bg-violet-50', border: 'border-violet-200', text: 'text-violet-700' },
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
  active: { label: 'Active', dot: 'bg-red-500', text: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', blink: true },
  responding: { label: 'Responding', dot: 'bg-amber-500', text: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' },
  resolved: { label: 'Resolved', dot: 'bg-emerald-500', text: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' },
};

interface Props {
  alerts: SosAlert[];
  loading: boolean;
  isAdmin: boolean;
}

export default function AlertFeed({ alerts, loading, isAdmin }: Props) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-500">
        <div className="h-8 w-8 rounded-full border-2 border-slate-200 border-t-slate-500 animate-spin mb-3" />
        <p className="text-sm">Loading live alerts…</p>
      </div>
    );
  }

  if (alerts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 border border-blue-200 mb-4">
          <Radio className="h-8 w-8 text-blue-600" />
        </div>
        <h3 className="text-base font-semibold text-slate-700">No alerts found</h3>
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
        <AlertCard key={alert.id} alert={alert} isAdmin={isAdmin} />
      ))}
    </div>
  );
}

function AlertCard({ alert, isAdmin }: { alert: SosAlert; isAdmin: boolean }) {
  const meta = TYPE_META[alert.emergency_type] || TYPE_META.other;
  const Icon = ICON_MAP[TYPE_ICONS[alert.emergency_type] || 'circle-alert'];
  const status = STATUS_META[alert.status];
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState(alert.responder_notes ?? '');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [shared, setShared] = useState(false);

  const runStatusChange = async (next: AlertStatus, withNotes?: string) => {
    setBusy(true);
    setActionError(null);
    const res = await adminSetStatus(alert.id, next, withNotes);
    setBusy(false);
    if (!res.ok) setActionError('Sign in as a responder to manage alerts.');
    setNotesOpen(false);
  };

  const runDelete = async () => {
    setBusy(true);
    setActionError(null);
    const res = await adminDeleteAlert(alert.id);
    setBusy(false);
    if (!res.ok) {
      setActionError('Sign in as a responder to manage alerts.');
      setConfirmingDelete(false);
    }
  };

  const share = async () => {
    const text = `SOS ${alert.alert_code} — ${alert.emergency_type} emergency reported by ${alert.reporter_name} at ${alert.location}. Status: ${status.label}.`;
    const url = `${window.location.origin}${window.location.pathname}#live-feed`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Disaster SOS Alert', text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      // user dismissed the share sheet
    }
  };

  const advance = () => {
    const next: AlertStatus =
      alert.status === 'active'
        ? 'responding'
        : alert.status === 'responding'
        ? 'resolved'
        : 'active';
    runStatusChange(next);
  };

  return (
    <div className="card slide-in overflow-hidden">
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
              <span className="font-bold text-slate-900">{alert.reporter_name}</span>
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

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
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

            <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">
              {alert.description}
            </p>

            {alert.responder_notes && (
              <div className="mt-2.5 rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-0.5">
                  Responder note
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {alert.responder_notes}
                </p>
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {alert.latitude !== null && alert.longitude !== null && (
                <a
                  href={`https://www.openstreetmap.org/?mlat=${alert.latitude}&mlon=${alert.longitude}#map=16/${alert.latitude}/${alert.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 transition"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Map
                </a>
              )}

              <button
                onClick={share}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
              >
                <Share2 className="h-3.5 w-3.5" />
                {shared ? 'Copied' : 'Share'}
              </button>

              {isAdmin ? (
                <>
                  <button
                    onClick={advance}
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition disabled:opacity-50"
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

                  <button
                    onClick={() => setNotesOpen(true)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                  >
                    <StickyNote className="h-3.5 w-3.5" /> Note
                  </button>

                  {confirmingDelete ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={runDelete}
                        disabled={busy}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Confirm
                      </button>
                      <button
                        onClick={() => setConfirmingDelete(false)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmingDelete(true)}
                      disabled={busy}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-red-700 hover:border-red-200 transition disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  )}
                </>
              ) : (
                <span
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-slate-400"
                  title="Responders sign in to manage alerts"
                >
                  <Lock className="h-3 w-3" />
                  Responder-managed
                </span>
              )}
            </div>

            {actionError && (
              <p className="mt-2 text-xs font-medium text-red-600">{actionError}</p>
            )}
          </div>
        </div>
      </div>

      {notesOpen && (
        <div className="border-t border-slate-200 bg-slate-50 px-4 sm:px-5 py-4 fade-in">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-semibold text-slate-700">
              Responder note for {alert.alert_code}
            </h4>
            <button
              onClick={() => setNotesOpen(false)}
              className="rounded p-1 text-slate-400 hover:text-slate-700 transition"
              aria-label="Close note editor"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Official update — e.g. 'Ambulance dispatched, ETA 10 min'"
            className="input resize-none"
          />
          <div className="mt-2 flex justify-end gap-2">
            <button
              onClick={() => setNotesOpen(false)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              onClick={() => runStatusChange(alert.status, notes.trim() || undefined)}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
              Save note
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
