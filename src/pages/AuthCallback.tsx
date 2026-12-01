import { useEffect, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { UtensilsCrossed } from 'lucide-react';
import { useAuth, rolePath } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';

const AuthCallback = () => {
  const { loading, user, role, memberships, membership, refreshAccess } = useAuth();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState('');
  const mode = searchParams.get('mode');
  const authError = searchParams.get('error_description') || new URLSearchParams(window.location.hash.slice(1)).get('error_description');

  useEffect(() => {
    if (authError) {
      const message = decodeURIComponent(authError.replace(/\+/g, ' '));
      setError(/expired|otp_expired/i.test(message) ? 'This confirmation link has expired. Return to sign up and request a new confirmation email.' : message);
      return;
    }
    if (mode === 'signup') void refreshAccess();
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = hash.get('access_token');
    const refreshToken = hash.get('refresh_token');
    if (accessToken && refreshToken) void supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken }).then(({ error: sessionError }) => {
      if (sessionError) setError('This confirmation link is invalid or expired. Please sign up again.');
      else void refreshAccess();
    });
  }, [authError, mode, refreshAccess]);

  if (!loading && user && role && membership) return <Navigate to={rolePath(role)} replace />;

  return <main className="grid min-h-screen place-items-center bg-[#fff8ef] px-4 py-10"><section className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-xl shadow-orange-950/10 sm:p-10"><div className="flex items-center gap-3 text-orange-700"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-orange-100"><UtensilsCrossed /></span><span className="text-xl font-black">MessMate</span></div><h1 className="mt-7 text-2xl font-black text-slate-900">{error ? 'Confirmation link issue' : 'Email confirmed'}</h1>{error ? <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : <p className="mt-3 text-sm leading-6 text-slate-600">{loading ? 'Restoring your account…' : user ? 'Your account is confirmed. Contact your hostel owner to assign a hostel membership and role.' : 'Your email confirmation is being completed. You can now sign in.'}</p>}{!loading && user && memberships.length > 1 && !membership && <p className="mt-3 text-sm text-slate-500">Choose which hostel to open after signing in.</p>}<div className="mt-6 flex flex-wrap gap-3"><Button asChild className="rounded-xl bg-orange-600"><Link to="/login">Choose login</Link></Button><Button asChild variant="outline" className="rounded-xl"><Link to="/signup">Create another account</Link></Button></div></section></main>;
};

export default AuthCallback;
