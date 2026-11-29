import React, { useState } from 'react';
import { useMess } from '../../context/MessContext';
import { MenuItem, MealType } from '../../types/mess';
import { Utensils, Edit3, Save, X, Plus, Sparkles, Coffee, Moon, Flame } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

export const MenuManager: React.FC = () => {
  const { menuItems, updateMenuItem } = useMess();
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

  const [selectedDay, setSelectedDay] = useState<string>('Monday');
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Form states when editing
  const [mainDish, setMainDish] = useState<string>('');
  const [itemsString, setItemsString] = useState<string>('');
  const [calories, setCalories] = useState<number>(500);
  const [isVeg, setIsVeg] = useState<boolean>(true);
  const [isSpecial, setIsSpecial] = useState<boolean>(false);
  const [timings, setTimings] = useState<string>('');
  const [cutoffTime, setCutoffTime] = useState<string>('');

  const dayItems = menuItems.filter(m => m.day === selectedDay);

  const handleOpenEdit = (item: MenuItem) => {
    setEditingItem(item);
    setMainDish(item.mainDish);
    setItemsString(item.items.join(', '));
    setCalories(item.calories);
    setIsVeg(item.isVeg);
    setIsSpecial(!!item.isSpecial);
    setTimings(item.timings);
    setCutoffTime(item.cutoffTime);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const updated: MenuItem = {
      ...editingItem,
      mainDish,
      items: itemsString.split(',').map(s => s.trim()).filter(Boolean),
      calories: Number(calories) || 500,
      isVeg,
      isSpecial,
      timings,
      cutoffTime,
    };

    updateMenuItem(updated);
    setEditingItem(null);
  };

  return (
    <div className="space-y-6">
      
      <Card className="border-slate-200 bg-white">
        <CardHeader className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Utensils className="w-5 h-5 text-orange-500" />
              Mess Weekly Menu Editor & Recipe Planner
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Customize daily dishes, ingredients list, caloric estimates, and meal cutoff deadlines.
            </CardDescription>
          </div>

          {/* Day Selector */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 overflow-x-auto">
            {days.map((day) => (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all whitespace-nowrap ${
                  selectedDay === day
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">
              Dishes Schedule for <span className="text-orange-600 font-extrabold">{selectedDay}</span>
            </h3>
            <Badge variant="outline" className="border-orange-200 bg-orange-50 text-orange-800 text-xs">
              4 Meals Configured
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {['breakfast', 'lunch', 'snacks', 'dinner'].map((mealKey) => {
              const item = dayItems.find(m => m.mealType === mealKey);
              if (!item) return null;

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border transition-all ${
                    item.isSpecial
                      ? 'bg-amber-50/50 border-amber-200'
                      : 'bg-white border-slate-200 hover:border-orange-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs uppercase tracking-wider text-slate-500">
                        {item.mealType}
                      </span>
                      {item.isSpecial && (
                        <Badge className="bg-amber-500 text-white text-[9px]">★ Special</Badge>
                      )}
                      {item.isVeg ? (
                        <Badge variant="outline" className="text-[9px] border-emerald-300 text-emerald-700 bg-emerald-50">VEG</Badge>
                      ) : (
                        <Badge variant="outline" className="text-[9px] border-rose-300 text-rose-700 bg-rose-50">NON-VEG</Badge>
                      )}
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleOpenEdit(item)}
                      className="h-7 text-xs border-slate-200 hover:bg-orange-50 hover:text-orange-700"
                    >
                      <Edit3 className="w-3.5 h-3.5 mr-1" />
                      Edit Menu
                    </Button>
                  </div>

                  <div className="mt-2">
                    <h4 className="font-bold text-sm text-slate-900">{item.mainDish}</h4>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {item.items.map((sub, idx) => (
                        <span key={idx} className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                    <span>Timings: {item.timings}</span>
                    <span className="font-semibold text-slate-700">~{item.calories} kcal</span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog Modal */}
      {editingItem && (
        <Dialog open={!!editingItem} onOpenChange={() => setEditingItem(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-slate-900">
                <Utensils className="w-5 h-5 text-orange-500" />
                Edit Dish: {editingItem.day} ({editingItem.mealType.toUpperCase()})
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Update dish details, side items, and cutoff timer displayed on student meal apps.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <Label className="text-xs font-semibold text-slate-700">Main Dish Name</Label>
                <Input
                  value={mainDish}
                  onChange={(e) => setMainDish(e.target.value)}
                  className="mt-1 h-9 text-xs"
                  required
                />
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700">Items / Sides (Comma Separated)</Label>
                <Input
                  value={itemsString}
                  onChange={(e) => setItemsString(e.target.value)}
                  placeholder="e.g. Paneer Butter Masala, Dal Tadka, Phulka Roti, Rice"
                  className="mt-1 h-9 text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold text-slate-700">Calorie Estimate (kcal)</Label>
                  <Input
                    type="number"
                    value={calories}
                    onChange={(e) => setCalories(Number(e.target.value))}
                    className="mt-1 h-9 text-xs"
                  />
                </div>

                <div>
                  <Label className="text-xs font-semibold text-slate-700">Cutoff Rule</Label>
                  <Input
                    value={cutoffTime}
                    onChange={(e) => setCutoffTime(e.target.value)}
                    placeholder="e.g. 08:30 AM Same Day"
                    className="mt-1 h-9 text-xs"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700">Serving Timings</Label>
                <Input
                  value={timings}
                  onChange={(e) => setTimings(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs">
                <div className="flex items-center gap-2">
                  <Switch checked={isVeg} onCheckedChange={setIsVeg} />
                  <span className="font-semibold text-slate-800">{isVeg ? 'Vegetarian Meal' : 'Non-Veg / Egg Special'}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Switch checked={isSpecial} onCheckedChange={setIsSpecial} />
                  <span className="font-semibold text-slate-800">Special Feast Tag</span>
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setEditingItem(null)} className="h-8 text-xs">
                  Cancel
                </Button>
                <Button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white font-semibold h-8 text-xs">
                  Save Menu Changes
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}

    </div>
  );
};
