import React, { useEffect, useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { useMess } from '../../context/MessContext';
import { ChatList } from './ChatList';
import { ChatRoom } from './ChatRoom';
import { MessageSquare, Users, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export const ChatPanel: React.FC = () => {
  const { getThreadsForCurrentUser, activeThreadId, setActiveThreadId, ensureBlockGroupThread } = useChat();
  const { currentStudent, currentRole } = useMess();
  const [mobileView, setMobileView] = useState<'list' | 'room'>('list');

  const threads = getThreadsForCurrentUser();
  const activeThread = threads.find((t) => t.id === activeThreadId) || null;

  // Auto-select first thread on desktop
  useEffect(() => {
    if (!activeThreadId && threads.length > 0) {
      setActiveThreadId(threads[0].id);
    }
  }, [activeThreadId, threads, setActiveThreadId]);

  const handleSelect = (threadId: string) => {
    setActiveThreadId(threadId);
    setMobileView('room');
  };

  const handleOpenBlockGroup = () => {
    const thread = ensureBlockGroupThread(currentStudent.hostelBlock);
    setActiveThreadId(thread.id);
    setMobileView('room');
  };

  return (
    <Card className="border-slate-200 bg-white overflow-hidden">
      <CardContent className="p-0">
        <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr]">
          {/* Left: Thread list */}
          <div
            className={`border-r border-slate-100 p-4 ${
              mobileView === 'room' ? 'hidden lg:block' : 'block'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-orange-500" />
                Messages
              </h3>
              {currentRole === 'student' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleOpenBlockGroup}
                  className="h-7 text-[11px] border-orange-200 text-orange-700 hover:bg-orange-50 font-semibold"
                >
                  <Users className="w-3 h-3 mr-1" />
                  Block Group
                </Button>
              )}
            </div>
            <ChatList onSelectThread={handleSelect} />
          </div>

          {/* Right: Active room */}
          <div className={`p-4 ${mobileView === 'list' ? 'hidden lg:block' : 'block'}`}>
            {activeThread ? (
              <ChatRoom thread={activeThread} onBack={() => setMobileView('list')} />
            ) : (
              <div className="h-[560px] flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 rounded-full bg-orange-100 flex items-center justify-center mb-3">
                  <MessageSquare className="w-6 h-6 text-orange-500" />
                </div>
                <p className="text-sm font-semibold text-slate-700">Select a conversation</p>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">
                  Chat directly with the mess supervisor or join your hostel block group.
                </p>
                {currentRole === 'student' && (
                  <Button
                    size="sm"
                    onClick={handleOpenBlockGroup}
                    className="mt-4 h-8 text-xs bg-orange-500 hover:bg-orange-600 text-white font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    Open {currentStudent.hostelBlock} Group
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};