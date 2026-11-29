export type UserRole = 'student' | 'admin';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

export interface StudentProfile {
  id: string;
  name: string;
  roomNo: string;
  hostelBlock: string;
  rollNo: string;
  email: string;
  avatar: string;
  dietaryPref: 'veg' | 'non-veg' | 'jain';
  phone: string;
  monthlyDeposit: number;
}

export interface DayMealSelection {
  date: string; // YYYY-MM-DD
  breakfast: boolean;
  lunch: boolean;
  dinner: boolean;
  snacks: boolean;
  isSickMeal?: boolean;
  sickMealType?: 'khichdi' | 'curd_rice' | 'soup_toast';
  sickMealNote?: string;
}

export interface StudentMealRecord {
  studentId: string;
  selections: Record<string, DayMealSelection>; // key: YYYY-MM-DD
}

export interface MenuItem {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  mealType: MealType;
  mainDish: string;
  items: string[];
  calories: number;
  isSpecial?: boolean;
  isVeg: boolean;
  timings: string;
  cutoffTime: string; // e.g. "22:00 Prev Day"
}

export interface GroceryExpense {
  id: string;
  date: string;
  category: 'Vegetables & Fruits' | 'Dairy & Milk' | 'Grains & Pulses' | 'Spices & Oil' | 'LPG & Fuel' | 'Kitchen Staff & Misc';
  description: string;
  amount: number;
  invoiceNo?: string;
  vendorName?: string;
  addedBy: string;
}

export interface GuestMealBooking {
  id: string;
  studentId: string;
  studentName: string;
  roomNo: string;
  date: string;
  mealType: MealType;
  guestName: string;
  count: number;
  pricePerPlate: number;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
}

export interface MessComplaint {
  id: string;
  studentId: string;
  studentName: string;
  roomNo: string;
  date: string;
  mealType: MealType;
  category: 'Food Quality' | 'Hygiene' | 'Quantity' | 'Timings' | 'Staff Behavior';
  subject: string;
  description: string;
  rating: number; // 1 to 5
  status: 'pending' | 'in-progress' | 'resolved';
  adminReply?: string;
  createdAt: string;
}

export interface MessCutoffConfig {
  breakfastCutoff: string; // e.g. "22:00" (previous night)
  lunchCutoff: string;     // e.g. "08:30" (same day)
  dinnerCutoff: string;    // e.g. "15:00" (same day)
  snacksCutoff: string;    // e.g. "14:00" (same day)
  guestPlateRates: {
    breakfast: number;
    lunch: number;
    dinner: number;
    snacks: number;
  };
  fixedMonthlyCost: number; // Maintenance, cook salary, electricity fixed share per student
}

// ===================== CHAT / MESSAGING =====================

export type ChatType = 'direct' | 'group';

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  senderAvatar?: string;
  text: string;
  timestamp: string; // ISO string
}

export interface ChatThread {
  id: string;
  type: ChatType;
  title: string;
  /** For direct chats: the student this thread belongs to */
  studentId?: string;
  /** For group chats: the hostel block or room grouping key */
  groupKey?: string;
  participantIds: string[];
  participantNames: string[];
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount: number;
  createdAt: string;
  /** Set when the thread was auto-created from a complaint/feedback */
  complaintId?: string;
  complaintSubject?: string;
}
