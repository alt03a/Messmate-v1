import React from 'react';
import { useMess } from '../../context/MessContext';
import { Receipt, CreditCard, ShieldCheck, TrendingDown, ArrowDownRight, Printer, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export const BillLedgerTab: React.FC = () => {
  const { currentStudent, calculateMonthlyBill } = useMess();
  const bill = calculateMonthlyBill(currentStudent.id);

  const depositPercent = Math.min(100, Math.round((bill.totalBill / currentStudent.monthlyDeposit) * 100));

  const handleDownloadInvoice = () => {
    toast.success(`Invoice for ${currentStudent.name} downloaded as PDF summary.`);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Monthly Deposit */}
        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Advance Deposit</p>
              <p className="text-2xl font-black text-slate-900 mt-1">₹{currentStudent.monthlyDeposit}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Paid at start of month</p>
            </div>
            <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
              <CreditCard className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Current Mess Bill */}
        <Card className="border-orange-200 bg-gradient-to-br from-orange-50/70 to-white">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-orange-800">Current Month Bill</p>
              <p className="text-2xl font-black text-orange-600 mt-1">₹{bill.totalBill}</p>
              <p className="text-[10px] text-orange-700/80 mt-0.5">{bill.optedInMeals} Meals + Fixed & Guest</p>
            </div>
            <div className="p-3 rounded-xl bg-orange-500 text-white shadow-md shadow-orange-500/20">
              <Receipt className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Rebate Savings */}
        <Card className="border-emerald-200 bg-emerald-50/40">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-emerald-800">Rebate Earned</p>
              <p className="text-2xl font-black text-emerald-600 mt-1">₹{bill.rebateSaved}</p>
              <p className="text-[10px] text-emerald-700 mt-0.5">{bill.optedOutMeals} Meals Opted-Out</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-100 text-emerald-700">
              <TrendingDown className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Card 4: Remaining Deposit Balance */}
        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Remaining Balance</p>
              <p className={`text-2xl font-black mt-1 ${bill.depositBalance >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                ₹{bill.depositBalance}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">Refundable / Rollover</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-100 text-slate-700">
              <ShieldCheck className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Ledger Breakdown Card */}
      <Card className="border-orange-100 bg-white shadow-sm">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <CardTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Receipt className="w-5 h-5 text-orange-500" />
              Itemized Monthly Mess Ledger Statement
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              May 2025 • Student Roll No: {currentStudent.rollNo} • {currentStudent.hostelBlock} ({currentStudent.roomNo})
            </CardDescription>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadInvoice}
            className="h-8 text-xs font-semibold border-slate-200 gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            Download Invoice PDF
          </Button>
        </CardHeader>

        <CardContent className="p-4 sm:p-6 space-y-6">
          {/* Deposit Consumption Bar */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-2">
              <span>Advance Deposit Usage ({depositPercent}%)</span>
              <span>₹{bill.totalBill} of ₹{currentStudent.monthlyDeposit}</span>
            </div>
            <Progress value={depositPercent} className="h-3 bg-slate-100 text-orange-500" />
          </div>

          {/* Itemized Table */}
          <div className="border rounded-xl overflow-hidden border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-3">Component Description</th>
                  <th className="p-3">Calculation Basis</th>
                  <th className="p-3 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="p-3 font-semibold text-slate-900">1. Consumed Meals Charge</td>
                  <td className="p-3 text-slate-500">
                    {bill.optedInMeals} Main Meals @ ₹{bill.mealRate}/meal
                  </td>
                  <td className="p-3 text-right font-bold text-slate-900">₹{bill.consumedCost}</td>
                </tr>

                <tr>
                  <td className="p-3 font-semibold text-slate-900">2. Fixed Overhead & Maintenance</td>
                  <td className="p-3 text-slate-500">Cook wages, cooking gas, electricity & dishwashing share</td>
                  <td className="p-3 text-right font-bold text-slate-900">₹{bill.fixedOverhead}</td>
                </tr>

                <tr>
                  <td className="p-3 font-semibold text-slate-900">3. Guest Plate Charges</td>
                  <td className="p-3 text-slate-500">Visitor coupons booked under room {currentStudent.roomNo}</td>
                  <td className="p-3 text-right font-bold text-amber-700">₹{bill.guestCharges}</td>
                </tr>

                <tr className="bg-emerald-50/50">
                  <td className="p-3 font-semibold text-emerald-900">4. Opt-Out Rebate Deduction</td>
                  <td className="p-3 text-emerald-700">{bill.optedOutMeals} Meals Paused ahead of cutoff</td>
                  <td className="p-3 text-right font-bold text-emerald-700">- ₹{bill.rebateSaved} (Credited)</td>
                </tr>
              </tbody>
              <tfoot className="bg-slate-900 text-white font-bold">
                <tr>
                  <td className="p-3 text-sm" colSpan={2}>Net Monthly Payable Bill</td>
                  <td className="p-3 text-right text-base text-orange-400">₹{bill.totalBill}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-center justify-between">
            <span>Payment Settlement Method: Auto-deducted from Hostel Mess Security Deposit.</span>
            <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-700 font-bold">
              Account Verified
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
