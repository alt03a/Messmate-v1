import React from 'react';
import { UtensilsCrossed, Calendar as CalendarIcon, Clock, LogOut, ChevronDown } from 'lucide-react';
import { useMess } from '../context/MessContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ThemeToggle } from '@/components/ThemeToggle';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const roleLabel = { owner: 'Owner', manager: 'Manager', kitchen_staff: 'Kitchen Staff', resident: 'Resident' };

export const Navbar: React.FC = () => {
  const { selectedDate, setSelectedDate } = useMess();
  const { user, profile, memberships, membership, signOut } = useAuth();
  const navigate = useNavigate();
  const name = profile?.full_name || user?.email || 'MessMate user';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-orange-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20 ring-2 ring-orange-200">
              <UtensilsCrossed className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-orange-600 via-amber-600 to-amber-700 bg-clip-text text-transparent">MessMate</span>
                <Badge variant="outline" className="hidden sm:inline-flex border-orange-200 bg-orange-50 text-orange-700 text-[10px] font-semibold">Hostel Mess</Badge>
              </div>
              <p className="text-xs text-slate-500 hidden md:block">Smart Meal Scheduling & Expense Splitter</p>
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
            <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
              <CalendarIcon className="w-3.5 h-3.5 text-orange-500" /><span>Date:</span>
              <Input type="date" value={selectedDate} onChange={(e) => e.target.value && setSelectedDate(e.target.value)} className="h-7 w-32 border-none bg-transparent p-0 text-xs font-semibold text-slate-800 focus-visible:ring-0 cursor-pointer" />
            </div>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full font-medium"><Clock className="w-3 h-3 text-amber-600" /><span>Cutoff Active</span></div>
          </div>
          <div className="flex items-center gap-2">
            <Input type="date" value={selectedDate} onChange={(e) => e.target.value && setSelectedDate(e.target.value)} className="h-8 w-28 text-xs bg-slate-50 border-slate-200 lg:hidden" />
            <ThemeToggle />
            <div className="hidden sm:block text-right">
              <p className="text-xs font-semibold text-slate-900 max-w-40 truncate">{name}</p>
              <p className="text-[10px] text-slate-500">{membership?.role ? roleLabel[membership.role] : 'No active hostel membership'}</p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="outline" size="icon" aria-label="Account menu" className="h-9 w-9 rounded-xl border-slate-200"><ChevronDown className="w-4 h-4" /></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {memberships.length > 1 && <DropdownMenuItem onClick={() => navigate('/select-hostel', { state: { switch: true } })}>Switch hostel</DropdownMenuItem>}
                <DropdownMenuItem onClick={() => void signOut()} className="text-rose-700 focus:text-rose-700"><LogOut className="w-4 h-4 mr-2" />Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
};
