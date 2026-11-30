import React, { useState } from 'react';
import { UserPlus, Mail, LoaderCircle } from 'lucide-react';
import { useAuth, type HostelRole } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export const InviteMember: React.FC = () => {
  const { membership } = useAuth();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<HostelRole>('resident');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!membership || membership.role !== 'owner') return;
    setMessage('');
    setBusy(true);
    const { error } = await supabase.functions.invoke('owner-invite', {
      body: { email: email.trim(), role, hostelId: membership.hostel_id },
    });
    setBusy(false);
    if (error) {
      setMessage(error.message || 'Invitation could not be sent.');
      return;
    }
    setEmail('');
    setMessage(`Invitation sent to ${email.trim()}.`);
  };

  if (membership?.role !== 'owner') return null;
  return (
    <section className="max-w-2xl rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-orange-100 text-orange-700"><UserPlus className="h-5 w-5" /></div><div><h2 className="text-lg font-bold text-slate-900">Invite a hostel member</h2><p className="mt-1 text-sm text-slate-500">Invitations are sent by a verified server operation and linked to your active hostel.</p></div></div>
      <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-[1fr_190px]">
        <div className="space-y-2 sm:col-span-2"><Label htmlFor="invite-email">Email address</Label><div className="relative"><Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input id="invite-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 rounded-xl pl-10" placeholder="person@example.com" /></div></div>
        <div className="space-y-2"><Label>Membership role</Label><Select value={role} onValueChange={(value) => setRole(value as HostelRole)}><SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="owner">Owner</SelectItem><SelectItem value="manager">Manager</SelectItem><SelectItem value="kitchen_staff">Kitchen staff</SelectItem><SelectItem value="resident">Resident</SelectItem></SelectContent></Select></div>
        <div className="flex items-end"><Button disabled={busy} className="h-11 w-full rounded-xl bg-orange-600 font-bold hover:bg-orange-700">{busy ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}Send invite</Button></div>
      </form>
      {message && <p role="status" className="mt-4 rounded-lg bg-orange-50 px-3 py-2 text-sm text-orange-800">{message}</p>}
    </section>
  );
};
