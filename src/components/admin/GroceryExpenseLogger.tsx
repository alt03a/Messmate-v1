import React, { useState } from 'react';
import { useMess } from '../../context/MessContext';
import { GroceryExpense } from '../../types/mess';
import { 
  ShoppingBag, 
  PlusCircle, 
  Trash2, 
  Receipt, 
  Tag, 
  Calendar, 
  DollarSign, 
  PieChart, 
  Search,
  Building
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

export const GroceryExpenseLogger: React.FC = () => {
  const { groceryExpenses, addGroceryExpense, deleteGroceryExpense, selectedDate } = useMess();

  const [date, setDate] = useState<string>(selectedDate);
  const [category, setCategory] = useState<GroceryExpense['category']>('Vegetables & Fruits');
  const [description, setDescription] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [invoiceNo, setInvoiceNo] = useState<string>('');
  const [vendorName, setVendorName] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const totalMonthlySpend = groceryExpenses.reduce((sum, item) => sum + item.amount, 0);

  const categoriesList: GroceryExpense['category'][] = [
    'Vegetables & Fruits',
    'Dairy & Milk',
    'Grains & Pulses',
    'Spices & Oil',
    'LPG & Fuel',
    'Kitchen Staff & Misc',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0 || !description.trim()) return;

    addGroceryExpense({
      date,
      category,
      description,
      amount: numAmount,
      invoiceNo: invoiceNo || `INV-${Math.floor(1000 + Math.random() * 9000)}`,
      vendorName: vendorName || 'Local Supplier',
      addedBy: 'Rajesh Kumar (Mess Manager)',
    });

    setDescription('');
    setAmount('');
    setInvoiceNo('');
    setVendorName('');
  };

  const filteredExpenses = groceryExpenses.filter(e => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      e.description.toLowerCase().includes(q) ||
      e.category.toLowerCase().includes(q) ||
      (e.vendorName && e.vendorName.toLowerCase().includes(q)) ||
      (e.invoiceNo && e.invoiceNo.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      
      {/* Top Expense Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-orange-200 bg-gradient-to-br from-orange-50/60 to-white">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-orange-800">Total Grocery Procurement Spend</p>
              <p className="text-2xl font-black text-orange-600 mt-1">₹{totalMonthlySpend.toLocaleString()}</p>
              <p className="text-[10px] text-orange-700/80 mt-0.5">{groceryExpenses.length} Invoices logged this month</p>
            </div>
            <div className="p-3 rounded-xl bg-orange-500 text-white shadow-md shadow-orange-500/20">
              <ShoppingBag className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Average Daily Spend</p>
              <p className="text-2xl font-black text-slate-900 mt-1">₹{Math.round(totalMonthlySpend / 30).toLocaleString()}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Based on 30-day month average</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-100 text-slate-700">
              <PieChart className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 bg-emerald-50/40">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-emerald-800">Top Spend Category</p>
              <p className="text-lg font-bold text-emerald-900 mt-1">Grains & Pulses</p>
              <p className="text-[10px] text-emerald-700 mt-0.5">~35% of total mess budget</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-100 text-emerald-700">
              <Tag className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Form: Add New Invoice / Expense */}
        <Card className="border-orange-100 bg-white shadow-sm lg:col-span-1">
          <CardHeader className="bg-orange-50/50 pb-3 border-b border-orange-100">
            <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-orange-600" />
              Log Grocery & Procurement Expense
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Enter bill details for grains, vegetables, milk or cooking gas to include in bill split.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-4 space-y-3.5">
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <Label className="text-xs font-medium text-slate-700">Purchase Date</Label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1 h-9 text-xs"
                  required
                />
              </div>

              <div>
                <Label className="text-xs font-medium text-slate-700">Category</Label>
                <Select value={category} onValueChange={(val: any) => setCategory(val)}>
                  <SelectTrigger className="mt-1 h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categoriesList.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs font-medium text-slate-700">Expense Amount (₹)</Label>
                <Input
                  type="number"
                  placeholder="e.g. 14500"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="mt-1 h-9 text-xs"
                  required
                />
              </div>

              <div>
                <Label className="text-xs font-medium text-slate-700">Item Details & Quantity</Label>
                <Input
                  placeholder="e.g. Rice 100kg, Toor dal 50kg"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 h-9 text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs font-medium text-slate-700">Vendor / Shop Name</Label>
                  <Input
                    placeholder="e.g. Gupta Traders"
                    value={vendorName}
                    onChange={(e) => setVendorName(e.target.value)}
                    className="mt-1 h-8 text-xs"
                  />
                </div>
                <div>
                  <Label className="text-xs font-medium text-slate-700">Bill / Invoice No</Label>
                  <Input
                    placeholder="e.g. INV-9912"
                    value={invoiceNo}
                    onChange={(e) => setInvoiceNo(e.target.value)}
                    className="mt-1 h-8 text-xs"
                  />
                </div>
              </div>

              <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold h-9 text-xs mt-2">
                + Add Expense to Mess Ledger
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Table: Expense Procurement History */}
        <Card className="border-slate-200 bg-white lg:col-span-2">
          <CardHeader className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-orange-500" />
                Monthly Procurement Log & Invoices ({filteredExpenses.length})
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Itemized expense list verified for monthly bill calculation.
              </CardDescription>
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <Input
                placeholder="Search vendor or item..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 h-8 text-xs bg-slate-50"
              />
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="p-3">Date</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Description & Vendor</th>
                    <th className="p-3 text-right">Amount (₹)</th>
                    <th className="p-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredExpenses.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-slate-400 italic">
                        No expenses logged matching search.
                      </td>
                    </tr>
                  ) : (
                    filteredExpenses.map((exp) => (
                      <tr key={exp.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-3 font-medium text-slate-600 whitespace-nowrap">{exp.date}</td>

                        <td className="p-3">
                          <Badge variant="outline" className="text-[10px] border-slate-300 font-semibold bg-slate-50">
                            {exp.category}
                          </Badge>
                        </td>

                        <td className="p-3">
                          <p className="font-bold text-slate-900">{exp.description}</p>
                          <p className="text-[10px] text-slate-400">
                            Vendor: {exp.vendorName || 'Local'} • Invoice: {exp.invoiceNo}
                          </p>
                        </td>

                        <td className="p-3 text-right font-black text-slate-900">
                          ₹{exp.amount.toLocaleString()}
                        </td>

                        <td className="p-3 text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteGroceryExpense(exp.id)}
                            className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
};
