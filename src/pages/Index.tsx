import React from 'react';
import { MessProvider, useMess } from '../context/MessContext';
import { ChatProvider } from '../context/ChatContext';
import { Navbar } from '../components/Navbar';
import { StudentDashboard } from '../components/student/StudentDashboard';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import { MadeWithDyad } from '../components/made-with-dyad';
import { Utensils, ShieldCheck, Heart, Clock, DollarSign, Award, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const MainContent: React.FC = () => {
  const { currentRole } = useMess();

  return (
    <main className="min-h-screen bg-slate-50/60 pb-16">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {currentRole === 'student' ? (
          <StudentDashboard />
        ) : (
          <AdminDashboard />
        )}
      </div>

      {/* Footer Banner */}
      <footer className="mt-12 bg-white border-t border-slate-200/80 py-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pb-6 border-b border-slate-100">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                <Utensils className="w-4 h-4 text-orange-500" />
                MessMate Hostel System
              </div>
              <p className="text-slate-500 text-[11px] leading-relaxed">
                Smart meal attendance scheduling, sick diet ordering, grocery procurement ledger, and automated monthly bill splitting.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[10px] mb-2">Hostel Mess Cutoff Rules</h4>
              <ul className="space-y-1 text-[11px] text-slate-600">
                <li>• Breakfast Cutoff: 10:00 PM (Prev Night)</li>
                <li>• Lunch Cutoff: 08:30 AM (Same Day)</li>
                <li>• Evening Snacks: 02:00 PM (Same Day)</li>
                <li>• Dinner Cutoff: 03:00 PM (Same Day)</li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[10px] mb-2">Rebate & Billing Policy</h4>
              <ul className="space-y-1 text-[11px] text-slate-600">
                <li>• Opt-out rebate credited automatically</li>
                <li>• ₹42/meal variable plate rate</li>
                <li>• Fixed maintenance split per student</li>
                <li>• Guest plate charges billed to room</li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[10px] mb-2">Mess Helpline & Contact</h4>
              <p className="text-[11px] text-slate-600">Chief Supervisor: Rajesh Kumar</p>
              <p className="text-[11px] text-slate-600 font-semibold mt-0.5">📞 Mess Control Room: Ext 4022</p>
              <Badge variant="outline" className="mt-2 border-emerald-300 bg-emerald-50 text-emerald-700 text-[10px]">
                FSSAI Certified Kitchen
              </Badge>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]">
            <p>© 2025 MessMate Hostel Meal Management. All rights reserved.</p>
            <div className="flex items-center gap-1 text-slate-400">
              <span>Made with care for Hostel Residents</span>
            </div>
          </div>
        </div>
      </footer>

      <MadeWithDyad />
    </main>
  );
};

const Index = () => {
  return (
    <MessProvider>
      <ChatProvider>
        <MainContent />
      </ChatProvider>
    </MessProvider>
  );
};

export default Index;
