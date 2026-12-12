import { HeartPulse, Flame, Waves, Construction, CircleAlert } from 'lucide-react';

const GUIDES = [
  {
    icon: Waves,
    type: 'Flood',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
    tips: [
      'Move to higher ground immediately',
      'Avoid walking or driving through flood waters',
      'Turn off utilities at the main breaker',
      'Keep emergency supplies in a waterproof bag',
    ],
  },
  {
    icon: Flame,
    type: 'Fire',
    color: 'text-orange-600',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    dot: 'bg-orange-500',
    tips: [
      'Call emergency services before attempting to fight large fires',
      'Stay low to avoid smoke inhalation',
      'Feel doors before opening — heat means fire on the other side',
      'Have two escape routes planned from every room',
    ],
  },
  {
    icon: Construction,
    type: 'Earthquake / Trapped',
    color: 'text-yellow-600',
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    dot: 'bg-yellow-500',
    tips: [
      'Drop, Cover, and Hold On during shaking',
      'Stay away from windows and exterior walls',
      'If trapped, tap on pipes or walls to signal rescuers',
      'Keep a whistle in your emergency kit to signal for help',
    ],
  },
  {
    icon: HeartPulse,
    type: 'Medical',
    color: 'text-red-600',
    bg: 'bg-red-50',
    border: 'border-red-200',
    dot: 'bg-red-500',
    tips: [
      'Know basic first aid and CPR',
      'Keep essential medications in a go-bag',
      'Save emergency numbers on speed dial',
      'Wear medical alert tags for chronic conditions',
    ],
  },
  {
    icon: CircleAlert,
    type: 'General Emergency',
    color: 'text-violet-600',
    bg: 'bg-violet-50',
    border: 'border-violet-200',
    dot: 'bg-violet-500',
    tips: [
      'Build a 72-hour emergency kit',
      'Establish a family communication plan',
      'Keep important documents in a fireproof box',
      'Stay informed via official emergency channels',
    ],
  },
];

export default function PreparednessGuides() {
  return (
    <section className="mb-12" id="preparedness">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Know what to do before disaster strikes
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
          Actionable safety guidance for each type of emergency. Review these
          before you need them.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {GUIDES.map((guide, i) => {
          const Icon = guide.icon;
          return (
            <div
              key={guide.type}
              className={`card p-5 hover:shadow-md transition-shadow fade-in ${
                i === GUIDES.length - 1 ? 'sm:col-span-2 lg:col-span-1' : ''
              }`}
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${guide.bg} border ${guide.border}`}
                >
                  <Icon className={`h-5 w-5 ${guide.color}`} />
                </div>
                <h3 className="font-bold text-slate-900">{guide.type}</h3>
              </div>
              <ul className="space-y-2.5">
                {guide.tips.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-2.5 text-sm text-slate-700"
                  >
                    <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${guide.dot}`} />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
