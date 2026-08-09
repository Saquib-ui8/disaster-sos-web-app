import { Siren, MapPin, Radio, CheckCircle2 } from 'lucide-react';

const STEPS = [
  {
    icon: Siren,
    title: 'Send an SOS',
    desc: 'Tap the SOS button, fill in your emergency details, and capture your GPS location with one tap.',
    accent: 'from-rose-500/20 to-rose-500/5',
    color: 'text-rose-300',
    border: 'border-rose-500/20',
  },
  {
    icon: MapPin,
    title: 'Location Shared',
    desc: 'Your alert with coordinates and description is saved to the shared network instantly.',
    accent: 'from-cyan-500/20 to-cyan-500/5',
    color: 'text-cyan-300',
    border: 'border-cyan-500/20',
  },
  {
    icon: Radio,
    title: 'Responders Notified',
    desc: 'Every connected device sees your alert in real time. Status updates to Responding when help is en route.',
    accent: 'from-amber-500/20 to-amber-500/5',
    color: 'text-amber-300',
    border: 'border-amber-500/20',
  },
  {
    icon: CheckCircle2,
    title: 'Situation Resolved',
    desc: 'Once help arrives and the situation is handled, the alert is marked Resolved and archived.',
    accent: 'from-teal-500/20 to-teal-500/5',
    color: 'text-teal-300',
    border: 'border-teal-500/20',
  },
];

export default function HowItWorks() {
  return (
    <section className="mb-12">
      <div className="mb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
          How It Works
        </span>
        <h2 className="mt-1 text-2xl font-bold tracking-tight">
          From distress to resolution in four steps
        </h2>
        <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">
          Disaster SOS connects people in need with a live network of responders.
          Every alert is tracked from the moment it's sent until the situation is
          resolved.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          return (
            <div
              key={step.title}
              className={`relative section-shell p-5 hover:border-white/20 transition-all hover:-translate-y-1 fade-in`}
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div
                className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${step.accent} opacity-50 pointer-events-none`}
              />
              <div className="relative">
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 border ${step.border}`}
                  >
                    <Icon className={`h-5 w-5 ${step.color}`} />
                  </div>
                  <span className="text-3xl font-bold text-white/10 leading-none">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-semibold text-white">{step.title}</h3>
                <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
