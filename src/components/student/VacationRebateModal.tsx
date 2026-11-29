import React, { useState } from 'react';
import { useMess } from '../../context/MessContext';
import { CalendarRange, ShieldAlert, CheckCircle2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface VacationRebateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const VacationRebateModal: React.FC<VacationRebateModalProps> = ({ open, onOpenChange }) => {
  const { currentStudent, toggleDateRange, selectedDate } = useMess();
  const [startDate, setStartDate] = useState<string>(selectedDate);
  const [endDate, setEndDate] = useState<string>(selectedDate);
  const [isOptIn, setIsOptIn] = useState<boolean>(false); // false = Turn OFF meals (Vacation rebate)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toggleDateRange(currentStudent.id, startDate, endDate, isOptIn);
    onOpenChange(false);
  };

  // Calculate day difference
  const getDaysCount = () => {
    const s = new Date(startDate);
    const e = new Date(endDate);
    if (isNaN(s.getTime()) || isNaN(e.getTime()) || s > e) return 0;
    const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 3600 * 24)) + 1;
    return diff;
  };

  const daysCount = getDaysCount();
  const estimatedSavings = daysCount * 4 * 42; // ~₹168 per day rebate (4 meals)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-amber-800">
            <CalendarRange className="w-5 h-5 text-amber-600" />
            Vacation & Leave Meal Opt-out
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Going home for the weekend or semester break? Bulk turn OFF meals to pause kitchen prep and claim instant rebate credit.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-semibold text-slate-700">Leave Start Date</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 h-9 text-xs"
                required
              />
            </div>
            <div>
              <Label className="text-xs font-semibold text-slate-700">Return Date</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1 h-9 text-xs"
                required
              />
            </div>
          </div>

          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-1 text-xs text-amber-900">
            <div className="flex items-center justify-between font-bold">
              <span>Total Leave Duration:</span>
              <span className="text-sm text-amber-800">{daysCount} Day(s)</span>
            </div>
            {!isOptIn && (
              <div className="flex items-center justify-between text-slate-700 pt-1 border-t border-amber-200/60">
                <span>Estimated Rebate Saving:</span>
                <span className="font-extrabold text-emerald-700">₹{estimatedSavings}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsOptIn(false)}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold border transition-all ${
                !isOptIn
                  ? 'bg-rose-50 border-rose-300 text-rose-800 shadow-sm'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              Pause All Meals (Leave)
            </button>

            <button
              type="button"
              onClick={() => setIsOptIn(true)}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold border transition-all ${
                isOptIn
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 shadow-sm'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              Resume All Meals
            </button>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="h-8 text-xs">
              Cancel
            </Button>
            <Button type="submit" className="bg-amber-600 hover:bg-amber-700 text-white font-semibold h-8 text-xs">
              Apply Date Range
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
