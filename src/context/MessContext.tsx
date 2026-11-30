import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  UserRole, 
  MealType, 
  StudentProfile, 
  DayMealSelection, 
  MenuItem, 
  GroceryExpense, 
  GuestMealBooking, 
  MessComplaint, 
  MessCutoffConfig 
} from '../types/mess';
import { 
  INITIAL_STUDENTS, 
  INITIAL_MENU, 
  INITIAL_GROCERY_EXPENSES, 
  INITIAL_GUEST_BOOKINGS, 
  INITIAL_COMPLAINTS, 
  INITIAL_CUTOFF_CONFIG 
} from '../data/mockData';
import { toast } from 'sonner';
import { useAuth } from './AuthContext';

interface MessContextType {
  currentRole: UserRole;
  students: StudentProfile[];
  currentStudent: StudentProfile;
  setCurrentStudent: (student: StudentProfile) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  menuItems: MenuItem[];
  groceryExpenses: GroceryExpense[];
  guestBookings: GuestMealBooking[];
  complaints: MessComplaint[];
  cutoffConfig: MessCutoffConfig;
  
  // Student Meal Toggles
  getMealSelection: (studentId: string, date: string) => DayMealSelection;
  toggleMeal: (studentId: string, date: string, mealType: MealType) => void;
  toggleAllMealsForDate: (studentId: string, date: string, status: boolean) => void;
  toggleDateRange: (studentId: string, startDate: string, endDate: string, status: boolean) => void;
  requestSickMeal: (studentId: string, date: string, type: 'khichdi' | 'curd_rice' | 'soup_toast', note: string) => void;
  
  // Guest Bookings
  addGuestBooking: (booking: { date: string; mealType: MealType; guestName: string; count: number }) => void;
  cancelGuestBooking: (id: string) => void;
  
  // Admin & Grocery
  addGroceryExpense: (expense: Omit<GroceryExpense, 'id'>) => void;
  deleteGroceryExpense: (id: string) => void;
  updateMenuItem: (item: MenuItem) => void;
  
  // Complaints
  submitComplaint: (complaint: Omit<MessComplaint, 'id' | 'createdAt' | 'status'>) => void;
  updateComplaintStatus: (id: string, status: MessComplaint['status'], reply?: string) => void;
  
  // Calculations
  getHeadcountForDate: (date: string) => {
    breakfast: { optedIn: number; optedOut: number };
    lunch: { optedIn: number; optedOut: number };
    dinner: { optedIn: number; optedOut: number };
    snacks: { optedIn: number; optedOut: number };
  };
  calculateMonthlyBill: (studentId: string) => {
    optedInMeals: number;
    optedOutMeals: number;
    mealRate: number;
    consumedCost: number;
    fixedOverhead: number;
    guestCharges: number;
    rebateSaved: number;
    totalBill: number;
    depositBalance: number;
  };
}

const MessContext = createContext<MessContextType | undefined>(undefined);

