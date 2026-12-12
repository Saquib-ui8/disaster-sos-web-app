import { useState, useEffect, useCallback } from 'react';
import {
  Siren,
  Activity,
  CheckCircle2,
  Filter,
  ShieldAlert,
  Search,
  RefreshCw,
  ArrowDown,
  Users,
  Clock,
  Lock,
  LogOut,
  Menu,
  X,
  Radio,
} from 'lucide-react';
import { supabase, type SosAlert, type AlertStatus } from '@/lib/supabase';
import { clearPasscode, getSavedPasscode } from '@/lib/admin';
import SosForm from '@/components/SosForm';
import AdminModal from '@/components/AdminModal';
import AlertFeed from '@/components/AlertFeed';
import HowItWorks from '@/components/HowItWorks';
import PreparednessGuides from '@/components/PreparednessGuides';
import EmergencyKitChecklist from '@/components/EmergencyKitChecklist';
import EmergencyContacts from '@/components/EmergencyContacts';
import FAQ from '@/components/FAQ';
import Footer from '@/components/Footer';

type FilterStatus = 'all' | AlertStatus;

const NAV_LINKS = [
  { href: '#send-sos', label: 'Send SOS' },
  { href: '#live-feed', label: 'Live Feed' },
  { href: '#preparedness', label: 'Preparedness' },
  { href: '#contacts', label: 'Contacts' },
  { href: '#faq', label: 'FAQ' },
];

