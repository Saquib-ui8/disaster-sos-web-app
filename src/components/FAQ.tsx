import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'Is Disaster SOS free to use?',
    a: 'Yes. Disaster SOS is a free emergency alert network. Anyone can send an SOS alert and view the live feed without an account.',
  },
  {
    q: 'Does my alert appear on other devices instantly?',
    a: 'Yes. Every alert is saved to a shared backend and broadcast in real time to all connected devices. If you submit on your phone, it appears on every other browser or device viewing the feed within seconds.',
  },
  {
    q: 'What happens after I send an SOS?',
    a: 'Your alert appears in the live feed with an Active status. Responders can update the status to Responding when help is on the way, and Resolved once the situation is handled. You can also update or delete your own alert at any time.',
  },
  {
    q: 'How accurate is the GPS location?',
    a: 'When you tap the GPS button, your browser requests location permission and uses your device GPS to capture coordinates. Accuracy depends on your device and signal, but is typically within 10-50 meters.',
  },
  {
    q: 'Can I delete an alert I submitted?',
    a: 'Yes. Every alert card has a Delete button. Tap it and confirm to remove the alert from the shared feed permanently.',
  },
  {
    q: 'Should I still call emergency services?',
    a: 'Absolutely. Disaster SOS is a coordination tool, not a replacement for official emergency services. Always call your local emergency number first for life-threatening situations, then use SOS to share your location and situation with the broader network.',
  },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="mb-12">
      <div className="mb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
          Frequently Asked Questions
        </span>
        <h2 className="mt-1 text-2xl font-bold tracking-tight">
          Everything you need to know
        </h2>
      </div>

      <div className="space-y-3">
        {FAQS.map((faq, i) => {
          const isOpen = open === i;
          return (
            <div
              key={i}
              className="section-shell overflow-hidden fade-in"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-white/[0.03] transition"
              >
                <span className="text-sm font-semibold text-white">{faq.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <div
                className={`grid transition-all duration-300 ${
                  isOpen
                    ? 'grid-rows-[1fr] opacity-100'
                    : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <p className="px-5 pb-4 text-sm text-slate-400 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
