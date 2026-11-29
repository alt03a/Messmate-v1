import React, { useState } from 'react';
import { useMess } from '../../context/MessContext';
import { useChat } from '../../context/ChatContext';
import { MealType, MessComplaint } from '../../types/mess';
import { MessageSquare, Star, Send } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface FeedbackModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ open, onOpenChange }) => {
  const { currentStudent, selectedDate, submitComplaint } = useMess();
  const { createFeedbackThread } = useChat();

  const [category, setCategory] = useState<MessComplaint['category']>('Food Quality');
  const [mealType, setMealType] = useState<MealType>('lunch');
  const [subject, setSubject] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [rating, setRating] = useState<number>(4);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;

    submitComplaint({
      studentId: currentStudent.id,
      studentName: currentStudent.name,
      roomNo: currentStudent.roomNo,
      date: selectedDate,
      mealType,
      category,
      subject,
      description,
      rating,
    });

    // Auto-create a chat thread for this feedback
    createFeedbackThread(`cmp-${Date.now()}`, subject);

    setSubject('');
    setDescription('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-slate-900">
            <MessageSquare className="w-5 h-5 text-orange-500" />
            Submit Mess Feedback & Rating
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Share food quality ratings or report mess issues directly to Chief Supervisor Mr. Rajesh Kumar.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-semibold text-slate-700">Category</Label>
              <Select value={category} onValueChange={(val: any) => setCategory(val)}>
                <SelectTrigger className="mt-1 h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Food Quality">Food Quality & Taste</SelectItem>
                  <SelectItem value="Hygiene">Hygiene & Cleanliness</SelectItem>
                  <SelectItem value="Quantity">Portion Quantity</SelectItem>
                  <SelectItem value="Timings">Meal Timings</SelectItem>
                  <SelectItem value="Staff Behavior">Staff Behavior</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-semibold text-slate-700">Meal Session</Label>
              <Select value={mealType} onValueChange={(val: MealType) => setMealType(val)}>
                <SelectTrigger className="mt-1 h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="breakfast">Breakfast</SelectItem>
                  <SelectItem value="lunch">Lunch</SelectItem>
                  <SelectItem value="snacks">Evening Snacks</SelectItem>
                  <SelectItem value="dinner">Dinner</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label className="text-xs font-semibold text-slate-700 mb-1.5 block">Meal Rating</Label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs font-bold text-slate-600 ml-2">{rating} / 5 Stars</span>
            </div>
          </div>

          <div>
            <Label className="text-xs font-semibold text-slate-700">Subject Summary</Label>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Paneer gravy was too salty on Friday"
              className="mt-1 h-9 text-xs"
              required
            />
          </div>

          <div>
            <Label className="text-xs font-semibold text-slate-700">Detailed Feedback / Suggestions</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your experience or suggest improvements for the mess committee..."
              className="mt-1 text-xs h-20"
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="h-8 text-xs">
              Cancel
            </Button>
            <Button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white font-semibold h-8 text-xs">
              <Send className="w-3.5 h-3.5 mr-1" />
              Submit Feedback
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