export default function App() {
  const [alerts, setAlerts] = useState<SosAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [search, setSearch] = useState('');
  const [connected, setConnected] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Restore admin session from this browser tab (verified against the server)
  useEffect(() => {
    const saved = getSavedPasscode();
    if (saved) {
      supabase
        .rpc('verify_admin_passcode', { p_passcode: saved })
        .then(({ data }) => setIsAdmin(!!data))
        .catch(() => setIsAdmin(false));
    }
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

  const handleAdminSuccess = useCallback((passcode: string) => {
    setIsAdmin(true);
    setAdminOpen(false);
    void passcode;
  }, []);

  const handleSignOut = () => {
    clearPasscode();
    setIsAdmin(false);
  };

  const stats = {
    total: alerts.length,
    active: alerts.filter((a) => a.status === 'active').length,
    responding: alerts.filter((a) => a.status === 'responding').length,
    resolved: alerts.filter((a) => a.status === 'resolved').length,
  };

  const q = search.trim().toLowerCase();
  const filtered = alerts.filter((a) => {
    if (filter !== 'all' && a.status !== filter) return false;
    if (!q) return true;
    return (
      a.reporter_name.toLowerCase().includes(q) ||
      a.location.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q) ||
      a.alert_code.toLowerCase().includes(q) ||
      a.emergency_type.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <a href="#send-sos" className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600 shadow-sm">
                <Siren className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight leading-none text-slate-900">
                  Disaster SOS
                </h1>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      connected ? 'bg-emerald-500' : 'bg-slate-400'
                    } ${connected ? '' : 'blink'}`}
                  />
                  <span className="text-[11px] text-slate-500">
                    {connected ? 'Live · Synced' : 'Connecting…'}
                  </span>
                </div>
              </div>
            </a>

            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="px-3 py-1.5 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                >
                  {l.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              {isAdmin ? (
                <>
                  <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-700">
                    <Lock className="h-3 w-3" />
                    Admin
                  </span>
                  <button
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setAdminOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Responder sign-in
                </button>
              )}
              <button
                onClick={fetchAlerts}
                className="rounded-lg p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition"
                aria-label="Refresh"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="md:hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 transition"
                aria-label="Menu"
              >
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {menuOpen && (
          <nav className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 transition"
              >
                {l.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main className="relative mx-auto max-w-6xl px-4 sm:px-6 py-8 pb-32">
        {/* Hero / SOS button */}
        <section id="send-sos" className="mb-14">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-12 shadow-sm">
            <div className="flex flex-col lg:flex-row items-center gap-10">
              <div className="flex-1 text-center lg:text-left">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-red-50 border border-red-200 px-3 py-1 text-xs font-medium text-red-700 mb-4">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Emergency Response Network
                </div>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1] text-slate-900">
                  When seconds matter,
                  <br />
                  <span className="text-red-600">help is one tap away.</span>
                </h2>
                <p className="mt-4 text-base text-slate-600 max-w-lg leading-relaxed">
                  Send an SOS alert with your location and emergency details.
                  It appears instantly on every connected device so responders
                  can coordinate in real time.
                </p>

                <div className="mt-6 flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                  <button
                    onClick={() => setFormOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-red-700 transition active:scale-95"
                  >
                    <Siren className="h-5 w-5" />
                    Send SOS Alert
                  </button>
                  <a
                    href="#live-feed"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
                  >
                    View Live Feed
                    <ArrowDown className="h-4 w-4" />
                  </a>
                </div>

                <div className="mt-8 flex items-center gap-6 justify-center lg:justify-start text-sm text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Radio className="h-4 w-4 text-blue-600" />
                    Instant sync
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-teal-600" />
                    Cross-device
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-emerald-600" />
                    Real-time
                  </span>
                </div>
              </div>

              <div className="shrink-0">
                <button
                  onClick={() => setFormOpen(true)}
                  className="flex h-32 w-32 sm:h-40 sm:w-40 flex-col items-center justify-center rounded-full bg-red-600 text-white shadow-lg shadow-red-600/25 hover:bg-red-700 transition-all hover:scale-105 active:scale-95"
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
        <section className="mb-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <StatCard
              icon={<Activity className="h-5 w-5" />}
              label="Active"
              value={stats.active}
              color="text-red-600"
              bg="bg-red-50"
              border="border-red-200"
              active={filter === 'active'}
              onClick={() => setFilter(filter === 'active' ? 'all' : 'active')}
            />
            <StatCard
              icon={<Users className="h-5 w-5" />}
              label="Responding"
              value={stats.responding}
              color="text-amber-600"
              bg="bg-amber-50"
              border="border-amber-200"
              active={filter === 'responding'}
              onClick={() => setFilter(filter === 'responding' ? 'all' : 'responding')}
            />
            <StatCard
              icon={<CheckCircle2 className="h-5 w-5" />}
              label="Resolved"
              value={stats.resolved}
              color="text-emerald-600"
              bg="bg-emerald-50"
              border="border-emerald-200"
              active={filter === 'resolved'}
              onClick={() => setFilter(filter === 'resolved' ? 'all' : 'resolved')}
            />
            <StatCard
              icon={<Filter className="h-5 w-5" />}
              label="Total Alerts"
              value={stats.total}
              color="text-blue-600"
              bg="bg-blue-50"
              border="border-blue-200"
              active={filter === 'all'}
              onClick={() => setFilter('all')}
            />
          </div>
        </section>

        {/* Live Feed */}
        <section id="live-feed" className="mb-16">
          <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {filter === 'all'
                  ? 'All Alerts'
                  : filter === 'active'
                  ? 'Active Alerts'
                  : filter === 'responding'
                  ? 'Responding'
                  : 'Resolved Alerts'}
              </h2>
              <span className="text-xs text-slate-500">
                {filtered.length} {filtered.length === 1 ? 'alert' : 'alerts'}
              </span>
            </div>
            <div className="relative sm:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, place, or type…"
                className="input pl-9"
              />
            </div>
          </div>

          <AlertFeed alerts={filtered} loading={loading} isAdmin={isAdmin} />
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
        className="sm:hidden fixed bottom-6 right-6 z-40 flex h-16 w-16 items-center justify-center rounded-full bg-red-600 text-white shadow-lg shadow-red-600/30 active:scale-90 transition"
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

      <AdminModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        onSuccess={handleAdminSuccess}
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
      className={`flex items-center gap-3 rounded-xl border p-4 text-left shadow-sm transition-all ${
        active
          ? `${bg} ${border} ring-2 ring-offset-0`
          : 'border-slate-200 bg-white hover:bg-slate-50'
      }`}
    >
      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${bg} ${border} border`}>
        <span className={color}>{icon}</span>
      </div>
      <div>
        <div className="text-2xl font-bold tabular-nums leading-none text-slate-900">{value}</div>
        <div className="text-xs text-slate-500 mt-1">{label}</div>
      </div>
    </button>
  );
}
