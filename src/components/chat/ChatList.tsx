import React from 'react';
import { useChat } from '../../context/ChatContext';
import { useMess } from '../../context/MessContext';
import { ChatThread } from '../../types/mess';
import { MessageSquare, Users, User, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface ChatListProps {
  onSelectThread: (threadId: string) => void;
}

export const ChatList: React.FC<ChatListProps> = ({ onSelectThread }) => {
  const { getThreadsForCurrentUser, activeThreadId, setActiveThreadId } = useChat();
  const { currentStudent, currentRole, students } = useMess();

  const threads = getThreadsForCurrentUser();

  const getDisplayName = (thread: ChatThread): string => {
    if (thread.type === 'group') return thread.title;
    // Direct: show the admin name for students, or the student name for admin
    if (currentRole === 'admin') {
      const std = students.find((s) => s.id === thread.studentId);
      return std ? std.name : thread.title;
    }
    return 'Mess Supervisor';
  };

  const getSubtitle = (thread: ChatThread): string => {
    if (thread.type === 'group') {
      return `${thread.participantNames.length} members • ${thread.groupKey}`;
    }
    if (currentRole === 'admin') {
      const std = students.find((s) => s.id === thread.studentId);
      return std ? `${std.roomNo} • ${std.hostelBlock}` : 'Direct message';
    }
    return 'Chief Supervisor: Rajesh Kumar';
  };

  const sorted = [...threads].sort((a, b) => {
    const at = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : new Date(a.createdAt).getTime();
    const bt = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : new Date(b.createdAt).getTime();
    return bt - at;
  });

  const handleSelect = (threadId: string) => {
    setActiveThreadId(threadId);
    onSelectThread(threadId);
  };

  return (
    <div className="space-y-3">
      {sorted.length === 0 ? (
        <div className="text-center py-12">
          <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500">No conversations yet.</p>
          <p className="text-xs text-slate-400 mt-1">
            Submit feedback or open your hostel block group chat.
          </p>
        </div>
      ) : (
        sorted.map((thread) => (
          <button
            key={thread.id}
            onClick={() => handleSelect(thread.id)}
            className={`w-full text-left p-4 rounded-xl border transition-all ${
              thread.id === activeThreadId
                ? 'bg-orange-50 border-orange-200 ring-1 ring-orange-200'
                : 'bg-white border-slate-200 hover:border-orange-200 hover:bg-orange-50/30'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="relative shrink-0">
                {thread.type === 'group' ? (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white">
                    <Users className="w-5 h-5" />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-slate-700 to-slate-900 flex items-center justify-center text-white">
                    <User className="w-5 h-5" />
                  </div>
                )}
                {thread.unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {thread.unreadCount}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-sm text-slate-900 truncate">
                    {getDisplayName(thread)}
                  </h4>
                  <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">
                    {thread.lastMessageAt
                      ? new Date(thread.lastMessageAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : ''}
                  </span>
                </div>

                <p className="text-xs text-slate-500 truncate mt-0.5">
                  {thread.lastMessage || getSubtitle(thread)}
                </p>

                <div className="flex items-center gap-2 mt-1.5">
                  <Badge
                    variant="outline"
                    className="text-[9px] font-semibold border-slate-200 text-slate-600"
                  >
                    {thread.type === 'group' ? 'Group' : 'Direct'}
                  </Badge>
                  {thread.complaintSubject && (
                    <span className="text-[10px] text-orange-600 font-medium truncate">
                      Re: {thread.complaintSubject}
                    </span>
                  )}
                </div>
              </div>

              <ChevronRight className="w-4 h-4 text-slate-300 mt-1 shrink-0" />
            </div>
          </button>
        ))
      )}
    </div>
  );
};