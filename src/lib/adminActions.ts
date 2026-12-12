import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { getSavedPasscode, clearPasscode } from '@/lib/admin';

export async function adminSetStatus(
  alertId: string,
  status: 'active' | 'responding' | 'resolved',
  notes?: string
): Promise<{ ok: boolean; needsSignIn: boolean }> {
  const passcode = getSavedPasscode();
  if (!passcode) return { ok: false, needsSignIn: true };
  const { error } = await supabase.rpc('admin_set_alert_status', {
    p_passcode: passcode,
    p_alert_id: alertId,
    p_status: status,
    p_notes: notes ?? null,
  });
  if (error) {
    console.error('status update failed', error);
    if (error.message.includes('Not authorized')) clearPasscode();
    return { ok: false, needsSignIn: true };
  }
  return { ok: true, needsSignIn: false };
}

export async function adminDeleteAlert(
  alertId: string
): Promise<{ ok: boolean; needsSignIn: boolean }> {
  const passcode = getSavedPasscode();
  if (!passcode) return { ok: false, needsSignIn: true };
  const { error } = await supabase.rpc('admin_delete_sos_alert', {
    p_passcode: passcode,
    p_alert_id: alertId,
  });
  if (error) {
    console.error('delete failed', error);
    if (error.message.includes('Not authorized')) clearPasscode();
    return { ok: false, needsSignIn: true };
  }
  return { ok: true, needsSignIn: false };
}

export function useAdminAction() {
  const [pending, setPending] = useState(false);
  const [needsSignIn, setNeedsSignIn] = useState(false);
  return { pending, setPending, needsSignIn, setNeedsSignIn };
}
