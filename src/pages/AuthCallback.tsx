import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { LockKeyhole, UtensilsCrossed } from 'lucide-react';
import { useAuth, rolePath } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const AuthCallback: React.FC = () => {
  const { loading, user, role, memberships, membership, refreshAccess } = useAuth();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode');
  const hostelId = searchParams.get('hostel');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const acceptanceStarted = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const errorCode = searchParams.get('error_code') || params.get('error_code');
    const errorDescription = searchParams.get('error_description') || params.get('error_description');
    if (errorCode || errorDescription) {
      const expired = errorCode === 'otp_expired' || /expired/i.test(errorDescription || '');
      setError(expired
        ? 'This invitation link has expired. Ask the hostel owner to send a new invitation.'
        : `This invitation link is invalid or could not be verified${errorDescription ? `: ${decodeURIComponent(errorDescription.replace(/\+/g, ' '))}` : '.'}`);
      return;
    }

    const hash = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = hash.get('access_token');
    const refreshToken = hash.get('refresh_token');
    if (accessToken && refreshToken) {
      void supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken }).then(({ error: sessionError }) => {
        if (sessionError) setError('This invitation link is invalid or expired. Ask the hostel owner to send a new invitation.');
        else window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
      });
    }
  }, [searchParams]);

  const acceptInvitation = useCallback(async () => {
    if (!hostelId) return setError('The invitation link is missing its hostel reference. Ask the owner to send a new invitation.');
    setBusy(true);
    const { error: acceptError } = await supabase.functions.invoke('accept-hostel-invite', { body: { hostelId } });
    if (acceptError) {
      setBusy(false);
      setError(acceptError.message || 'Could not accept this invitation. It may have expired or already been used.');
      return;
    }
    await refreshAccess();
    setBusy(false);
    setDone(true);
  }, [hostelId, refreshAccess]);

  useEffect(() => {
    if (mode !== 'accept' || !user || loading || acceptanceStarted.current) return;
    acceptanceStarted.current = true;
    void acceptInvitation();
  }, [mode, user, loading, acceptInvitation]);

  if (!loading && done && membership && role) return <Navigate to={rolePath(role)} replace />;
  if (!loading && done && memberships.length > 1 && !membership) return <Navigate to="/select-hostel" replace />;
  if (!loading && done && !membership) return <Navigate to="/login" replace />;

  const setAccountPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (password.length < 8) return setError('Choose a password with at least 8 characters.');
    if (password !== confirm) return setError('The passwords do not match.');
    if (!hostelId) return setError('The invitation link is missing its hostel reference. Ask the owner to send a new invitation.');
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setBusy(false);
      return setError(updateError.message);
    }
    await acceptInvitation();
  };

  const validMode = mode === 'setup' || mode === 'accept';
  return (
    <main className="min-h-screen bg-[#fff8ef] px-4 py-10 grid place-items-center">
      <section className="w-full max-w-md rounded-3xl bg-white p-7 shadow-xl shadow-orange-950/10 sm:p-9">
        <div className="mb-6 flex items-center gap-3 text-orange-700"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-orange-100"><UtensilsCrossed /></span><span className="text-xl font-black">MessMate</span></div>
        {!validMode ? <><h1 className="text-2xl font-black text-slate-900">Invalid invitation link</h1><p className="mt-3 text-sm text-slate-600">Open the most recent invitation email or contact your hostel owner.</p></> : error && !user ? <><h1 className="text-2xl font-black text-slate-900">Invitation unavailable</h1><p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p></> : mode === 'accept' ? <><h1 className="text-2xl font-black text-slate-900">Accept hostel invitation</h1><p className="mt-2 text-sm text-slate-500">{busy ? 'Verifying and activating your membership…' : `Signed in as ${user?.email || 'your account'}.`}</p></> : !user ? <><h1 className="text-2xl font-black text-slate-900">Invitation unavailable</h1><p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error || 'No valid invitation session was found. Open the newest email link, or ask the hostel owner to resend it.'}</p></> : <>
          <h1 className="text-2xl font-black text-slate-900">Set your password</h1>
          <p className="mt-2 text-sm text-slate-500">Finish activating your invited account{user.email ? ` for ${user.email}` : ''}.</p>
          <form onSubmit={setAccountPassword} className="mt-6 space-y-4">
            <div className="space-y-2"><Label htmlFor="new-password">New password</Label><div className="relative"><LockKeyhole className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input id="new-password" type="password" minLength={8} autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 rounded-xl pl-10" /></div></div>
            <div className="space-y-2"><Label htmlFor="confirm-password">Confirm password</Label><Input id="confirm-password" type="password" minLength={8} autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-11 rounded-xl" /></div>
            {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
            <Button disabled={busy || loading} className="h-11 w-full rounded-xl bg-orange-600 font-bold hover:bg-orange-700">{busy ? 'Activating…' : 'Activate account'}</Button>
          </form>
        </>}
        {mode === 'accept' && error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        {validMode && !user && loading && <p className="mt-3 text-sm text-slate-500">Restoring invitation session…</p>}
      </section>
    </main>
  );
};

export default AuthCallback;
