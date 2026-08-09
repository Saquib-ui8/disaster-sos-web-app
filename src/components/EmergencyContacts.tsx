import { Phone, Globe, Ambulance, Flame, ShieldAlert, LifeBuoy } from 'lucide-react';

const CONTACTS = [
  {
    icon: Ambulance,
    label: 'Medical Emergency',
    number: '108',
    note: 'Ambulance · Emergency Medical (India)',
    color: 'text-rose-300',
    bg: 'bg-rose-500/15',
    border: 'border-rose-500/25',
    href: 'tel:108',
  },
  {
    icon: Flame,
    label: 'Fire Department',
    number: '101',
    note: 'Report active fires and smoke (India)',
    color: 'text-orange-300',
    bg: 'bg-orange-500/15',
    border: 'border-orange-500/25',
    href: 'tel:101',
  },
  {
    icon: ShieldAlert,
    label: 'Disaster Relief (NDRF)',
    number: '1078',
    note: 'NDRF Helpline (India)',
    color: 'text-cyan-300',
    bg: 'bg-cyan-500/15',
    border: 'border-cyan-500/25',
    href: 'tel:1078',
  },
  {
    icon: LifeBuoy,
    label: 'Crisis Support (KIRAN)',
    number: '1800-599-0019',
    note: 'Mental health helpline (India)',
    color: 'text-teal-300',
    bg: 'bg-teal-500/15',
    border: 'border-teal-500/25',
    href: 'tel:18005990019',
  },
  {
    icon: Globe,
    label: 'Red Cross (IRCS)',
    number: '011-2371-6464',
    note: 'Shelter and aid information (India)',
    color: 'text-red-300',
    bg: 'bg-red-500/15',
    border: 'border-red-500/25',
    href: 'tel:01123716464',
  },
  {
    icon: Phone,
    label: 'Police / General Emergency',
    number: '112',
    note: 'All-in-one emergency number (India)',
    color: 'text-violet-300',
    bg: 'bg-violet-500/15',
    border: 'border-violet-500/25',
    href: 'tel:112',
  },
];

export default function EmergencyContacts() {
  return (
    <section className="mb-12">
      <div className="mb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
          Emergency Contacts
        </span>
        <h2 className="mt-1 text-2xl font-bold tracking-tight">
          Critical numbers at your fingertips
        </h2>
        <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">
          Tap any card to call directly. Save these numbers in your phone before
          you need them.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CONTACTS.map((c, i) => {
          const Icon = c.icon;
          return (
            <a
              key={c.label}
              href={c.href}
              className={`section-shell p-5 flex items-center gap-4 hover:border-white/20 transition-all hover:-translate-y-1 group fade-in`}
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${c.bg} border ${c.border} group-hover:scale-110 transition-transform`}
              >
                <Icon className={`h-6 w-6 ${c.color}`} />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-white">{c.label}</h3>
                <p className="text-lg font-bold text-white tabular-nums mt-0.5">
                  {c.number}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">{c.note}</p>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
