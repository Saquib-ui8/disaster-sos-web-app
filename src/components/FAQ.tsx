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
    a: 'Your alert appears in the live feed with an Active status. Verified responders sign in with a passcode to update the status to Responding when help is on the way, and Resolved once the situation is handled.',
  },
  {
    q: 'How accurate is the GPS location?',
    a: 'When you tap the GPS button, your browser requests location permission and uses your device GPS to capture coordinates. Accuracy depends on your device and signal, but is typically within 10-50 meters.',
  },
  {
    q: 'Who can edit or remove alerts?',
    a: 'Only verified responders with the responder passcode. Status changes and deletions are checked on the server, so the feed stays trustworthy even though anyone can view it or send an alert.',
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
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Frequently Asked Questions
        </h2>
      </div>

      <div className="space-y-3">
        {FAQS.map((faq, i) => {
          const isOpen = open === i;
          return (
            <div
              key={i}
              className="card overflow-hidden fade-in"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50 transition"
              >
                <span className="text-sm font-semibold text-slate-900">{faq.q}</span>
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
                  <p className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">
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
