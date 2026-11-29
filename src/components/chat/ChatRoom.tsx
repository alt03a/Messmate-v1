import React, { useEffect, useRef, useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { useMess } from '../../context/MessContext';
import { ChatThread } from '../../types/mess';
import { Send, Users, User, ArrowLeft, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface ChatRoomProps {
  thread: ChatThread;
  onBack: () => void;
}

export const ChatRoom: React.FC<ChatRoomProps> = ({ thread, onBack }) => {
  const { getMessagesForThread, sendMessage, markThreadRead } = useChat();
  const { currentStudent, currentRole, students } = useMess();
  const [draft, setDraft] = useState<string>('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const messages = getMessagesForThread(thread.id);
  const currentUserId = currentRole === 'admin' ? 'admin' : currentStudent.id;

  // Mark thread as read when opened
  useEffect(() => {
    markThreadRead(thread.id);
  }, [thread.id, markThreadRead]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendMessage(thread.id, draft);
    setDraft('');
  };

  const headerName =
    thread.type === 'group'
      ? thread.title
      : currentRole === 'admin'
      ? students.find((s) => s.id === thread.studentId)?.name || thread.title
      : 'Mess Supervisor';

  const headerSubtitle =
    thread.type === 'group'
      ? `${thread.participantNames.length} members`
      : currentRole === 'admin'
      ? 'Hostel resident'
      : 'Chief Supervisor: Rajesh Kumar';

  return (
    <div className="flex flex-col h-[560px] bg-white rounded-2xl border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 bg-gradient-to-r from-orange-50/70 to-white">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="h-8 w-8 lg:hidden text-slate-600"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white shrink-0">
          {thread.type === 'group' ? <Users className="w-4 h-4" /> : <User className="w-4 h-4" />}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-sm text-slate-900 truncate">{headerName}</h3>
          <p className="text-[11px] text-slate-500 truncate">{headerSubtitle}</p>
        </div>
        {thread.type === 'direct' && (
          <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700 text-[10px] gap-1">
            <ShieldCheck className="w-3 h-3" />
            Official
          </Badge>
        )}
      </div>

      {/* Complaint context banner */}
      {thread.complaintSubject && (
        <div className="px-4 py-2 bg-amber-50 border-b border-amber-100 text-[11px] text-amber-800">
          <span className="font-bold">Linked feedback:</span> {thread.complaintSubject}
        </div>
      )}

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-slate-50/40">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center mb-2">
              <Send className="w-5 h-5 text-orange-500" />
            </div>
            <p className="text-xs text-slate-500">No messages yet. Say hello!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderId === currentUserId;
            return (
              <div
                key={msg.id}
                className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[78%] ${isMine ? 'items-end' : 'items-start'} flex flex-col`}>
                  {!isMine && (
                    <span className="text-[10px] font-semibold text-slate-500 mb-0.5 px-1">
                      {msg.senderName}
                      {msg.senderRole === 'admin' && (
                        <span className="ml-1 text-emerald-600">• Supervisor</span>
                      )}
                    </span>
                  )}
                  <div
                    className={`px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${
                      isMine
                        ? 'bg-orange-500 text-white rounded-br-sm'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-slate-400 mt-0.5 px-1">
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="flex items-center gap-2 p-3 border-t border-slate-100 bg-white">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type a message..."
          className="h-10 text-sm bg-slate-50 border-slate-200 focus-visible:ring-orange-300"
        />
        <Button
          type="submit"
          disabled={!draft.trim()}
          className="h-10 w-10 p-0 bg-orange-500 hover:bg-orange-600 text-white shrink-0"
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
};