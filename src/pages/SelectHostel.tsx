import React from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Building2, LogOut } from 'lucide-react';
import { useAuth, rolePath } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';

const SelectHostel: React.FC = () => {
  const { loading, user, memberships, membership, selectMembership, signOut, authError } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isSwitching = (location.state as { switch?: boolean } | null)?.switch === true;
  if (loading) return <main className="min-h-screen grid place-items-center bg-[#fff8ef] text-sm text-slate-600">Loading your active hostel memberships…</main>;
  if (!user) return <Navigate to="/login" replace />;
  if (membership && !isSwitching) return <Navigate to={rolePath(membership.role)} replace />;

  return (
    <main className="min-h-screen bg-[#fff8ef] px-4 py-12">
      <section className="mx-auto max-w-xl rounded-3xl bg-white p-6 shadow-xl shadow-orange-950/10 sm:p-9">
        <div className="flex items-start justify-between gap-4">
          <div><div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-orange-100 text-orange-700"><Building2 className="h-6 w-6" /></div><h1 className="text-2xl font-black text-slate-900">Choose a hostel</h1><p className="mt-2 text-sm text-slate-500">Your account has more than one active hostel membership. Choose where to work for this session.</p></div>
          <Button variant="outline" size="icon" aria-label="Sign out" onClick={() => void signOut()}><LogOut className="h-4 w-4" /></Button>
        </div>
        {authError && <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{authError}</p>}
        {memberships.length === 0 ? <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4"><p className="text-sm font-semibold text-amber-900">No active hostel membership was found.</p><p className="mt-1 text-sm text-amber-800">Ask a hostel owner to invite your account.</p></div> : (
          <div className="mt-6 space-y-3">{memberships.map((item) => (
            <button key={item.id} onClick={() => { selectMembership(item.id); navigate(rolePath(item.role), { replace: true }); }} className="flex w-full items-center justify-between gap-4 rounded-2xl border border-slate-200 p-4 text-left transition hover:border-orange-300 hover:bg-orange-50">
              <span><span className="block font-bold text-slate-900">{item.hostel?.name || 'Hostel'}</span><span className="mt-1 block text-xs text-slate-500">{item.role.replace('_', ' ')}{item.block_name ? ` · ${item.block_name}` : ''}</span></span>
              <span className="text-sm font-bold text-orange-700">Select →</span>
            </button>
          ))}</div>
        )}
      </section>
    </main>
  );
};

export default SelectHostel;
