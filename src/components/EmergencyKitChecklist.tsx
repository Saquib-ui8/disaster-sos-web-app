import { Package, Droplets, Utensils, Shield, Flashlight, Radio, BatteryCharging, Phone } from 'lucide-react';

const KIT_ITEMS = [
  { icon: Droplets, label: 'Water', detail: '1 gallon per person per day, 3-day supply', color: 'text-blue-300', bg: 'bg-blue-500/15' },
  { icon: Utensils, label: 'Non-perishable Food', detail: '3-day supply of canned or dry goods', color: 'text-amber-300', bg: 'bg-amber-500/15' },
  { icon: Shield, label: 'First Aid Kit', detail: 'Bandages, antiseptics, pain relievers', color: 'text-rose-300', bg: 'bg-rose-500/15' },
  { icon: Flashlight, label: 'Flashlight', detail: 'LED with extra batteries', color: 'text-yellow-300', bg: 'bg-yellow-500/15' },
  { icon: Radio, label: 'Weather Radio', detail: 'Battery or hand-crank powered', color: 'text-cyan-300', bg: 'bg-cyan-500/15' },
  { icon: BatteryCharging, label: 'Power Bank', detail: 'Fully charged, 10,000mAh or more', color: 'text-teal-300', bg: 'bg-teal-500/15' },
  { icon: Phone, label: 'Emergency Contacts', detail: 'Written list of key phone numbers', color: 'text-violet-300', bg: 'bg-violet-500/15' },
  { icon: Package, label: 'Documents', detail: 'IDs, insurance, medical info — waterproof bag', color: 'text-slate-300', bg: 'bg-white/10' },
];

export default function EmergencyKitChecklist() {
  return (
    <section className="mb-12">
      <div className="mb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
          Emergency Kit Checklist
        </span>
        <h2 className="mt-1 text-2xl font-bold tracking-tight">
          Build your 72-hour survival kit
        </h2>
        <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">
          The essentials every household should have ready before an emergency
          happens. Check items off as you gather them.
        </p>
      </div>

      <div className="section-shell p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {KIT_ITEMS.map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-start gap-3 rounded-xl bg-white/[0.02] border border-white/5 p-3.5 hover:bg-white/[0.05] hover:border-white/10 transition fade-in"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.bg}`}
                >
                  <Icon className={`h-4.5 w-4.5 ${item.color}`} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">{item.label}</h4>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
