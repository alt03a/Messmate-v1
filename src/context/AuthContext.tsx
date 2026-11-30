import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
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
  membership: ActiveMembership | null;
  role: HostelRole | null;
  loading: boolean;
  authError: string | null;
  refreshAccess: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [membership, setMembership] = useState<ActiveMembership | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadAccess = useCallback(async (activeSession: Session | null) => {
    setSession(activeSession);
    setAuthError(null);
    if (!activeSession?.user) {
      setProfile(null);
      setMembership(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const [profileResult, membershipResult] = await Promise.all([
      supabase.from('profiles').select('id,full_name,avatar_path,email,room_no,hostel_block,roll_no,dietary_pref,phone,monthly_deposit').eq('id', activeSession.user.id).maybeSingle(),
      supabase.from('hostel_memberships').select('id,hostel_id,user_id,role,status,block_name,room_number,resident_code,hostels(name)').eq('user_id', activeSession.user.id).eq('status', 'active').limit(1).maybeSingle(),
    ]);

    if (profileResult.error || membershipResult.error) {
      setProfile(null);
      setMembership(null);
      setAuthError(profileResult.error?.message || membershipResult.error?.message || 'Could not load account access.');
    } else {
      setProfile(profileResult.data as UserProfile | null);
      const member = membershipResult.data as unknown as ActiveMembership | null;
      setMembership(member && ['owner', 'manager', 'kitchen_staff', 'resident'].includes(member.role) ? member : null);
      if (member && !['owner', 'manager', 'kitchen_staff', 'resident'].includes(member.role)) {
        setAuthError('Your active hostel membership has an unsupported role.');
      }
    }
    setLoading(false);
  }, []);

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
      if (active) void loadAccess(nextSession);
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
    <AuthContext.Provider value={{ session, user: session?.user ?? null, profile, membership, role, loading, authError, refreshAccess, signIn, signOut }}>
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
