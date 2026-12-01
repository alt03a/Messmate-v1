import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, LockKeyhole, Mail, UtensilsCrossed } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const Signup = () => {
  const { user, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  if (!loading && user) return <Navigate to="/" replace />;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (password.length < 8) return setError('Choose a password with at least 8 characters.');
    if (password !== confirm) return setError('The passwords do not match.');
    setBusy(true);
    const emailRedirectTo = new URL('/auth/callback?mode=signup', window.location.origin).href;
    const { error: signupError } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo, data: { requested_role: 'resident' } } });
    setBusy(false);
    if (signupError) setError(signupError.message);
    else setSent(true);
  };

  return <main className="relative grid min-h-screen place-items-center bg-[#fff8ef] px-4 py-10"><div className="absolute right-4 top-4"><ThemeToggle /></div><section className="w-full max-w-lg rounded-[2rem] bg-white p-7 shadow-2xl shadow-orange-950/10 sm:p-10"><div className="flex items-center gap-3 text-orange-700"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-orange-100"><UtensilsCrossed /></span><span className="text-2xl font-black">MessMate</span></div>{sent ? <><h1 className="mt-7 text-3xl font-black text-slate-900">Check your email</h1><p className="mt-3 text-sm leading-6 text-slate-600">We sent a confirmation link to <strong>{email}</strong>. After confirmation, contact your hostel owner to be connected to your hostel.</p><Link to="/login/resident" className="mt-6 inline-flex font-bold text-orange-700">Continue to resident sign in <ArrowRight className="ml-2 h-4 w-4" /></Link></> : <><p className="mt-7 text-sm font-bold text-orange-600">Resident registration</p><h1 className="mt-2 text-3xl font-black text-slate-900">Create your account</h1><p className="mt-2 text-sm text-slate-500">New accounts start without a hostel role. A hostel owner assigns access after verifying your account.</p><form onSubmit={submit} className="mt-7 space-y-4"><div className="space-y-2"><Label htmlFor="signup-email">Email address</Label><div className="relative"><Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input id="signup-email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="h-11 rounded-xl pl-10" placeholder="you@example.com" /></div></div><div className="space-y-2"><Label htmlFor="signup-password">Password</Label><div className="relative"><LockKeyhole className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input id="signup-password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="h-11 rounded-xl pl-10" /></div></div><div className="space-y-2"><Label htmlFor="signup-confirm">Confirm password</Label><Input id="signup-confirm" type="password" required minLength={8} autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} className="h-11 rounded-xl" /></div>{error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<Button disabled={busy} className="h-11 w-full rounded-xl bg-orange-600 font-bold hover:bg-orange-700">{busy ? 'Creating account…' : 'Create resident account'}<ArrowRight className="ml-2 h-4 w-4" /></Button></form><p className="mt-6 text-center text-sm text-slate-500">Already registered? <Link to="/login" className="font-bold text-orange-700">Choose your login</Link></p></>}</section></main>;
};

export default Signup;
