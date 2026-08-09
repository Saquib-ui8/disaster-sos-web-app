import { Siren, Heart, Github, Radio } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#061318]/80 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 shadow-lg shadow-teal-500/20">
                <Siren className="h-4.5 w-4.5 text-white" />
              </div>
              <span className="font-bold tracking-tight">Disaster SOS</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              A real-time emergency response network connecting people in need
              with responders across every connected device.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <a href="#send-sos" className="hover:text-cyan-300 transition">
                  Send SOS
                </a>
              </li>
              <li>
                <a href="#live-feed" className="hover:text-cyan-300 transition">
                  Live Alert Feed
                </a>
              </li>
              <li>
                <a href="#preparedness" className="hover:text-cyan-300 transition">
                  Preparedness Guides
                </a>
              </li>
              <li>
                <a href="#contacts" className="hover:text-cyan-300 transition">
                  Emergency Contacts
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Network Status
            </h4>
            <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 text-sm text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 blink" />
              All systems operational
            </div>
            <p className="mt-3 text-xs text-slate-500 leading-relaxed">
              Realtime sync active. Alerts sync across all devices within
              seconds.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Disaster SOS. Built for emergency
            preparedness.
          </p>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Radio className="h-3.5 w-3.5 text-cyan-400" />
            <span>Powered by realtime sync</span>
            <Heart className="h-3.5 w-3.5 text-rose-400 mx-1" />
            <Github className="h-3.5 w-3.5" />
          </div>
        </div>
      </div>
    </footer>
  );
}
