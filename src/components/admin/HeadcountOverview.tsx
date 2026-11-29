import React, { useState } from 'react';
import { useMess } from '../../context/MessContext';
import { MealType } from '../../types/mess';
import { 
  Users, 
  Coffee, 
  Utensils, 
  Moon, 
  Sparkles, 
  HeartPulse, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Filter,
  Building,
  ChefHat
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export const HeadcountOverview: React.FC = () => {
  const { selectedDate, students, getHeadcountForDate, getMealSelection, cutoffConfig } = useMess();
  const headcounts = getHeadcountForDate(selectedDate);

  const [selectedMeal, setSelectedMeal] = useState<MealType>('lunch');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [blockFilter, setBlockFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'opted-in' | 'opted-out' | 'sick'>('all');

  const totalStudents = students.length;

  const mealCards: { key: MealType; label: string; icon: React.ReactNode; time: string; color: string }[] = [
    { key: 'breakfast', label: 'Breakfast', icon: <Coffee className="w-4 h-4 text-amber-600" />, time: '07:30 - 09:30 AM', color: 'bg-amber-50 text-amber-900 border-amber-200' },
    { key: 'lunch', label: 'Lunch', icon: <Utensils className="w-4 h-4 text-orange-600" />, time: '12:30 - 02:30 PM', color: 'bg-orange-50 text-orange-900 border-orange-200' },
    { key: 'snacks', label: 'Snacks', icon: <Sparkles className="w-4 h-4 text-yellow-600" />, time: '05:00 - 06:15 PM', color: 'bg-yellow-50 text-yellow-900 border-yellow-200' },
    { key: 'dinner', label: 'Dinner', icon: <Moon className="w-4 h-4 text-indigo-600" />, time: '07:45 - 09:45 PM', color: 'bg-indigo-50 text-indigo-900 border-indigo-200' },
  ];

  // Filter student list
  const filteredStudents = students.filter((std) => {
    const sel = getMealSelection(std.id, selectedDate);
    const isOptedIn = sel[selectedMeal];
    const isSick = sel.isSickMeal;

    if (blockFilter !== 'all' && std.hostelBlock !== blockFilter) return false;

    if (statusFilter === 'opted-in' && !isOptedIn) return false;
    if (statusFilter === 'opted-out' && isOptedIn) return false;
    if (statusFilter === 'sick' && !isSick) return false;

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      return (
        std.name.toLowerCase().includes(q) ||
        std.roomNo.toLowerCase().includes(q) ||
        std.rollNo.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Count sick meals for selectedDate
  const sickCount = students.filter(std => getMealSelection(std.id, selectedDate).isSickMeal).length;

  return (
    <div className="space-y-6">
      
      {/* Headcount Stat Cards per Meal Session */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {mealCards.map((mc) => {
          const hc = headcounts[mc.key];
          const isSelected = selectedMeal === mc.key;

          return (
            <Card
              key={mc.key}
              onClick={() => setSelectedMeal(mc.key)}
              className={`cursor-pointer transition-all border ${
                isSelected
                  ? 'ring-2 ring-orange-500 border-orange-500 shadow-md bg-white'
                  : 'bg-white hover:border-orange-300'
              }`}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${mc.color}`}>
                      {mc.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-900">{mc.label}</h4>
                      <p className="text-[10px] text-slate-500">{mc.time}</p>
                    </div>
                  </div>
                  {isSelected && (
                    <Badge className="bg-orange-500 text-white text-[10px]">Active View</Badge>
                  )}
                </div>

                <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-3">
                  <div>
                    <span className="text-2xl font-black text-slate-900">{hc.optedIn}</span>
                    <span className="text-xs text-slate-500 font-medium ml-1">/ {totalStudents} Plates</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-emerald-600 block">{Math.round((hc.optedIn / totalStudents) * 100)}% Eating</span>
                    <span className="text-[10px] text-slate-400">{hc.optedOut} Opted-Out</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Roster & Kitchen Preparation Sheet */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="pb-3 border-b border-slate-100">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ChefHat className="w-5 h-5 text-orange-500" />
                Kitchen Preparation Roster: {selectedMeal.toUpperCase()} ({selectedDate})
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Live resident meal attendance & special sick diet orders logged before cutoff deadline.
              </CardDescription>
            </div>

            {sickCount > 0 && (
              <Badge className="bg-rose-500 text-white font-bold text-xs py-1 px-3">
                <HeartPulse className="w-3.5 h-3.5 mr-1" />
                {sickCount} Special Sick Diets Logged Today
              </Badge>
            )}
          </div>

          {/* Filters Bar */}
          <div className="mt-4 flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <Input
                placeholder="Search student name, room or roll no..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-9 text-xs bg-slate-50 border-slate-200"
              />
            </div>

            <Select value={blockFilter} onValueChange={setBlockFilter}>
              <SelectTrigger className="w-full sm:w-44 h-9 text-xs bg-slate-50">
                <SelectValue placeholder="Hostel Block" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Blocks</SelectItem>
                <SelectItem value="Block A (Boys)">Block A (Boys)</SelectItem>
                <SelectItem value="Block B (Girls)">Block B (Girls)</SelectItem>
                <SelectItem value="Block C (Boys)">Block C (Boys)</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={(val: any) => setStatusFilter(val)}>
              <SelectTrigger className="w-full sm:w-44 h-9 text-xs bg-slate-50">
                <SelectValue placeholder="Meal Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="opted-in">Opted-In (Eating)</SelectItem>
                <SelectItem value="opted-out">Opted-Out (Rebate)</SelectItem>
                <SelectItem value="sick">Sick Diet Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-3.5">Student Details</th>
                  <th className="p-3.5">Block / Room</th>
                  <th className="p-3.5">Diet Preference</th>
                  <th className="p-3.5">{selectedMeal.toUpperCase()} Status</th>
                  <th className="p-3.5">Special Diet Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-400 italic">
                      No students matching the selected filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((std) => {
                    const sel = getMealSelection(std.id, selectedDate);
                    const isMealOn = sel[selectedMeal];
                    const isSick = sel.isSickMeal;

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

                        <td className="p-3.5">
                          <Badge variant="outline" className={`text-[10px] uppercase ${
                            std.dietaryPref === 'veg' ? 'border-emerald-300 bg-emerald-50 text-emerald-800' :
                            std.dietaryPref === 'jain' ? 'border-amber-300 bg-amber-50 text-amber-800' :
                            'border-rose-300 bg-rose-50 text-rose-800'
                          }`}>
                            {std.dietaryPref}
                          </Badge>
                        </td>

                        <td className="p-3.5">
                          {isSick ? (
                            <Badge className="bg-rose-500 text-white text-[10px] flex items-center gap-1 w-fit">
                              <HeartPulse className="w-3 h-3" />
                              Sick Diet ({sel.sickMealType?.replace('_', ' ')})
                            </Badge>
                          ) : isMealOn ? (
                            <Badge className="bg-emerald-500 text-white text-[10px] flex items-center gap-1 w-fit">
                              <CheckCircle2 className="w-3 h-3" />
                              Opted-In (Eating)
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="bg-slate-200 text-slate-700 text-[10px] flex items-center gap-1 w-fit">
                              <XCircle className="w-3 h-3 text-slate-500" />
                              Opted-Out (Rebate)
                            </Badge>
                          )}
                        </td>

                        <td className="p-3.5 text-slate-600">
                          {isSick ? (
                            <span className="font-medium text-rose-700 text-[11px] italic">
                              "{sel.sickMealNote || 'Bland diet request'}"
                            </span>
                          ) : (
                            <span className="text-slate-400 text-[11px]">Regular meal</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

    </div>
  );
};
