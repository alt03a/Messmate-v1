import React, { useState } from 'react';
import { useMess } from '../../context/MessContext';
import { MenuItem, MealType } from '../../types/mess';
import { Coffee, Utensils, Moon, Sparkles, Flame, CheckCircle, Leaf, Egg } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export const WeeklyMenuViewer: React.FC = () => {
  const { menuItems } = useMess();
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
  const [selectedDay, setSelectedDay] = useState<string>('Monday');
  const [dietFilter, setDietFilter] = useState<'all' | 'veg' | 'nonveg'>('all');

  const filteredItems = menuItems.filter(m => {
    if (m.day !== selectedDay) return false;
    if (dietFilter === 'veg' && !m.isVeg) return false;
    if (dietFilter === 'nonveg' && m.isVeg) return false;
    return true;
  });

  const getIconForType = (type: MealType) => {
    switch (type) {
      case 'breakfast': return <Coffee className="w-4 h-4 text-amber-600" />;
      case 'lunch': return <Utensils className="w-4 h-4 text-orange-600" />;
      case 'snacks': return <Sparkles className="w-4 h-4 text-yellow-600" />;
      case 'dinner': return <Moon className="w-4 h-4 text-indigo-600" />;
    }
  };

  return (
    <Card className="border-orange-100 shadow-sm bg-white">
      <CardHeader className="pb-3 border-b border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Utensils className="w-5 h-5 text-orange-500" />
              Hostel Mess Weekly Menu Schedule
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Nutritionally balanced meals prepared fresh daily with authentic regional flavors.
            </CardDescription>
          </div>

          {/* Diet Filter Switcher */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setDietFilter('all')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                dietFilter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Meals
            </button>
            <button
              onClick={() => setDietFilter('veg')}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                dietFilter === 'veg' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Leaf className="w-3 h-3" />
              Veg Only
            </button>
            <button
              onClick={() => setDietFilter('nonveg')}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                dietFilter === 'nonveg' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Egg className="w-3 h-3" />
              Special / Non-Veg
            </button>
          </div>
        </div>

        {/* Day Selector Tabs */}
        <div className="mt-4 overflow-x-auto pb-1">
          <div className="flex space-x-1 min-w-max border-b border-slate-100">
            {days.map((day) => (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`px-4 py-2 text-xs font-bold rounded-t-lg border-b-2 transition-all ${
                  selectedDay === day
                    ? 'border-orange-500 text-orange-600 bg-orange-50/60'
                    : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {['breakfast', 'lunch', 'snacks', 'dinner'].map((mealKey) => {
            const item = filteredItems.find(m => m.mealType === mealKey);

            if (!item) {
              return (
                <div key={mealKey} className="p-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 text-center">
                  <p className="text-xs text-slate-400 capitalize font-medium">No {mealKey} items matching filter</p>
                </div>
              );
            }

            return (
              <div
                key={item.id}
                className={`rounded-xl p-4 border transition-all ${
                  item.isSpecial
                    ? 'bg-gradient-to-br from-amber-50/60 to-orange-50/40 border-amber-200 ring-1 ring-amber-300/40'
                    : 'bg-white border-slate-200 hover:border-orange-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-slate-100">
                      {getIconForType(item.mealType)}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">{item.mealType}</h4>
                      <p className="text-xs font-semibold text-slate-700">{item.timings}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {item.isVeg ? (
                      <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-700 text-[10px] flex items-center gap-1">
                        <Leaf className="w-2.5 h-2.5 text-emerald-600" />
                        VEG
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="border-rose-300 bg-rose-50 text-rose-700 text-[10px] flex items-center gap-1">
                        <Egg className="w-2.5 h-2.5 text-rose-600" />
                        NON-VEG / EGG
                      </Badge>
                    )}
                    {item.isSpecial && (
                      <Badge className="bg-amber-500 text-white text-[10px]">
                        ★ Special
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="mt-3">
                  <h3 className="text-sm font-bold text-slate-900">{item.mainDish}</h3>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {item.items.map((sub, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1 text-slate-600">
                    <Flame className="w-3 h-3 text-orange-500" />
                    Approx {item.calories} Calories
                  </span>
                  <span className="text-slate-400 font-medium">Cutoff: {item.cutoffTime}</span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
