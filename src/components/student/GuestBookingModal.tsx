import React, { useState } from 'react';
import { useMess } from '../../context/MessContext';
import { MealType } from '../../types/mess';
import { Users, Calendar, Utensils, X, PlusCircle, Trash2, CheckCircle2 } from 'lucide-react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

interface GuestBookingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const GuestBookingModal: React.FC<GuestBookingModalProps> = ({ open, onOpenChange }) => {
  const { currentStudent, guestBookings, addGuestBooking, cancelGuestBooking, cutoffConfig, selectedDate } = useMess();

  const [date, setDate] = useState<string>(selectedDate);
  const [mealType, setMealType] = useState<MealType>('dinner');
  const [guestName, setGuestName] = useState<string>('');
  const [count, setCount] = useState<number>(1);

  const pricePerPlate = cutoffConfig.guestPlateRates[mealType] || 90;
  const totalAmount = pricePerPlate * count;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;

    addGuestBooking({
      date,
      mealType,
      guestName,
      count,
    });

    setGuestName('');
    setCount(1);
  };

  const studentBookings = guestBookings.filter(g => g.studentId === currentStudent.id);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-slate-900">
            <Users className="w-5 h-5 text-orange-500" />
            Guest Meal Plate Reservation
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Hostel residents can reserve additional meal coupons for visiting parents or friends. Charges will be added to your monthly mess ledger.
          </DialogDescription>
        </DialogHeader>

        {/* New Booking Form */}
        <form onSubmit={handleSubmit} className="space-y-4 bg-orange-50/50 p-4 rounded-xl border border-orange-100">
          <h4 className="text-xs font-bold uppercase tracking-wider text-orange-800 flex items-center gap-1.5">
            <PlusCircle className="w-3.5 h-3.5 text-orange-600" />
            New Guest Coupon Request
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-medium text-slate-700">Date</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 h-9 text-xs bg-white"
                required
              />
            </div>

            <div>
              <Label className="text-xs font-medium text-slate-700">Meal Time</Label>
              <Select value={mealType} onValueChange={(val: MealType) => setMealType(val)}>
                <SelectTrigger className="mt-1 h-9 text-xs bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="breakfast">Breakfast (₹50/plate)</SelectItem>
                  <SelectItem value="lunch">Lunch (₹90/plate)</SelectItem>
                  <SelectItem value="snacks">Evening Snacks (₹35/plate)</SelectItem>
                  <SelectItem value="dinner">Dinner (₹100/plate)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <Label className="text-xs font-medium text-slate-700">Guest Name / Relation</Label>
              <Input
                placeholder="e.g. Ramesh Sharma (Father)"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="mt-1 h-9 text-xs bg-white"
                required
              />
            </div>

            <div>
              <Label className="text-xs font-medium text-slate-700">Number of Plates</Label>
              <Input
                type="number"
                min={1}
                max={5}
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value) || 1)}
                className="mt-1 h-9 text-xs bg-white"
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-orange-200/60 text-xs">
            <div>
              <span className="text-slate-600">Rate: ₹{pricePerPlate}/plate • </span>
              <span className="font-bold text-orange-700">Total: ₹{totalAmount}</span>
            </div>
            <Button type="submit" size="sm" className="bg-orange-500 hover:bg-orange-600 text-white font-semibold h-8 text-xs">
              Confirm Guest Plate
            </Button>
          </div>
        </form>

        {/* Existing Guest Bookings List */}
        <div className="mt-4">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Your Active Guest Reservations ({studentBookings.length})
          </h4>

          {studentBookings.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-2">No guest bookings recorded for this month.</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {studentBookings.map((gb) => (
                <div
                  key={gb.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-white text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{gb.guestName}</span>
                      <Badge variant="outline" className="text-[10px] uppercase border-slate-300">
                        {gb.mealType}
                      </Badge>
                      {gb.status === 'confirmed' ? (
                        <Badge className="bg-emerald-500 text-white text-[10px]">Confirmed</Badge>
                      ) : (
                        <Badge variant="destructive" className="text-[10px]">Cancelled</Badge>
                      )}
                    </div>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Date: {gb.date} • {gb.count} Plate(s) @ ₹{gb.pricePerPlate}/plate = ₹{gb.count * gb.pricePerPlate}
                    </p>
                  </div>

                  {gb.status === 'confirmed' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => cancelGuestBooking(gb.id)}
                      className="h-7 text-xs text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      Cancel
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
