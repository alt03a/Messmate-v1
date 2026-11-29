import React, { useState } from 'react';
import { useMess } from '../../context/MessContext';
import { MessComplaint } from '../../types/mess';
import { Star, MessageSquare, CheckCircle, Clock, Send, ShieldAlert, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export const ComplaintsInbox: React.FC = () => {
  const { complaints, updateComplaintStatus } = useMess();

  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  const filteredComplaints = complaints.filter(c => {
    if (filterStatus !== 'all' && c.status !== filterStatus) return false;
    if (filterCategory !== 'all' && c.category !== filterCategory) return false;
    return true;
  });

  const handleReplySubmit = (id: string) => {
    const text = replyText[id];
    if (!text || !text.trim()) return;

    updateComplaintStatus(id, 'resolved', text);
    setReplyText(prev => ({ ...prev, [id]: '' }));
  };

  const avgRating = (complaints.reduce((sum, c) => sum + c.rating, 0) / (complaints.length || 1)).toFixed(1);

  return (
    <div className="space-y-6">
      
      {/* Top Banner Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-amber-200 bg-amber-50/40">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-amber-800">Average Student Meal Rating</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-2xl font-black text-amber-900">{avgRating}</span>
                <div className="flex text-amber-500">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star key={star} className={`w-4 h-4 ${star <= Math.round(Number(avgRating)) ? 'fill-amber-400' : 'text-slate-300'}`} />
                  ))}
                </div>
              </div>
              <p className="text-[10px] text-amber-700 mt-0.5">Based on resident food reviews</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-100 text-amber-700">
              <Star className="w-6 h-6 fill-amber-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Feedback Received</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{complaints.length}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">From hostel residents</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-100 text-slate-700">
              <MessageSquare className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 bg-emerald-50/40">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-emerald-800">Resolution Rate</p>
              <p className="text-2xl font-black text-emerald-600 mt-1">
                {Math.round((complaints.filter(c => c.status === 'resolved').length / (complaints.length || 1)) * 100)}%
              </p>
              <p className="text-[10px] text-emerald-700 mt-0.5">Action taken & chef briefed</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-100 text-emerald-700">
              <CheckCircle className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Feedback List */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-orange-500" />
              Resident Feedback & Complaints Inbox ({filteredComplaints.length})
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Review meal ratings, hygiene notes, or portion size concerns and respond with corrective action.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="h-8 text-xs bg-slate-50 w-32">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in-progress">In Review</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="h-8 text-xs bg-slate-50 w-36">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Food Quality">Food Quality</SelectItem>
                <SelectItem value="Hygiene">Hygiene</SelectItem>
                <SelectItem value="Quantity">Quantity</SelectItem>
                <SelectItem value="Timings">Timings</SelectItem>
                <SelectItem value="Staff Behavior">Staff Behavior</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="p-4 sm:p-6 space-y-4">
          {filteredComplaints.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-8 text-center">
              No feedback entries matching selected filters.
            </p>
          ) : (
            filteredComplaints.map((comp) => (
              <div
                key={comp.id}
                className={`p-4 rounded-xl border transition-all ${
                  comp.status === 'resolved'
                    ? 'bg-slate-50/60 border-slate-200'
                    : 'bg-orange-50/30 border-orange-200 ring-1 ring-orange-100'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex text-amber-500">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star key={star} className={`w-3.5 h-3.5 ${star <= comp.rating ? 'fill-amber-400' : 'text-slate-300'}`} />
                      ))}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{comp.subject}</h4>
                      <p className="text-[11px] text-slate-500">
                        By <span className="font-bold text-slate-800">{comp.studentName}</span> ({comp.roomNo}) • {comp.date} ({comp.mealType.toUpperCase()})
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] font-semibold border-slate-300">
                      {comp.category}
                    </Badge>
                    {comp.status === 'resolved' ? (
                      <Badge className="bg-emerald-500 text-white text-[10px]">Resolved</Badge>
                    ) : comp.status === 'in-progress' ? (
                      <Badge className="bg-amber-500 text-white text-[10px]">In Review</Badge>
                    ) : (
                      <Badge variant="destructive" className="text-[10px]">Pending Action</Badge>
                    )}
                  </div>
                </div>

                <div className="mt-3 bg-white p-3 rounded-lg border border-slate-200 text-xs text-slate-700">
                  "{comp.description}"
                </div>

                {comp.adminReply ? (
                  <div className="mt-3 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                    <span className="font-bold block text-emerald-800">Mess Supervisor Action / Response:</span>
                    <span className="mt-0.5 block">{comp.adminReply}</span>
                  </div>
                ) : (
                  <div className="mt-3 pt-3 border-t border-slate-200 space-y-2">
                    <Textarea
                      placeholder="Type official supervisor action or response for student..."
                      value={replyText[comp.id] || ''}
                      onChange={(e) => setReplyText({ ...replyText, [comp.id]: e.target.value })}
                      className="text-xs bg-white h-16"
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateComplaintStatus(comp.id, 'in-progress')}
                        className="h-7 text-xs border-amber-300 text-amber-800 hover:bg-amber-50"
                      >
                        Mark In Review
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleReplySubmit(comp.id)}
                        className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                      >
                        <Send className="w-3 h-3 mr-1" />
                        Submit Response & Resolve
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>

    </div>
  );
};
