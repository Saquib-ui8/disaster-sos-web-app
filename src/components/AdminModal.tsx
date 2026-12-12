import { useState, useEffect } from 'react';
import { Lock, X, Loader2, ShieldCheck, KeyRound } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { savePasscode } from '@/lib/admin';

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: (passcode: string) => void;
}

export default function AdminModal({ open, onClose, onSuccess }: Props) {
  const [passcode, setPasscode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setPasscode('');
      setError(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!passcode.trim()) {
      setError('Please enter the responder passcode.');
      return;
    }
    setSubmitting(true);
    try {
      const { data: ok, error } = await supabase.rpc('verify_admin_passcode', {
        p_passcode: passcode.trim(),
      });
      if (error) throw error;
      if (ok) {
        savePasscode(passcode.trim());
        onSuccess(passcode.trim());
      } else {
        setError('Incorrect passcode. Please try again.');
      }
    } catch {
      setError('Could not verify the passcode. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800">
                <KeyRound className="h-4 w-4 text-white" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Responder sign-in</h2>
                <p className="text-xs text-slate-500">
                  For emergency responders and coordinators
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="px-5 py-5 space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">
              Enter the responder passcode to manage alerts — updating their
              status and removing false or resolved reports. Anyone can still
              view the feed and send an SOS without signing in.
            </p>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Passcode
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter passcode"
                  autoFocus
                  className="input pl-9"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-bold text-white hover:bg-slate-800 transition disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Verifying…
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" /> Sign in
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
