import React from 'react';
import { useMess } from '../context/MessContext';
import { UtensilsCrossed, Shield, User, Calendar as CalendarIcon, Clock, ChevronDown, Sparkles, Bell, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export const Navbar: React.FC = () => {
  const {
    currentRole,
    setCurrentRole,
    students,
    currentStudent,
    setCurrentStudent,
    selectedDate,
    setSelectedDate,
  } = useMess();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-orange-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          
          {/* Left: Brand Logo & Tagline */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20 ring-2 ring-orange-200">
              <UtensilsCrossed className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-orange-600 via-amber-600 to-amber-700 bg-clip-text text-transparent">
                  MessMate
                </span>
                <Badge variant="outline" className="hidden sm:inline-flex border-orange-200 bg-orange-50 text-orange-700 text-[10px] font-semibold">
                  Hostel Mess v2.4
                </Badge>
              </div>
              <p className="text-xs text-slate-500 hidden md:block">Smart Meal Scheduling & Expense Splitter</p>
            </div>
          </div>

          {/* Middle: Date Selector & Cutoff Indicator */}
          <div className="hidden lg:flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
            <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
              <CalendarIcon className="w-3.5 h-3.5 text-orange-500" />
              <span>Date:</span>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="h-7 w-32 border-none bg-transparent p-0 text-xs font-semibold text-slate-800 focus-visible:ring-0 cursor-pointer"
              />
            </div>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full font-medium">
              <Clock className="w-3 h-3 text-amber-600 animate-pulse" />
              <span>Cutoff Active</span>
            </div>
          </div>

          {/* Right: Role Switcher & Student Selector */}
          <div className="flex items-center gap-2 sm:gap-3">

            {/* Mobile Date Picker Trigger */}
            <div className="lg:hidden">
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="h-8 w-28 text-xs bg-slate-50 border-slate-200"
              />
            </div>
            
            {/* Role Switcher Pill */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setCurrentRole('student')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  currentRole === 'student'
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Student</span>
              </button>
              <button
                onClick={() => setCurrentRole('admin')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  currentRole === 'admin'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Manager</span>
              </button>
            </div>

            {/* If Student Mode: Active Student Selector Dropdown */}
            {currentRole === 'student' ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="sm" className="h-9 gap-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-800">
                                <img
                                  src={currentStudent.avatar}
                                  alt={currentStudent.name}
                                  className="w-5 h-5 rounded-full object-cover ring-1 ring-orange-400"
                                />
                                <div className="text-left hidden sm:block">
                                  <p className="text-xs font-semibold text-slate-900 leading-none">{currentStudent.name}</p>
                                  <p className="text-[10px] text-slate-500 leading-tight">{currentStudent.roomNo}</p>
                                </div>
                                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-64">
                              <DropdownMenuLabel className="text-xs text-slate-500">
                                Switch Resident Profile (Demo)
                              </DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              {students.map((std) => (
                                <DropdownMenuItem
                                  key={std.id}
                                  onClick={() => setCurrentStudent(std)}
                                  className={`flex items-center gap-3 p-2 cursor-pointer ${
                                    currentStudent.id === std.id ? 'bg-orange-50 font-semibold' : ''
                                  }`}
                                >
                                  <img
                                    src={std.avatar}
                                    alt={std.name}
                                    className="w-7 h-7 rounded-full object-cover border border-orange-200"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-medium text-slate-900 truncate">{std.name}</p>
                                    <p className="text-[10px] text-slate-500">{std.roomNo} • {std.dietaryPref.toUpperCase()}</p>
                                  </div>
                                  {currentStudent.id === std.id && (
                                    <span className="w-2 h-2 rounded-full bg-orange-500" />
                                  )}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : (
                          // Admin View Badge
                          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium">
                            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                            <span>Mess Admin: Rajesh Kumar</span>
                          </div>
                        )}
                        {currentRole === 'student' && (
                                                  <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium relative">
                                                    <MessageSquare className="w-3.5 h-3.5 text-orange-500" />
                                                    <span className="font-medium text-orange-600">Messages</span>
                                                    <Badge className="w-2 h-2 rounded-full bg-rose-500 animate-ping absolute top-1 right-1" />
                                                  </div>
                                                )}

          </div>

        </div>
      </div>
    </header>
  );
};