const getTodayString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const MessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, membership } = useAuth();
  const currentRole: UserRole = membership?.role === 'resident' ? 'student' : 'admin';
  const students = INITIAL_STUDENTS;
  const currentStudent: StudentProfile = {
    id: user?.id ?? '',
    name: profile?.full_name || user?.email || '',
    roomNo: membership?.room_number || profile?.room_no || '',
    hostelBlock: membership?.block_name || profile?.hostel_block || membership?.hostel?.name || '',
    rollNo: membership?.resident_code || profile?.roll_no || '',
    email: profile?.email || user?.email || '',
    avatar: profile?.avatar_path || '',
    dietaryPref: profile?.dietary_pref || 'veg',
    phone: profile?.phone || '',
    monthlyDeposit: profile?.monthly_deposit ?? 4500,
  };
  const setCurrentStudent = (_student: StudentProfile) => undefined;
  const [selectedDate, setSelectedDate] = useState<string>(getTodayString());
  
  // Local storage backed state
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    const saved = localStorage.getItem('mess_menu');
    return saved ? JSON.parse(saved) : INITIAL_MENU;
  });

  const [groceryExpenses, setGroceryExpenses] = useState<GroceryExpense[]>(() => {
    const saved = localStorage.getItem('mess_groceries');
    return saved ? JSON.parse(saved) : INITIAL_GROCERY_EXPENSES;
  });

  const [guestBookings, setGuestBookings] = useState<GuestMealBooking[]>(() => {
    const saved = localStorage.getItem('mess_guest_bookings');
    return saved ? JSON.parse(saved) : INITIAL_GUEST_BOOKINGS;
  });

  const [complaints, setComplaints] = useState<MessComplaint[]>(() => {
    const saved = localStorage.getItem('mess_complaints');
    return saved ? JSON.parse(saved) : INITIAL_COMPLAINTS;
  });

  const [cutoffConfig] = useState<MessCutoffConfig>(INITIAL_CUTOFF_CONFIG);

  // Student meal selections: record studentId -> date -> DayMealSelection
  const [mealSelections, setMealSelections] = useState<Record<string, Record<string, DayMealSelection>>>(() => {
    const saved = localStorage.getItem('mess_selections');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem('mess_menu', JSON.stringify(menuItems));
  }, [menuItems]);

  useEffect(() => {
    localStorage.setItem('mess_groceries', JSON.stringify(groceryExpenses));
  }, [groceryExpenses]);

  useEffect(() => {
    localStorage.setItem('mess_guest_bookings', JSON.stringify(guestBookings));
  }, [guestBookings]);

  useEffect(() => {
    localStorage.setItem('mess_complaints', JSON.stringify(complaints));
  }, [complaints]);

  useEffect(() => {
    localStorage.setItem('mess_selections', JSON.stringify(mealSelections));
  }, [mealSelections]);

  // Helper to get selection for student on date (default: all true)
  const getMealSelection = (studentId: string, date: string): DayMealSelection => {
    if (mealSelections[studentId] && mealSelections[studentId][date]) {
      return mealSelections[studentId][date];
    }
    return {
      date,
      breakfast: true,
      lunch: true,
      dinner: true,
      snacks: true,
    };
  };

  const toggleMeal = (studentId: string, date: string, mealType: MealType) => {
    const current = getMealSelection(studentId, date);
    const updated = {
      ...current,
      [mealType]: !current[mealType],
    };

    setMealSelections((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {}),
        [date]: updated,
      },
    }));

    const statusText = updated[mealType] ? 'ON' : 'OFF';
    toast.success(`${mealType.toUpperCase()} marked ${statusText} for ${date}`);
  };

  const toggleAllMealsForDate = (studentId: string, date: string, status: boolean) => {
    const updated: DayMealSelection = {
      date,
      breakfast: status,
      lunch: status,
      dinner: status,
      snacks: status,
    };

    setMealSelections((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {}),
        [date]: updated,
      },
    }));

    toast.info(`All meals set to ${status ? 'ON' : 'OFF'} for ${date}`);
  };

  const toggleDateRange = (studentId: string, startDate: string, endDate: string, status: boolean) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (start > end) {
      toast.error('Start date must be before or equal to End date');
      return;
    }

    const newSelectionsForStudent = { ...(mealSelections[studentId] || {}) };
    let count = 0;

    const curr = new Date(start);
    while (curr <= end) {
      const dateStr = curr.toISOString().split('T')[0];
      newSelectionsForStudent[dateStr] = {
        date: dateStr,
        breakfast: status,
        lunch: status,
        dinner: status,
        snacks: status,
      };
      curr.setDate(curr.getDate() + 1);
      count++;
    }

    setMealSelections((prev) => ({
      ...prev,
      [studentId]: newSelectionsForStudent,
    }));

    toast.success(`Updated ${count} days to ${status ? 'Meal ON' : 'Meal OFF (Rebate Active)'}`);
  };

  const requestSickMeal = (studentId: string, date: string, type: 'khichdi' | 'curd_rice' | 'soup_toast', note: string) => {
    const current = getMealSelection(studentId, date);
    const updated: DayMealSelection = {
      ...current,
      breakfast: false,
      lunch: true,
      dinner: true,
      isSickMeal: true,
      sickMealType: type,
      sickMealNote: note,
    };

    setMealSelections((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {}),
        [date]: updated,
      },
    }));

    toast.success(`Sick meal request (${type.replace('_', ' ')}) logged for Mess Staff!`);
  };

  const addGuestBooking = (bookingData: { date: string; mealType: MealType; guestName: string; count: number }) => {
    const rate = cutoffConfig.guestPlateRates[bookingData.mealType] || 80;
    const newBooking: GuestMealBooking = {
      id: `gb-${Date.now()}`,
      studentId: currentStudent.id,
      studentName: currentStudent.name,
      roomNo: currentStudent.roomNo,
      date: bookingData.date,
      mealType: bookingData.mealType,
      guestName: bookingData.guestName,
      count: bookingData.count,
      pricePerPlate: rate,
      status: 'confirmed',
      createdAt: new Date().toLocaleString(),
    };

    setGuestBookings((prev) => [newBooking, ...prev]);
    toast.success(`Guest plate (${bookingData.count}x ${bookingData.mealType.toUpperCase()}) reserved! Total: ₹${rate * bookingData.count}`);
  };

  const cancelGuestBooking = (id: string) => {
    setGuestBookings((prev) => prev.map(b => b.id === id ? { ...b, status: 'cancelled' } : b));
    toast.info('Guest booking cancelled');
  };

  const addGroceryExpense = (expense: Omit<GroceryExpense, 'id'>) => {
    const newExp: GroceryExpense = {
      ...expense,
      id: `exp-${Date.now()}`,
    };
    setGroceryExpenses((prev) => [newExp, ...prev]);
    toast.success(`Expense of ₹${expense.amount} added to Mess Ledger`);
  };

  const deleteGroceryExpense = (id: string) => {
    setGroceryExpenses((prev) => prev.filter(e => e.id !== id));
    toast.info('Grocery expense entry removed');
  };

  const updateMenuItem = (updatedItem: MenuItem) => {
    setMenuItems((prev) => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
    toast.success(`Updated menu for ${updatedItem.day} (${updatedItem.mealType.toUpperCase()})`);
  };

  const submitComplaint = (comp: Omit<MessComplaint, 'id' | 'createdAt' | 'status'>) => {
    const newComp: MessComplaint = {
      ...comp,
      id: `cmp-${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setComplaints((prev) => [newComp, ...prev]);
    toast.success('Mess feedback submitted to supervisor!');
  };

  const updateComplaintStatus = (id: string, status: MessComplaint['status'], reply?: string) => {
    setComplaints((prev) => prev.map(c => c.id === id ? { ...c, status, adminReply: reply ?? c.adminReply } : c));
    toast.success(`Complaint status updated to ${status}`);
  };

  const getHeadcountForDate = (date: string) => {
    let bIn = 0, bOut = 0;
    let lIn = 0, lOut = 0;
    let dIn = 0, dOut = 0;
    let sIn = 0, sOut = 0;

    students.forEach((std) => {
      const sel = getMealSelection(std.id, date);
      if (sel.breakfast) bIn++; else bOut++;
      if (sel.lunch) lIn++; else lOut++;
      if (sel.dinner) dIn++; else dOut++;
      if (sel.snacks) sIn++; else sOut++;
    });

    return {
      breakfast: { optedIn: bIn, optedOut: bOut },
      lunch: { optedIn: lIn, optedOut: lOut },
      dinner: { optedIn: dIn, optedOut: dOut },
      snacks: { optedIn: sIn, optedOut: sOut },
    };
  };

  const calculateMonthlyBill = (studentId: string) => {
    // Total grocery costs for month
    const totalGroceryCost = groceryExpenses.reduce((sum, item) => sum + item.amount, 0);
    // Total fixed cost for hostel
    const totalFixedOverhead = cutoffConfig.fixedMonthlyCost * students.length;
    const grandMessCost = totalGroceryCost + totalFixedOverhead;

    // Count student's opted-in & opted-out meals for the month (assume 30 days)
    let studentOptedInCount = 0;
    let studentOptedOutCount = 0;

    // Standard days in a month considered = 30 (4 meals/day = 120 total meal points)
    const days = 30;
    for (let i = 1; i <= days; i++) {
      const dayStr = `2025-05-${String(i).padStart(2, '0')}`;
      const sel = getMealSelection(studentId, dayStr);
      if (sel.breakfast) studentOptedInCount++; else studentOptedOutCount++;
      if (sel.lunch) studentOptedInCount++; else studentOptedOutCount++;
      if (sel.dinner) studentOptedInCount++; else studentOptedOutCount++;
      if (sel.snacks) studentOptedInCount += 0.5; else studentOptedOutCount += 0.5;
    }

    // Estimate per-meal variable rate
    const estimatedMealRate = 42; // ₹42 per main meal average
    const consumedCost = Math.round(studentOptedInCount * estimatedMealRate);
    const fixedOverhead = cutoffConfig.fixedMonthlyCost;

    // Guest charges for student
    const studentGuestTotal = guestBookings
      .filter(g => g.studentId === studentId && g.status === 'confirmed')
      .reduce((sum, g) => sum + (g.pricePerPlate * g.count), 0);

    const rebateSaved = Math.round(studentOptedOutCount * estimatedMealRate);
    const totalBill = consumedCost + fixedOverhead + studentGuestTotal;
    const depositBalance = currentStudent.monthlyDeposit - totalBill;

    return {
      optedInMeals: Math.round(studentOptedInCount),
      optedOutMeals: Math.round(studentOptedOutCount),
      mealRate: estimatedMealRate,
      consumedCost,
      fixedOverhead,
      guestCharges: studentGuestTotal,
      rebateSaved,
      totalBill,
      depositBalance,
    };
  };

  return (
    <MessContext.Provider
      value={{
        currentRole,
        students,
        currentStudent,
        setCurrentStudent,
        selectedDate,
        setSelectedDate,
        menuItems,
        groceryExpenses,
        guestBookings,
        complaints,
        cutoffConfig,
        getMealSelection,
        toggleMeal,
        toggleAllMealsForDate,
        toggleDateRange,
        requestSickMeal,
        addGuestBooking,
        cancelGuestBooking,
        addGroceryExpense,
        deleteGroceryExpense,
        updateMenuItem,
        submitComplaint,
        updateComplaintStatus,
        getHeadcountForDate,
        calculateMonthlyBill,
      }}
    >
      {children}
    </MessContext.Provider>
  );
};

export const useMess = () => {
  const ctx = useContext(MessContext);
  if (!ctx) throw new Error('useMess must be used within MessProvider');
  return ctx;
};
