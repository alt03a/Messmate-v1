import React, { useState } from 'react';
import { useMess } from '../../context/MessContext';
import { useAuth } from '../../context/AuthContext';
import { InviteMember } from './InviteMember';
import { HeadcountOverview } from './HeadcountOverview';
import { GroceryExpenseLogger } from './GroceryExpenseLogger';
import { MenuManager } from './MenuManager';
import { BillSplitter } from './BillSplitter';
import { ComplaintsInbox } from './ComplaintsInbox';
import { ChatPanel } from '../chat/ChatPanel';
import {
  Users,
  ShoppingBag,
  Utensils,
  Calculator,
  MessageSquare,
  ShieldCheck,
  Calendar,
  ChefHat
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export const AdminDashboard: React.FC = () => {
  const { selectedDate, setSelectedDate, complaints, groceryExpenses, students } = useMess();
  const { role } = useAuth();
  const canManageFinances = role === 'owner' || role === 'manager';
  const [activeTab, setActiveTab] = useState<string>('headcounts');

  const pendingComplaints = complaints.filter(c => c.status === 'pending').length;

  return (
    <div className="space-y-6">
      
      {/* Admin Hero Header */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-5 sm:p-6 shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-10 pointer-events-none">
          <ChefHat className="w-64 h-64 text-orange-400" />
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white shadow-lg ring-4 ring-white/10">
              <ChefHat className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black tracking-tight">Mess Supervisor Management Desk</h2>
                <Badge className="bg-emerald-500 text-white border-none text-[10px] font-bold">
                  Live Operations
                </Badge>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Chief Manager: Rajesh Kumar • Managing {students.length} Hostel Residents across 3 Blocks
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-800/80 backdrop-blur-md p-3 rounded-xl border border-slate-700">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Calendar className="w-4 h-4 text-orange-400" />
              <span>Shift Date:</span>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="h-8 w-32 bg-slate-900 text-white border-slate-700 text-xs font-semibold cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="flex h-auto w-full justify-start gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-slate-100 p-1">
          <TabsTrigger
            value="headcounts"
            className="flex items-center justify-center gap-2 text-xs font-bold py-2 data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm rounded-lg"
          >
            <Users className="w-4 h-4" />
            Daily Headcounts
          </TabsTrigger>

          {canManageFinances && <TabsTrigger
            value="groceries"
            className="flex items-center justify-center gap-2 text-xs font-bold py-2 data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm rounded-lg"
          >
            <ShoppingBag className="w-4 h-4" />
            Grocery Expenses
          </TabsTrigger>}

          <TabsTrigger
            value="menu"
            className="flex items-center justify-center gap-2 text-xs font-bold py-2 data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm rounded-lg"
          >
            <Utensils className="w-4 h-4" />
            7-Day Menu Editor
          </TabsTrigger>

          {canManageFinances && <TabsTrigger
            value="bills"
            className="flex items-center justify-center gap-2 text-xs font-bold py-2 data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm rounded-lg"
          >
            <Calculator className="w-4 h-4" />
            Bill Splitter
          </TabsTrigger>}

          {role === 'owner' && <TabsTrigger
            value="invite"
            className="flex items-center justify-center gap-2 text-xs font-bold py-2 data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm rounded-lg"
          >
            <Users className="w-4 h-4" />
            Invite members
          </TabsTrigger>}

          <TabsTrigger
            value="complaints"
            className="flex items-center justify-center gap-2 text-xs font-bold py-2 data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm rounded-lg relative"
          >
            <MessageSquare className="w-4 h-4" />
            Complaints Inbox
            {pendingComplaints > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping absolute top-1 right-2" />
            )}
          </TabsTrigger>

          <TabsTrigger
            value="chat"
            className="flex items-center justify-center gap-2 text-xs font-bold py-2 data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm rounded-lg"
          >
            <MessageSquare className="w-4 h-4" />
            Messages
          </TabsTrigger>
        </TabsList>

        <TabsContent value="headcounts" className="mt-4">
          <HeadcountOverview />
        </TabsContent>

        {canManageFinances && <TabsContent value="groceries" className="mt-4">
          <GroceryExpenseLogger />
        </TabsContent>}

        <TabsContent value="menu" className="mt-4">
          <MenuManager />
        </TabsContent>

        {canManageFinances && <TabsContent value="bills" className="mt-4">
          <BillSplitter />
        </TabsContent>}

        {role === 'owner' && <TabsContent value="invite" className="mt-4">
          <InviteMember />
        </TabsContent>}

        <TabsContent value="complaints" className="mt-4">
                  <ComplaintsInbox />
                </TabsContent>
        
                <TabsContent value="chat" className="mt-4">
                  <ChatPanel />
                </TabsContent>
              </Tabs>
        
            </div>
          );
        };
