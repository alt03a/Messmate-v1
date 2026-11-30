import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { LockKeyhole, UtensilsCrossed } from 'lucide-react';
import { useAuth, rolePath } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const AuthCallback: React.FC = () => {
  const { loading, user, role, refreshAccess } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  if (!loading && done && role) return <Navigate to={rolePath(role)} replace />;
  const setAccountPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (password.length < 8) return setError('Choose a password with at least 8 characters.');
    if (password !== confirm) return setError('The passwords do not match.');
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) return setError(updateError.message);
    await refreshAccess();
    setDone(true);
  };

  return (
    <main className="min-h-screen bg-[#fff8ef] px-4 py-10 grid place-items-center">
      <section className="w-full max-w-md rounded-3xl bg-white p-7 shadow-xl shadow-orange-950/10 sm:p-9">
        <div className="mb-6 flex items-center gap-3 text-orange-700"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-orange-100"><UtensilsCrossed /></span><span className="text-xl font-black">MessMate</span></div>
        <h1 className="text-2xl font-black text-slate-900">Set your password</h1>
        <p className="mt-2 text-sm text-slate-500">Finish activating your invited account{user?.email ? ` for ${user.email}` : ''}.</p>
        {!user && !loading ? <p className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">Invitation link is invalid or expired. Ask the hostel owner to send a new one.</p> : (
          <form onSubmit={setAccountPassword} className="mt-6 space-y-4">
            <div className="space-y-2"><Label htmlFor="new-password">New password</Label><div className="relative"><LockKeyhole className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input id="new-password" type="password" minLength={8} autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 rounded-xl pl-10" /></div></div>
            <div className="space-y-2"><Label htmlFor="confirm-password">Confirm password</Label><Input id="confirm-password" type="password" minLength={8} autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-11 rounded-xl" /></div>
            {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
            <Button disabled={busy || loading} className="h-11 w-full rounded-xl bg-orange-600 font-bold hover:bg-orange-700">{busy ? 'Saving…' : 'Activate account'}</Button>
          </form>
        )}
      </section>
    </main>
  );
};

export default AuthCallback;
