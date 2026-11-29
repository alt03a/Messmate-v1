import React from 'react';
import { useMess } from '../../context/MessContext';
import { MealType } from '../../types/mess';
import { Coffee, Utensils, Moon, Sparkles, AlertCircle, HeartPulse, ShieldAlert, CheckCircle2, XCircle } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface MealToggleCardProps {
  onOpenSickMeal: () => void;
  onOpenVacationRebate: () => void;
}

export const MealToggleCard: React.FC<MealToggleCardProps> = ({ onOpenSickMeal, onOpenVacationRebate }) => {
  const {
    currentStudent,
    selectedDate,
    menuItems,
    getMealSelection,
    toggleMeal,
    toggleAllMealsForDate,
  } = useMess();

  const selection = getMealSelection(currentStudent.id, selectedDate);

  // Get day of week for selectedDate
  const getDayName = (dateStr: string) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const d = new Date(dateStr);
    return days[d.getDay()] as any;
  };

  const dayName = getDayName(selectedDate);
  const todaysMenu = menuItems.filter(m => m.day === dayName);

  const getMenuForType = (type: MealType) => {
    return todaysMenu.find(m => m.mealType === type);
  };

  const mealsList: { key: MealType; title: string; icon: React.ReactNode; time: string; cutoff: string; color: string }[] = [
    {
      key: 'breakfast',
      title: 'Breakfast',
      icon: <Coffee className="w-5 h-5 text-amber-600" />,
      time: '07:30 AM - 09:30 AM',
      cutoff: 'Cutoff: 10:00 PM (Prev Night)',
      color: 'bg-amber-50/80 border-amber-200 text-amber-900',
    },
    {
      key: 'lunch',
      title: 'Lunch',
      icon: <Utensils className="w-5 h-5 text-orange-600" />,
      time: '12:30 PM - 02:30 PM',
      cutoff: 'Cutoff: 08:30 AM (Same Day)',
      color: 'bg-orange-50/80 border-orange-200 text-orange-900',
    },
    {
      key: 'snacks',
      title: 'Evening Snacks',
      icon: <Sparkles className="w-5 h-5 text-yellow-600" />,
      time: '05:00 PM - 06:15 PM',
      cutoff: 'Cutoff: 02:00 PM (Same Day)',
      color: 'bg-yellow-50/80 border-yellow-200 text-yellow-900',
    },
    {
      key: 'dinner',
      title: 'Dinner',
      icon: <Moon className="w-5 h-5 text-indigo-600" />,
      time: '07:45 PM - 09:45 PM',
      cutoff: 'Cutoff: 03:00 PM (Same Day)',
      color: 'bg-indigo-50/80 border-indigo-200 text-indigo-900',
    },
  ];

  const allOn = selection.breakfast && selection.lunch && selection.dinner && selection.snacks;
  const allOff = !selection.breakfast && !selection.lunch && !selection.dinner && !selection.snacks;

  return (
    <Card className="border-orange-100 shadow-sm overflow-hidden bg-white">
      <CardHeader className="bg-gradient-to-r from-orange-50/70 via-amber-50/40 to-white pb-4 border-b border-orange-100/60">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="text-lg font-bold text-slate-900">
                Daily Meal Attendance
              </CardTitle>
              <Badge className="bg-orange-500 text-white font-semibold text-xs">
                {dayName}, {selectedDate}
              </Badge>
            </div>
            <CardDescription className="text-xs text-slate-600 mt-0.5">
              Turn OFF meals before deadline to claim daily rebate of ~₹42 per meal.
            </CardDescription>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => toggleAllMealsForDate(currentStudent.id, selectedDate, !allOn)}
              className="h-8 text-xs font-medium border-slate-200 hover:bg-orange-50 hover:text-orange-700"
            >
              {allOn ? <XCircle className="w-3.5 h-3.5 mr-1 text-slate-500" /> : <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />}
              {allOn ? 'Turn OFF All' : 'Turn ON All'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={onOpenSickMeal}
              className="h-8 text-xs font-medium border-rose-200 bg-rose-50/60 text-rose-700 hover:bg-rose-100"
            >
              <HeartPulse className="w-3.5 h-3.5 mr-1 text-rose-600" />
              Sick Diet Request
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={onOpenVacationRebate}
              className="h-8 text-xs font-medium border-amber-200 bg-amber-50/60 text-amber-800 hover:bg-amber-100"
            >
              <ShieldAlert className="w-3.5 h-3.5 mr-1 text-amber-600" />
              Vacation Opt-out
            </Button>
          </div>
        </div>

        {/* Sick Meal Indicator if active */}
        {selection.isSickMeal && (
          <div className="mt-3 p-2.5 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-between text-xs text-rose-800">
            <div className="flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-rose-600" />
              <div>
                <span className="font-bold">Sick Meal Active: </span>
                <span>{selection.sickMealType?.replace('_', ' ').toUpperCase()}</span>
                {selection.sickMealNote && <span className="italic text-rose-600 ml-1">("{selection.sickMealNote}")</span>}
              </div>
            </div>
            <Badge variant="outline" className="border-rose-300 text-rose-700 text-[10px]">
              Kitchen Notified
            </Badge>
          </div>
        )}
      </CardHeader>

      <CardContent className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {mealsList.map((meal) => {
          const menuItem = getMenuForType(meal.key);
          const isMealOn = selection[meal.key];

          return (
            <div
              key={meal.key}
              className={`relative rounded-xl p-4 border transition-all ${
                isMealOn 
                  ? 'bg-white border-orange-200 shadow-sm ring-1 ring-orange-100' 
                  : 'bg-slate-50/80 border-slate-200 opacity-75'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${meal.color}`}>
                    {meal.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-slate-900">{meal.title}</h4>
                      {menuItem?.isSpecial && (
                        <Badge className="bg-amber-500 text-white text-[10px] px-1.5 py-0 font-semibold">
                          Special
                        </Badge>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500">{meal.time}</p>
                  </div>
                </div>

                {/* Toggle Switch */}
                <div className="flex items-center gap-2 bg-slate-100/80 p-1.5 rounded-xl border border-slate-200">
                  <span className={`text-[11px] font-bold px-1.5 ${isMealOn ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {isMealOn ? 'EATING' : 'OPT-OUT'}
                  </span>
                  <Switch
                    checked={isMealOn}
                    onCheckedChange={() => toggleMeal(currentStudent.id, selectedDate, meal.key)}
                    className="data-[state=checked]:bg-emerald-500"
                  />
                </div>
              </div>

              {/* Dish info preview */}
              <div className="mt-3 pt-3 border-t border-slate-100">
                {menuItem ? (
                  <div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-800 line-clamp-1">
                        {menuItem.mainDish}
                      </p>
                      <span className="text-[10px] text-slate-500 font-medium">{menuItem.calories} kcal</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {menuItem.items.slice(0, 3).map((item, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium"
                        >
                          {item}
                        </span>
                      ))}
                      {menuItem.items.length > 3 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500">
                          +{menuItem.items.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No menu details published for this meal.</p>
                )}
              </div>

              {/* Cutoff timing note */}
              <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500 bg-slate-50 px-2.5 py-1 rounded-md">
                <div className="flex items-center gap-1 text-amber-700">
                  <AlertCircle className="w-3 h-3 text-amber-600" />
                  <span>{meal.cutoff}</span>
                </div>
                {isMealOn ? (
                  <span className="text-emerald-700 font-semibold">Plate Counted (+1)</span>
                ) : (
                  <span className="text-slate-500 font-semibold">Rebate Claimed (₹42)</span>
                )}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};
