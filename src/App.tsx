import { useState, useEffect, useCallback } from 'react';
import {
  Siren,
  Radio,
  Activity,
  CheckCircle2,
  Filter,
  ShieldAlert,
  Wifi,
  RefreshCw,
  ArrowDown,
  Users,
  Clock,
  Zap,
} from 'lucide-react';
import { supabase, type SosAlert, type AlertStatus } from '@/lib/supabase';
import SosForm from '@/components/SosForm';
import AlertFeed from '@/components/AlertFeed';
import HowItWorks from '@/components/HowItWorks';
import PreparednessGuides from '@/components/PreparednessGuides';
import EmergencyKitChecklist from '@/components/EmergencyKitChecklist';
import EmergencyContacts from '@/components/EmergencyContacts';
import FAQ from '@/components/FAQ';
import Footer from '@/components/Footer';

type FilterStatus = 'all' | AlertStatus;

export default function App() {
  const [alerts, setAlerts] = useState<SosAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [connected, setConnected] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const i = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(i);
  }, []);

  const fetchAlerts = useCallback(async () => {
    const { data, error } = await supabase
      .from('sos_alerts')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) console.error('fetch error', error);
    if (data) setAlerts(data as SosAlert[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAlerts();

    const channel = supabase
      .channel('sos-alerts-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'sos_alerts' },
        () => fetchAlerts()
      )
      .on('system', { event: 'connected' }, () => setConnected(true))
      .on('system', { event: 'disconnected' }, () => setConnected(false))
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') setConnected(true);
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT')
          setConnected(false);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchAlerts]);

  const handleStatusChange = async (id: string, status: AlertStatus) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a))
    );
    const { error } = await supabase
      .from('sos_alerts')
      .update({ status })
      .eq('id', id);
    if (error) {
      console.error('update error', error);
      fetchAlerts();
    }
  };

  const handleDelete = async (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    const { error } = await supabase.from('sos_alerts').delete().eq('id', id);
    if (error) {
      console.error('delete error', error);
      fetchAlerts();
    }
  };

  const stats = {
    total: alerts.length,
    active: alerts.filter((a) => a.status === 'active').length,
    responding: alerts.filter((a) => a.status === 'responding').length,
    resolved: alerts.filter((a) => a.status === 'resolved').length,
  };

  const filtered =
    filter === 'all' ? alerts : alerts.filter((a) => a.status === filter);

  return (
    <div className="min-h-screen bg-[#061318] text-white relative overflow-hidden">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-teal-500/10 blur-[120px] float-slow" />
        <div className="absolute top-1/3 -right-40 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px] float-slow" style={{ animationDelay: '3s' }} />
        <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-blue-500/5 blur-[120px] float-slow" style={{ animationDelay: '5s' }} />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#061318]/80 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 shadow-lg shadow-teal-500/20">
                <Siren className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight leading-none">
                  Disaster SOS
                </h1>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      connected ? 'bg-emerald-400' : 'bg-slate-600'
                    } ${connected ? '' : 'blink'}`}
                  />
                  <span className="text-[11px] text-slate-400">
                    {connected ? 'Live · Synced' : 'Connecting…'}
                  </span>
                </div>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-1">
              <a href="#send-sos" className="px-3 py-1.5 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition">Send SOS</a>
              <a href="#live-feed" className="px-3 py-1.5 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition">Live Feed</a>
              <a href="#preparedness" className="px-3 py-1.5 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition">Preparedness</a>
              <a href="#contacts" className="px-3 py-1.5 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition">Contacts</a>
              <a href="#faq" className="px-3 py-1.5 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition">FAQ</a>
            </nav>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-3 py-1 text-xs text-slate-300">
                <Wifi className="h-3.5 w-3.5 text-emerald-400" />
                Realtime
              </span>
              <button
                onClick={fetchAlerts}
                className="rounded-lg p-2 text-slate-400 hover:text-white hover:bg-white/10 transition"
                aria-label="Refresh"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-4 sm:px-6 py-8 pb-32">
        {/* Hero / SOS button */}
        <section id="send-sos" className="mb-16">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0a1f26]/80 to-[#061318]/80 p-8 sm:p-12">
            <div className="absolute inset-0 bg-gradient-to-br from-teal-500/5 via-cyan-500/5 to-transparent" />
            <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-cyan-500/10 blur-[80px]" />
            <div className="relative flex flex-col lg:flex-row items-center gap-10">
              <div className="flex-1 text-center lg:text-left">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 px-3 py-1 text-xs font-medium text-teal-300 mb-4">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Emergency Response Network
                </div>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1]">
                  When seconds matter,
                  <br />
                  <span className="bg-gradient-to-r from-teal-300 to-cyan-400 bg-clip-text text-transparent">
                    help is one tap away.
                  </span>
                </h2>
                <p className="mt-4 text-base text-slate-400 max-w-lg leading-relaxed">
                  Send an SOS alert with your location and emergency details.
                  It appears instantly on every connected device so responders
                  can coordinate in real time.
                </p>

                <div className="mt-6 flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                  <button
                    onClick={() => setFormOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-teal-500 to-cyan-600 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-teal-500/30 hover:from-teal-400 hover:to-cyan-500 transition-all hover:scale-105 active:scale-95"
                  >
                    <Siren className="h-5 w-5" />
                    Send SOS Alert
                  </button>
                  <a
                    href="#live-feed"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-semibold text-slate-200 hover:bg-white/10 transition"
                  >
                    View Live Feed
                    <ArrowDown className="h-4 w-4" />
                  </a>
                </div>

                <div className="mt-8 flex items-center gap-6 justify-center lg:justify-start text-sm text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Zap className="h-4 w-4 text-cyan-400" />
                    Instant sync
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-teal-400" />
                    Cross-device
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-emerald-400" />
                    Real-time
                  </span>
                </div>
              </div>

              <div className="shrink-0">
                <button
                  onClick={() => setFormOpen(true)}
                  className="sos-pulse group relative flex h-32 w-32 sm:h-40 sm:w-40 flex-col items-center justify-center rounded-full bg-gradient-to-b from-teal-500 to-cyan-600 text-white shadow-2xl shadow-teal-500/40 hover:from-teal-400 hover:to-cyan-500 transition-all hover:scale-105 active:scale-95"
                >
                  <Siren className="h-12 w-12 sm:h-14 sm:w-14" />
                  <span className="mt-1.5 text-sm sm:text-base font-bold tracking-wide">
                    Send SOS
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="mb-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <StatCard
              icon={<Radio className="h-5 w-5" />}
              label="Active"
              value={stats.active}
              color="text-rose-300"
              bg="bg-rose-500/10"
              border="border-rose-500/20"
              active={filter === 'active'}
              onClick={() => setFilter(filter === 'active' ? 'all' : 'active')}
            />
            <StatCard
              icon={<Activity className="h-5 w-5" />}
              label="Responding"
              value={stats.responding}
              color="text-amber-300"
              bg="bg-amber-500/10"
              border="border-amber-500/20"
              active={filter === 'responding'}
              onClick={() => setFilter(filter === 'responding' ? 'all' : 'responding')}
            />
            <StatCard
              icon={<CheckCircle2 className="h-5 w-5" />}
              label="Resolved"
              value={stats.resolved}
              color="text-teal-300"
              bg="bg-teal-500/10"
              border="border-teal-500/20"
              active={filter === 'resolved'}
              onClick={() => setFilter(filter === 'resolved' ? 'all' : 'resolved')}
            />
            <StatCard
              icon={<Filter className="h-5 w-5" />}
              label="Total Alerts"
              value={stats.total}
              color="text-cyan-300"
              bg="bg-cyan-500/10"
              border="border-cyan-500/20"
              active={filter === 'all'}
              onClick={() => setFilter('all')}
            />
          </div>
        </section>

        {/* Live Feed */}
        <section id="live-feed" className="mb-16">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Live Alert Feed
              </span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight">
                {filter === 'all'
                  ? 'All Alerts'
                  : filter === 'active'
                  ? 'Active Alerts'
                  : filter === 'responding'
                  ? 'Responding'
                  : 'Resolved Alerts'}
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              {filtered.length} {filtered.length === 1 ? 'alert' : 'alerts'}
            </span>
          </div>

          <AlertFeed
            key={tick}
            alerts={filtered}
            loading={loading}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
          />
        </section>

        {/* How It Works */}
        <div id="how-it-works">
          <HowItWorks />
        </div>

        {/* Preparedness */}
        <div id="preparedness">
          <PreparednessGuides />
        </div>

        {/* Emergency Kit */}
        <EmergencyKitChecklist />

        {/* Emergency Contacts */}
        <div id="contacts">
          <EmergencyContacts />
        </div>

        {/* FAQ */}
        <div id="faq">
          <FAQ />
        </div>
      </main>

      <Footer />

      {/* Floating SOS button (mobile) */}
      <button
        onClick={() => setFormOpen(true)}
        className="lg:hidden fixed bottom-6 right-6 z-40 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-b from-teal-500 to-cyan-600 text-white shadow-2xl shadow-teal-500/40 sos-pulse active:scale-90 transition"
        aria-label="Send SOS"
      >
        <Siren className="h-7 w-7" />
      </button>

      <SosForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmitted={() => {
          setFormOpen(false);
          fetchAlerts();
        }}
      />
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
  bg,
  border,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
  bg: string;
  border: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 rounded-2xl border p-4 transition-all ${
        active
          ? `${bg} ${border} ring-1 ring-white/10`
          : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.04]'
      }`}
    >
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${bg} ${border} border`}>
        <span className={color}>{icon}</span>
      </div>
      <div className="text-left">
        <div className="text-2xl font-bold tabular-nums leading-none">{value}</div>
        <div className="text-xs text-slate-400 mt-1">{label}</div>
      </div>
    </button>
  );
}
