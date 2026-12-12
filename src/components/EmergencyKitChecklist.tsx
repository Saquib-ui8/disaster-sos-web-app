import { useEffect, useState } from 'react';
import {
  Package,
  Droplets,
  Utensils,
  Shield,
  Flashlight,
  Radio,
  BatteryCharging,
  Phone,
  CheckSquare,
  Square,
} from 'lucide-react';

const KIT_ITEMS = [
  { id: 'water', icon: Droplets, label: 'Water', detail: '1 gallon per person per day, 3-day supply', color: 'text-blue-600', bg: 'bg-blue-50' },
  { id: 'food', icon: Utensils, label: 'Non-perishable Food', detail: '3-day supply of canned or dry goods', color: 'text-amber-600', bg: 'bg-amber-50' },
  { id: 'firstaid', icon: Shield, label: 'First Aid Kit', detail: 'Bandages, antiseptics, pain relievers', color: 'text-red-600', bg: 'bg-red-50' },
  { id: 'flashlight', icon: Flashlight, label: 'Flashlight', detail: 'LED with extra batteries', color: 'text-yellow-600', bg: 'bg-yellow-50' },
  { id: 'radio', icon: Radio, label: 'Weather Radio', detail: 'Battery or hand-crank powered', color: 'text-cyan-600', bg: 'bg-cyan-50' },
  { id: 'power', icon: BatteryCharging, label: 'Power Bank', detail: 'Fully charged, 10,000mAh or more', color: 'text-teal-600', bg: 'bg-teal-50' },
  { id: 'contacts', icon: Phone, label: 'Emergency Contacts', detail: 'Written list of key phone numbers', color: 'text-violet-600', bg: 'bg-violet-50' },
  { id: 'documents', icon: Package, label: 'Documents', detail: 'IDs, insurance, medical info — waterproof bag', color: 'text-slate-600', bg: 'bg-slate-100' },
];

const STORAGE_KEY = 'disaster-sos-kit';

function loadChecked(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function EmergencyKitChecklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setChecked(loadChecked());
  }, []);

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // storage unavailable; checklist still works this session
      }
      return next;
    });
  };

  const done = KIT_ITEMS.filter((i) => checked[i.id]).length;

  return (
    <section className="mb-12">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Build your 72-hour survival kit
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
          The essentials every household should have ready before an emergency
          happens. Check items off as you gather them — your progress is saved
          on this device.
        </p>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-semibold text-slate-700">
            {done} of {KIT_ITEMS.length} items ready
          </p>
          <div className="w-32 h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${(done / KIT_ITEMS.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {KIT_ITEMS.map((item, i) => {
            const Icon = item.icon;
            const isChecked = !!checked[item.id];
            return (
              <button
                key={item.id}
                onClick={() => toggle(item.id)}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                  isChecked
                    ? 'border-emerald-300 bg-emerald-50'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                } fade-in`}
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="flex flex-col items-center gap-2">
                  {isChecked ? (
                    <CheckSquare className="h-5 w-5 text-emerald-600 shrink-0" />
                  ) : (
                    <Square className="h-5 w-5 text-slate-300 shrink-0" />
                  )}
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.bg}`}>
                    <Icon className={`h-4 w-4 ${item.color}`} />
                  </div>
                </div>
                <div>
                  <h4 className={`text-sm font-semibold ${isChecked ? 'text-emerald-900 line-through' : 'text-slate-900'}`}>
                    {item.label}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
