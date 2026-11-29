import React, { useState } from 'react';
import { useMess } from '../../context/MessContext';
import { HeartPulse, Coffee, Check, AlertCircle } from 'lucide-react';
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

interface SickMealModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SickMealModal: React.FC<SickMealModalProps> = ({ open, onOpenChange }) => {
  const { currentStudent, selectedDate, requestSickMeal } = useMess();
  const [sickType, setSickType] = useState<'khichdi' | 'curd_rice' | 'soup_toast'>('khichdi');
  const [note, setNote] = useState<string>('Light stomach, minimal oil & spice');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    requestSickMeal(currentStudent.id, selectedDate, sickType, note);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-rose-800">
            <HeartPulse className="w-5 h-5 text-rose-600" />
            Special Sick Mess Diet Request
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Unwell or recovering? Request a bland, easily digestible meal cooked separately by our mess staff for {selectedDate}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs font-bold text-slate-700">Choose Recovery Meal Preference</Label>
            <RadioGroup value={sickType} onValueChange={(val: any) => setSickType(val)} className="space-y-2">
              <div className="flex items-center space-x-2 border rounded-lg p-3 bg-slate-50 hover:bg-rose-50/50 cursor-pointer">
                <RadioGroupItem value="khichdi" id="m-khichdi" />
                <Label htmlFor="m-khichdi" className="flex-1 text-xs cursor-pointer">
                  <span className="font-bold text-slate-900 block">Moong Dal Khichdi + Ghee + Curd</span>
                  <span className="text-slate-500 text-[11px]">Soft cooked rice and yellow lentils with mild cumin tempering.</span>
                </Label>
              </div>

              <div className="flex items-center space-x-2 border rounded-lg p-3 bg-slate-50 hover:bg-rose-50/50 cursor-pointer">
                <RadioGroupItem value="curd_rice" id="m-curdrice" />
                <Label htmlFor="m-curdrice" className="flex-1 text-xs cursor-pointer">
                  <span className="font-bold text-slate-900 block">South Indian Curd Rice + Boiled Potato</span>
                  <span className="text-slate-500 text-[11px]">Cooling yogurt rice with soft mustard seeds and roasted papad.</span>
                </Label>
              </div>

              <div className="flex items-center space-x-2 border rounded-lg p-3 bg-slate-50 hover:bg-rose-50/50 cursor-pointer">
                <RadioGroupItem value="soup_toast" id="m-souptoast" />
                <Label htmlFor="m-souptoast" className="flex-1 text-xs cursor-pointer">
                  <span className="font-bold text-slate-900 block">Clear Vegetable Soup + Plain Toast</span>
                  <span className="text-slate-500 text-[11px]">Nutritious warm broth with 2 slices of buttered white bread.</span>
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div>
            <Label className="text-xs font-medium text-slate-700">Special Instructions / Allergies</Label>
            <Input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. No chilli, deliver to Room A-304 if possible"
              className="mt-1 h-9 text-xs"
            />
          </div>

          <div className="p-2.5 bg-amber-50 rounded-lg border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>Sick meal requests automatically pause regular heavy spices & oily gravy options for Lunch and Dinner.</span>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="h-8 text-xs">
              Cancel
            </Button>
            <Button type="submit" className="bg-rose-600 hover:bg-rose-700 text-white font-semibold h-8 text-xs">
              Submit Sick Diet Request
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
