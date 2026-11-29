import React, { useState } from 'react';
import { useMess } from '../../context/MessContext';
import { MealToggleCard } from './MealToggleCard';
import { WeeklyMenuViewer } from './WeeklyMenuViewer';
import { GuestBookingModal } from './GuestBookingModal';
import { SickMealModal } from './SickMealModal';
import { VacationRebateModal } from './VacationRebateModal';
import { BillLedgerTab } from './BillLedgerTab';
import { FeedbackModal } from './FeedbackModal';
import { ChatPanel } from '../chat/ChatPanel';
import {
  Utensils,
  CalendarDays,
  Users,
  Receipt,
  MessageSquarePlus,
  Sparkles,
  TrendingUp,
  HeartPulse,
  ShieldCheck,
  Star,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

export const StudentDashboard: React.FC = () => {
  const { currentStudent, selectedDate, complaints, calculateMonthlyBill } = useMess();

  const [activeTab, setActiveTab] = useState<string>('toggles');
  const [openGuestModal, setOpenGuestModal] = useState<boolean>(false);
  const [openSickModal, setOpenSickModal] = useState<boolean>(false);
  const [openVacationModal, setOpenVacationModal] = useState<boolean>(false);
  const [openFeedbackModal, setOpenFeedbackModal] = useState<boolean>(false);

  const bill = calculateMonthlyBill(currentStudent.id);
  const studentComplaints = complaints.filter(c => c.studentId === currentStudent.id);

  return (
    <div className="space-y-6">
      
      {/* Student Welcome & Quick Stats Hero Bar */}
      <div className="rounded-2xl bg-gradient-to-r from-orange-600 via-amber-600 to-amber-700 text-white p-5 sm:p-6 shadow-md shadow-orange-500/10 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-10 pointer-events-none">
          <Utensils className="w-64 h-64" />
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <img
              src={currentStudent.avatar}
              alt={currentStudent.name}
              className="w-14 h-14 rounded-2xl object-cover ring-4 ring-white/20 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black tracking-tight">{currentStudent.name}</h2>
                <Badge className="bg-white/20 hover:bg-white/30 text-white border-none text-[10px] font-bold">
                  {currentStudent.dietaryPref.toUpperCase()}
                </Badge>
              </div>
              <p className="text-xs text-orange-100 mt-0.5">
                Roll No: {currentStudent.rollNo} • {currentStudent.hostelBlock} ({currentStudent.roomNo})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/20 flex-wrap">
            <div className="pr-3 border-r border-white/20">
              <p className="text-[10px] text-orange-100 uppercase font-semibold">Advance Balance</p>
              <p className="text-base font-extrabold text-white">₹{bill.depositBalance}</p>
            </div>
            <div className="pr-3 border-r border-white/20">
              <p className="text-[10px] text-orange-100 uppercase font-semibold">Rebate Earned</p>
              <p className="text-base font-extrabold text-amber-200">₹{bill.rebateSaved}</p>
            </div>
            <div>
              <Button
                size="sm"
                onClick={() => setOpenFeedbackModal(true)}
                className="bg-white text-orange-700 hover:bg-orange-50 font-bold h-8 text-xs shadow-sm"
              >
                <MessageSquarePlus className="w-3.5 h-3.5 mr-1" />
                Give Feedback
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-slate-100 p-1 border border-slate-200 rounded-xl grid grid-cols-2 md:grid-cols-5 gap-1 h-auto">
                  <TabsTrigger
                    value="toggles"
                    className="flex items-center gap-2 text-xs font-bold py-2 data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm rounded-lg"
                  >
                    <Utensils className="w-4 h-4" />
                    Today's Attendance
                  </TabsTrigger>
        
                  <TabsTrigger
                    value="menu"
                    className="flex items-center gap-2 text-xs font-bold py-2 data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm rounded-lg"
                  >
                    <CalendarDays className="w-4 h-4" />
                    Weekly Menu
                  </TabsTrigger>
        
                  <TabsTrigger
                    value="ledger"
                    className="flex items-center gap-2 text-xs font-bold py-2 data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm rounded-lg"
                  >
                    <Receipt className="w-4 h-4" />
                    Monthly Bill Ledger
                  </TabsTrigger>
        
                  <TabsTrigger
                    value="guest"
                    className="flex items-center gap-2 text-xs font-bold py-2 data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm rounded-lg"
                  >
                    <Users className="w-4 h-4" />
                    Guest Coupons & Activity
                  </TabsTrigger>
        
                  <TabsTrigger
                    value="chat"
                    className="flex items-center gap-2 text-xs font-bold py-2 data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm rounded-lg"
                  >
                    <MessageSquarePlus className="w-4 h-4" />
                    Messages
                  </TabsTrigger>
                </TabsList>

        {/* Tab 1: Daily Attendance Toggles */}
        <TabsContent value="toggles" className="mt-4 space-y-6">
          <MealToggleCard
            onOpenSickMeal={() => setOpenSickModal(true)}
            onOpenVacationRebate={() => setOpenVacationModal(true)}
          />

          {/* Quick Shortcuts Banner */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-orange-100 bg-gradient-to-br from-orange-50/40 to-white hover:border-orange-200 cursor-pointer transition-all" onClick={() => setOpenGuestModal(true)}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-3 rounded-xl bg-orange-100 text-orange-700">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900">Book Guest Plate</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Invite friends or parents for dinner</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-rose-100 bg-gradient-to-br from-rose-50/40 to-white hover:border-rose-200 cursor-pointer transition-all" onClick={() => setOpenSickModal(true)}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-3 rounded-xl bg-rose-100 text-rose-700">
                  <HeartPulse className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900">Sick Diet Request</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Order light Khichdi or Curd Rice</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-amber-100 bg-gradient-to-br from-amber-50/40 to-white hover:border-amber-200 cursor-pointer transition-all" onClick={() => setOpenVacationModal(true)}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-3 rounded-xl bg-amber-100 text-amber-800">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900">Vacation Leave Rebate</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Bulk pause meals during holidays</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 2: Weekly Menu Schedule */}
        <TabsContent value="menu" className="mt-4">
          <WeeklyMenuViewer />
        </TabsContent>

        {/* Tab 3: Monthly Bill Ledger */}
        <TabsContent value="ledger" className="mt-4">
          <BillLedgerTab />
        </TabsContent>

        {/* Tab 4: Guest Coupons & Feedback history */}
        <TabsContent value="guest" className="mt-4 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Left Column: Guest Bookings */}
            <Card className="border-slate-200 bg-white">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Users className="w-4 h-4 text-orange-500" />
                    Guest Coupon History
                  </h3>
                  <Button size="sm" onClick={() => setOpenGuestModal(true)} className="h-7 text-xs bg-orange-500 hover:bg-orange-600 text-white font-semibold">
                    + Reserve Guest Plate
                  </Button>
                </div>

                <p className="text-xs text-slate-500 mb-4">
                  Coupons are billed directly to your monthly statement. Cancel anytime before meal cutoff.
                </p>

                <div className="border rounded-xl p-4 bg-slate-50/60 text-center">
                  <p className="text-xs text-slate-600 font-medium">Standard Plate Rates</p>
                  <div className="grid grid-cols-4 gap-2 mt-2 text-[11px]">
                    <div className="bg-white p-2 rounded-md border border-slate-200">
                      <span className="block text-slate-400">Breakfast</span>
                      <span className="font-bold text-slate-900">₹50</span>
                    </div>
                    <div className="bg-white p-2 rounded-md border border-slate-200">
                      <span className="block text-slate-400">Lunch</span>
                      <span className="font-bold text-slate-900">₹90</span>
                    </div>
                    <div className="bg-white p-2 rounded-md border border-slate-200">
                      <span className="block text-slate-400">Snacks</span>
                      <span className="font-bold text-slate-900">₹35</span>
                    </div>
                    <div className="bg-white p-2 rounded-md border border-slate-200">
                      <span className="block text-slate-400">Dinner</span>
                      <span className="font-bold text-slate-900">₹100</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Right Column: Feedback & Resolutions */}
            <Card className="border-slate-200 bg-white">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    Your Feedback & Supervisor Responses
                  </h3>
                  <Button size="sm" variant="outline" onClick={() => setOpenFeedbackModal(true)} className="h-7 text-xs border-orange-200 text-orange-700 hover:bg-orange-50 font-semibold">
                    + Submit Feedback
                  </Button>
                </div>

                {studentComplaints.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-6 text-center">
                    No feedback recorded yet. Help us maintain food standards by submitting your reviews!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {studentComplaints.map((c) => (
                      <div key={c.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-slate-900">{c.subject}</span>
                              <Badge variant="outline" className="text-[9px] border-slate-300">
                                {c.category}
                              </Badge>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">{c.date} • {c.mealType.toUpperCase()}</p>
                          </div>
                          
                          {c.status === 'resolved' ? (
                            <Badge className="bg-emerald-500 text-white text-[10px]">Resolved</Badge>
                          ) : (
                            <Badge variant="secondary" className="text-[10px] bg-amber-100 text-amber-800">In Review</Badge>
                          )}
                        </div>

                        <p className="text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-slate-100">
                          "{c.description}"
                        </p>

                        {c.adminReply && (
                          <div className="p-2.5 rounded-lg bg-orange-50 border border-orange-200 text-xs text-orange-900">
                            <span className="font-bold block text-orange-800">Mess Supervisor Response:</span>
                            <span>{c.adminReply}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

          </div>
        </TabsContent>

        {/* Tab 5: Messages (Direct with Admin + Block Group) */}
        <TabsContent value="chat" className="mt-4">
          <ChatPanel />
        </TabsContent>
      </Tabs>

      {/* Modals */}
      <GuestBookingModal open={openGuestModal} onOpenChange={setOpenGuestModal} />
      <SickMealModal open={openSickModal} onOpenChange={setOpenSickModal} />
      <VacationRebateModal open={openVacationModal} onOpenChange={setOpenVacationModal} />
      <FeedbackModal open={openFeedbackModal} onOpenChange={setOpenFeedbackModal} />

    </div>
  );
};
