import { Siren, MapPin, Radio, CheckCircle2 } from 'lucide-react';

const STEPS = [
  {
    icon: Siren,
    title: 'Send an SOS',
    desc: 'Tap the SOS button, fill in your emergency details, and capture your GPS location with one tap.',
    color: 'text-red-600',
    bg: 'bg-red-50',
    border: 'border-red-200',
  },
  {
    icon: MapPin,
    title: 'Location Shared',
    desc: 'Your alert with coordinates and description is saved to the shared network instantly.',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
  },
  {
    icon: Radio,
    title: 'Responders Notified',
    desc: 'Every connected device sees your alert in real time. Status updates to Responding when help is en route.',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
  },
  {
    icon: CheckCircle2,
    title: 'Situation Resolved',
    desc: 'Once help arrives and the situation is handled, responders mark the alert Resolved and it is archived.',
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
  },
];

export default function HowItWorks() {
  return (
    <section className="mb-12">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          From distress to resolution in four steps
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
          Disaster SOS connects people in need with a live network of responders.
          Every alert is tracked from the moment it's sent until the situation is
          resolved.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          return (
            <div key={step.title} className="card p-5 hover:shadow-md transition-shadow fade-in" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${step.bg} border ${step.border}`}>
                  <Icon className={`h-5 w-5 ${step.color}`} />
                </div>
                <span className="text-3xl font-bold text-slate-200 leading-none">
                  {i + 1}
                </span>
              </div>
              <h3 className="font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                {step.desc}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
