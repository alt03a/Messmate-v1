import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

export type HostelRole = 'owner' | 'manager' | 'kitchen_staff' | 'resident';

export interface UserProfile {
  id: string;
  full_name: string;
  avatar_path: string | null;
  email: string | null;
  room_no: string | null;
  hostel_block: string | null;
  roll_no: string | null;
  dietary_pref: 'veg' | 'non-veg' | 'jain' | null;
  phone: string | null;
  monthly_deposit: number | null;
}

export interface ActiveMembership {
  id: string;
  hostel_id: string;
  user_id: string;
  role: HostelRole;
  status: string;
  block_name: string | null;
  room_number: string | null;
  resident_code: string | null;
  hostel: { name: string } | null;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  memberships: ActiveMembership[];
  membership: ActiveMembership | null;
  role: HostelRole | null;
  loading: boolean;
  authError: string | null;
  selectMembership: (membershipId: string) => void;
  refreshAccess: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const validRole = (role: unknown): role is HostelRole =>
  role === 'owner' || role === 'manager' || role === 'kitchen_staff' || role === 'resident';

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [memberships, setMemberships] = useState<ActiveMembership[]>([]);
  const [membership, setMembership] = useState<ActiveMembership | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const selectedMembershipId = useRef<string | null>(null);

  const loadAccess = useCallback(async (activeSession: Session | null) => {
    setSession(activeSession);
    setAuthError(null);
    if (!activeSession?.user) {
      selectedMembershipId.current = null;
      setProfile(null);
      setMemberships([]);
      setMembership(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const [profileResult, privateProfileResult, membershipResult] = await Promise.all([
      supabase.from('profiles')
        .select('id,full_name,avatar_path,room_no,hostel_block,roll_no,dietary_pref')
        .eq('id', activeSession.user.id)
        .maybeSingle(),
      supabase.rpc('get_my_private_profile'),
      supabase.from('hostel_memberships')
        .select('id,hostel_id,user_id,role,status,block_name,room_number,resident_code,hostels(name)')
        .eq('user_id', activeSession.user.id)
        .eq('status', 'active'),
    ]);

    if (profileResult.error || privateProfileResult.error || membershipResult.error) {
      setProfile(null);
      setMemberships([]);
      setMembership(null);
      setAuthError(profileResult.error?.message || privateProfileResult.error?.message || membershipResult.error?.message || 'Could not load account access.');
      setLoading(false);
      return;
    }

    const privateProfile = privateProfileResult.data as {
      email: string | null;
      phone: string | null;
      monthly_deposit: number | null;
    } | null;
    const publicProfile = profileResult.data;
    setProfile(publicProfile ? {
      ...publicProfile,
      email: privateProfile?.email || activeSession.user.email || null,
      phone: privateProfile?.phone || null,
      monthly_deposit: privateProfile?.monthly_deposit ?? null,
    } as UserProfile : null);

    const activeMemberships = (membershipResult.data ?? []).filter((row): row is ActiveMembership => validRole(row.role)) as unknown as ActiveMembership[];
    const unsupportedRoleFound = (membershipResult.data ?? []).some((row) => !validRole(row.role));
    setMemberships(activeMemberships);

    const selected = activeMemberships.find((item) => item.id === selectedMembershipId.current);
    if (selected) {
      setMembership(selected);
    } else if (activeMemberships.length === 1) {
      selectedMembershipId.current = activeMemberships[0].id;
      setMembership(activeMemberships[0]);
    } else {
      selectedMembershipId.current = null;
      setMembership(null);
    }

    if (unsupportedRoleFound) setAuthError('An active hostel membership has an unsupported role. Contact your hostel owner.');
    setLoading(false);
  }, []);

  const selectMembership = (membershipId: string) => {
    const selected = memberships.find((item) => item.id === membershipId);
    if (!selected) return;
    selectedMembershipId.current = selected.id;
    setMembership(selected);
  };

  const refreshAccess = useCallback(async () => {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      setAuthError(error.message);
      setLoading(false);
      return;
    }
    await loadAccess(data.session);
  }, [loadAccess]);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setAuthError(error.message);
      void loadAccess(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) queueMicrotask(() => void loadAccess(nextSession));
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [loadAccess]);

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    await loadAccess(data.session);
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const role = membership?.role ?? null;
  return (
    <AuthContext.Provider value={{ session, user: session?.user ?? null, profile, memberships, membership, role, loading, authError, selectMembership, refreshAccess, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
};

export const rolePath = (role: HostelRole) => ({
  owner: '/owner',
  manager: '/manager',
  kitchen_staff: '/kitchen',
  resident: '/resident',
}[role]);
