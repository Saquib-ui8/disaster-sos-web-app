import { Siren, Heart, ShieldCheck, Radio } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600 shadow-sm">
                <Siren className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold tracking-tight text-slate-900">Disaster SOS</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed max-w-xs">
              A real-time emergency response network connecting people in need
              with responders across every connected device.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <a href="#send-sos" className="hover:text-red-600 transition">
                  Send SOS
                </a>
              </li>
              <li>
                <a href="#live-feed" className="hover:text-red-600 transition">
                  Live Alert Feed
                </a>
              </li>
              <li>
                <a href="#preparedness" className="hover:text-red-600 transition">
                  Preparedness Guides
                </a>
              </li>
              <li>
                <a href="#contacts" className="hover:text-red-600 transition">
                  Emergency Contacts
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Network Status
            </h4>
            <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-sm text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500 blink" />
              All systems operational
            </div>
            <p className="mt-3 text-xs text-slate-500 leading-relaxed flex items-start gap-1.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              Alert management is protected by responder verification.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Disaster SOS. Built for emergency
            preparedness.
          </p>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Radio className="h-3.5 w-3.5 text-blue-600" />
            <span>Powered by realtime sync</span>
            <Heart className="h-3.5 w-3.5 text-red-500 mx-1" />
          </div>
        </div>
      </div>
    </footer>
  );
}
