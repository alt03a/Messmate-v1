import React from 'react';
import { useMess } from '../../context/MessContext';
import { Calculator, Receipt, ArrowUpRight, CheckCircle2, Download, RefreshCw, Layers } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export const BillSplitter: React.FC = () => {
  const { students, groceryExpenses, guestBookings, cutoffConfig, calculateMonthlyBill } = useMess();

  const totalProcurement = groceryExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalFixedOverhead = cutoffConfig.fixedMonthlyCost * students.length;
  const totalGuestCollection = guestBookings
    .filter(g => g.status === 'confirmed')
    .reduce((sum, g) => sum + (g.pricePerPlate * g.count), 0);

  const netMessExpense = totalProcurement + totalFixedOverhead - totalGuestCollection;
  const avgPerStudentBill = Math.round(netMessExpense / (students.length || 1));

  const handlePublishBills = () => {
    toast.success(`Monthly bills generated & published to ${students.length} student portals!`);
  };

  const handleExportCSV = () => {
    toast.info('Exporting monthly mess split register as CSV file...');
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Gross Procurement Cost</p>
              <p className="text-2xl font-black text-slate-900 mt-1">₹{totalProcurement.toLocaleString()}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Vegetables, Dairy, LPG & Spices</p>
            </div>
            <div className="p-3 rounded-xl bg-orange-50 text-orange-600">
              <Receipt className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Fixed Mess Overhead</p>
              <p className="text-2xl font-black text-slate-900 mt-1">₹{totalFixedOverhead.toLocaleString()}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">₹{cutoffConfig.fixedMonthlyCost} x {students.length} Residents</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-100 text-slate-700">
              <Layers className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 bg-emerald-50/40">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-emerald-800">Guest Plate Earnings</p>
              <p className="text-2xl font-black text-emerald-600 mt-1">₹{totalGuestCollection.toLocaleString()}</p>
              <p className="text-[10px] text-emerald-700 mt-0.5">Deducted from gross bill</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-100 text-emerald-700">
              <ArrowUpRight className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-gradient-to-br from-orange-50/70 to-white">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-orange-800">Net Average Bill / Resident</p>
              <p className="text-2xl font-black text-orange-600 mt-1">₹{avgPerStudentBill.toLocaleString()}</p>
              <p className="text-[10px] text-orange-700 mt-0.5">Adjusted for meal opt-out rebates</p>
            </div>
            <div className="p-3 rounded-xl bg-orange-500 text-white shadow-md shadow-orange-500/20">
              <Calculator className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Student Bill Split Summary Table */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-orange-500" />
              Automated Monthly Bill Splitter Register (May 2025)
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Transparent cost distribution calculated based on logged grocery invoices and attendance meal points.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              className="h-8 text-xs font-semibold border-slate-200"
            >
              <Download className="w-3.5 h-3.5 mr-1" />
              Export Register (CSV)
            </Button>
            <Button
              size="sm"
              onClick={handlePublishBills}
              className="h-8 text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white shadow-sm"
            >
              <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
              Publish Final Bills
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-3.5">Student Info</th>
                  <th className="p-3.5">Block / Room</th>
                  <th className="p-3.5 text-center">Meals (Eaten / Opted-Out)</th>
                  <th className="p-3.5 text-right">Consumed Cost</th>
                  <th className="p-3.5 text-right">Rebate Saved</th>
                  <th className="p-3.5 text-right">Guest Plates</th>
                  <th className="p-3.5 text-right">Net Bill (₹)</th>
                  <th className="p-3.5 text-right">Deposit Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((std) => {
                  const bill = calculateMonthlyBill(std.id);

                  return (
                    <tr key={std.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3.5">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={std.avatar}
                            alt={std.name}
                            className="w-8 h-8 rounded-full object-cover border border-slate-200"
                          />
                          <div>
                            <p className="font-bold text-slate-900">{std.name}</p>
                            <p className="text-[10px] text-slate-400">{std.rollNo}</p>
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5 font-medium text-slate-700">
                        {std.hostelBlock} • <span className="font-bold text-slate-900">{std.roomNo}</span>
                      </td>

                      <td className="p-3.5 text-center">
                        <span className="font-bold text-emerald-700">{bill.optedInMeals} Eaten</span>
                        <span className="text-slate-400 mx-1">/</span>
                        <span className="font-medium text-slate-500">{bill.optedOutMeals} Off</span>
                      </td>

                      <td className="p-3.5 text-right font-semibold text-slate-800">
                        ₹{bill.consumedCost}
                      </td>

                      <td className="p-3.5 text-right font-bold text-emerald-600">
                        - ₹{bill.rebateSaved}
                      </td>

                      <td className="p-3.5 text-right font-semibold text-amber-700">
                        ₹{bill.guestCharges}
                      </td>

                      <td className="p-3.5 text-right font-black text-slate-900 text-sm">
                        ₹{bill.totalBill}
                      </td>

                      <td className="p-3.5 text-right font-bold">
                        <span className={bill.depositBalance >= 0 ? 'text-emerald-700' : 'text-rose-600'}>
                          ₹{bill.depositBalance}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-slate-900 text-white font-bold">
                <tr>
                  <td className="p-3.5 text-sm" colSpan={6}>Grand Total Net Mess Bill Collection</td>
                  <td className="p-3.5 text-right text-base text-orange-400">
                    ₹{students.reduce((sum, std) => sum + calculateMonthlyBill(std.id).totalBill, 0).toLocaleString()}
                  </td>
                  <td className="p-3.5 text-right text-xs text-slate-400">Balanced</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

    </div>
  );
};
