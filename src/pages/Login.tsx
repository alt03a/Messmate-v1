import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { UtensilsCrossed, Mail, LockKeyhole, ArrowRight } from 'lucide-react';
import { useAuth, rolePath } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const Login: React.FC = () => {
  const { signIn, role, loading, user, memberships, authError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user && role) return <Navigate to={rolePath(role)} replace />;
  if (!loading && user && memberships.length > 1) return <Navigate to="/select-hostel" replace />;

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

  return (
    <main className="relative min-h-screen bg-[#fff8ef] px-4 py-10 flex items-center justify-center">
      <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6"><ThemeToggle /></div>
      <div className="w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-orange-950/10 grid md:grid-cols-[1.05fr_.95fr]">
        <section className="hidden md:flex relative flex-col justify-between bg-orange-600 p-10 text-white overflow-hidden">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border-[40px] border-white/10" />
          <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-amber-400/30 blur-sm" />
          <div className="relative flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15"><UtensilsCrossed /></span><span className="text-2xl font-black tracking-tight">MessMate</span></div>
          <div className="relative max-w-sm"><p className="text-xs uppercase tracking-[.25em] text-orange-100">Your mess, in sync</p><h1 className="mt-4 text-4xl font-black leading-tight">Good food starts with a well-run mess.</h1><p className="mt-4 text-sm leading-6 text-orange-50">Sign in to manage meals, service operations, and your hostel account.</p></div>
          <p className="relative text-xs text-orange-100">Secure access for your hostel community</p>
        </section>
        <section className="p-7 sm:p-10 md:p-12">
          <Link to="/login" className="inline-flex items-center gap-2 text-sm font-bold text-orange-700 md:hidden"><UtensilsCrossed className="h-5 w-5" /> MessMate</Link>
          <div className="mt-6 md:mt-0"><p className="text-sm font-bold text-orange-600">Welcome back</p><h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Sign in to MessMate</h2><p className="mt-2 text-sm text-slate-500">Use the email address invited to your hostel.</p></div>
          <form onSubmit={submit} className="mt-8 space-y-5">
            <div className="space-y-2"><Label htmlFor="email">Email address</Label><div className="relative"><Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 rounded-xl pl-10" placeholder="you@example.com" /></div></div>
            <div className="space-y-2"><Label htmlFor="password">Password</Label><div className="relative"><LockKeyhole className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 rounded-xl pl-10" placeholder="Your password" /></div></div>
            {(error || authError) && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error || authError}</p>}
            {!loading && user && !role && <div className="space-y-3"><p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">This account does not have an active hostel membership. Contact the hostel owner.</p><Button type="button" variant="outline" onClick={() => void supabase.auth.signOut()} className="h-10 w-full rounded-xl">Sign out of this account</Button></div>}
            {(!user || role) && <Button type="submit" disabled={submitting} className="h-11 w-full rounded-xl bg-orange-600 font-bold text-white hover:bg-orange-700">{submitting ? 'Signing in…' : 'Sign in'} <ArrowRight className="ml-2 h-4 w-4" /></Button>}
          </form>
          <p className="mt-6 text-center text-xs text-slate-400">Accounts are created by your hostel owner.</p>
        </section>
      </div>
    </main>
  );
};

export default Login;
