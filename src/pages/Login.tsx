import React, { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { UtensilsCrossed, Mail, LockKeyhole, ArrowRight } from 'lucide-react';
import { useAuth, rolePath, type HostelRole } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const roleLabels: Record<HostelRole, string> = { owner: 'Owner', manager: 'Manager', kitchen_staff: 'Kitchen staff', resident: 'Resident' };

const Login: React.FC = () => {
  const { signIn, signOut, role, loading, user, memberships, membership, selectMembership, authError } = useAuth();
  const { role: requestedRole } = useParams<{ role: string }>();
  const selectedRole = (['owner', 'manager', 'kitchen_staff', 'resident'].includes(requestedRole || '') ? requestedRole : null) as HostelRole | null;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user && selectedRole && !membership) {
      const selected = memberships.find((item) => item.role === selectedRole);
      if (selected) selectMembership(selected.id);
    }
  }, [loading, user, selectedRole, membership, memberships, selectMembership]);

  if (!loading && user && role) {
    if (selectedRole && role !== selectedRole) {
      return <main className="min-h-screen grid place-items-center bg-[#fff8ef] p-6"><div className="max-w-md rounded-2xl bg-white p-6 text-center shadow"><p role="alert" className="text-sm font-semibold text-rose-700">This account does not have an active {roleLabels[selectedRole]} account.</p><Link className="mt-4 inline-block text-sm font-bold text-orange-700" to="/login">Choose another account type</Link></div></main>;
    }
    return <Navigate to={rolePath(role)} replace />;
  }
  if (!loading && user && memberships.length > 1 && !selectedRole) return <Navigate to="/select-hostel" replace />;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!selectedRole) return (
    <main className="relative min-h-screen bg-[#fff8ef] px-4 py-14">
      <div className="absolute right-4 top-4"><ThemeToggle /></div>
      <section className="mx-auto max-w-4xl"><p className="text-center text-sm font-bold uppercase tracking-[.2em] text-orange-600">Welcome to MessMate</p><h1 className="mt-3 text-center text-3xl font-black text-slate-900 sm:text-4xl">Choose your sign-in</h1><p className="mt-3 text-center text-slate-600">Select the account type associated with your hostel role.</p><div className="mt-9 grid gap-4 sm:grid-cols-2">{(['owner', 'manager', 'kitchen_staff', 'resident'] as HostelRole[]).map((item) => <Link key={item} to={`/login/${item}`} className="group rounded-3xl border border-orange-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-lg"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-orange-100 text-orange-700"><UtensilsCrossed /></span><h2 className="mt-4 text-xl font-bold text-slate-900">{roleLabels[item]}</h2><p className="mt-1 text-sm text-slate-500">Continue to the {roleLabels[item].toLowerCase()} account.</p><span className="mt-5 inline-flex items-center text-sm font-bold text-orange-700">Continue <ArrowRight className="ml-2 h-4 w-4" /></span></Link>)}</div><p className="mt-8 text-center text-sm text-slate-600">New to MessMate? <Link to="/signup" className="font-bold text-orange-700 hover:underline">Create a resident account</Link></p></section>
    </main>
  );

  return (
    <main className="relative min-h-screen bg-[#fff8ef] px-4 py-10 flex items-center justify-center">
      <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6"><ThemeToggle /></div>
      <div className="w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-orange-950/10 grid md:grid-cols-[1.05fr_.95fr]">
        <section className="hidden md:flex relative flex-col justify-between bg-orange-600 p-10 text-white overflow-hidden"><div className="relative flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15"><UtensilsCrossed /></span><span className="text-2xl font-black tracking-tight">MessMate</span></div><div className="relative max-w-sm"><p className="text-xs uppercase tracking-[.25em] text-orange-100">Your mess, in sync</p><h1 className="mt-4 text-4xl font-black leading-tight">Good food starts with a well-run mess.</h1><p className="mt-4 text-sm leading-6 text-orange-50">Sign in to your {roleLabels[selectedRole].toLowerCase()} account.</p></div><p className="relative text-xs text-orange-100">Secure access for your hostel community</p></section>
        <section className="p-7 sm:p-10 md:p-12"><Link to="/login" className="inline-flex items-center gap-2 text-sm font-bold text-orange-700"><UtensilsCrossed className="h-5 w-5" /> All account types</Link><div className="mt-6"><p className="text-sm font-bold text-orange-600">{roleLabels[selectedRole]} sign-in</p><h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Welcome back</h2><p className="mt-2 text-sm text-slate-500">Sign in with the email and password for your account.</p></div>
          {!loading && user && memberships.length === 0 && <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"><p className="font-bold">Your account has no hostel role yet.</p><p className="mt-1">Ask a hostel owner to assign your registered account.</p><Button type="button" variant="outline" onClick={() => void signOut()} className="mt-3 h-9 rounded-lg">Sign out</Button></div>}
          <form onSubmit={submit} className="mt-8 space-y-5"><div className="space-y-2"><Label htmlFor="email">Email address</Label><div className="relative"><Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 rounded-xl pl-10" placeholder="you@example.com" /></div></div><div className="space-y-2"><Label htmlFor="password">Password</Label><div className="relative"><LockKeyhole className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 rounded-xl pl-10" placeholder="Your password" /></div></div>{(error || authError) && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error || authError}</p>}<Button type="submit" disabled={submitting || (!!user && memberships.length === 0)} className="h-11 w-full rounded-xl bg-orange-600 font-bold text-white hover:bg-orange-700">{submitting ? 'Signing in…' : 'Sign in'} <ArrowRight className="ml-2 h-4 w-4" /></Button></form><p className="mt-6 text-center text-xs text-slate-500">Need an account? <Link to="/signup" className="font-bold text-orange-700">Sign up as a resident</Link></p>
        </section>
      </div>
    </main>
  );
};

export default Login;
