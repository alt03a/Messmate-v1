import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ChatMessage, ChatThread } from '../types/mess';
import { useMess } from './MessContext';

interface ChatContextType {
  threads: ChatThread[];
  activeThreadId: string | null;
  setActiveThreadId: (id: string | null) => void;
  messages: ChatMessage[];
  getMessagesForThread: (threadId: string) => ChatMessage[];
  sendMessage: (threadId: string, text: string) => void;
  markThreadRead: (threadId: string) => void;
  createFeedbackThread: (complaintId: string, subject: string) => ChatThread;
  ensureBlockGroupThread: (blockKey: string) => ChatThread;
  getThreadsForCurrentUser: () => ChatThread[];
  totalUnread: number;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const ADMIN_ID = 'admin';
const ADMIN_NAME = 'Mess Supervisor (Rajesh Kumar)';

const loadFromStorage = <T,>(key: string, fallback: T): T => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
};

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentStudent, currentRole, students } = useMess();

  const [threads, setThreads] = useState<ChatThread[]>(() =>
    loadFromStorage<ChatThread[]>('mess_chat_threads', [])
  );
  const [messagesByThread, setMessagesByThread] = useState<Record<string, ChatMessage[]>>(() =>
    loadFromStorage<Record<string, ChatMessage[]>>('mess_chat_messages', {})
  );
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('mess_chat_threads', JSON.stringify(threads));
  }, [threads]);

  useEffect(() => {
    localStorage.setItem('mess_chat_messages', JSON.stringify(messagesByThread));
  }, [messagesByThread]);

  // The identity of the person currently using the app
  const currentUserId = currentRole === 'admin' ? ADMIN_ID : currentStudent.id;
  const currentUserName = currentRole === 'admin' ? ADMIN_NAME : currentStudent.name;
  const currentUserAvatar = currentRole === 'admin' ? undefined : currentStudent.avatar;

  const getMessagesForThread = useCallback(
    (threadId: string) => messagesByThread[threadId] || [],
    [messagesByThread]
  );

  const markThreadRead = useCallback((threadId: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t))
    );
  }, []);

  const sendMessage = useCallback(
    (threadId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const message: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        threadId,
        senderId: currentUserId,
        senderName: currentUserName,
        senderRole: currentRole,
        senderAvatar: currentUserAvatar,
        text: trimmed,
        timestamp: new Date().toISOString(),
      };

      setMessagesByThread((prev) => ({
        ...prev,
        [threadId]: [...(prev[threadId] || []), message],
      }));

      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                lastMessage: trimmed,
                lastMessageAt: message.timestamp,
                // Increment unread for the *other* side; the sender's own view stays read
                unreadCount: t.unreadCount,
              }
            : t
        )
      );
    },
    [currentUserId, currentUserName, currentRole, currentUserAvatar]
  );

  const createFeedbackThread = useCallback(
    (complaintId: string, subject: string): ChatThread => {
      // Reuse an existing direct thread with the admin for this student
      const existing = threads.find(
        (t) => t.type === 'direct' && t.studentId === currentStudent.id
      );
      if (existing) {
        // Bump unread so the admin notices the new feedback
        setThreads((prev) =>
          prev.map((t) =>
            t.id === existing.id
              ? { ...t, unreadCount: t.unreadCount + 1, complaintSubject: subject }
              : t
          )
        );
        return existing;
      }

      const newThread: ChatThread = {
        id: `thread-${Date.now()}`,
        type: 'direct',
        title: `Feedback: ${subject}`,
        studentId: currentStudent.id,
        participantIds: [currentStudent.id, ADMIN_ID],
        participantNames: [currentStudent.name, ADMIN_NAME],
        unreadCount: 1,
        createdAt: new Date().toISOString(),
        complaintId,
        complaintSubject: subject,
      };

      setThreads((prev) => [newThread, ...prev]);
      return newThread;
    },
    [threads, currentStudent]
  );

  const ensureBlockGroupThread = useCallback(
    (blockKey: string): ChatThread => {
      const existing = threads.find(
        (t) => t.type === 'group' && t.groupKey === blockKey
      );
      if (existing) return existing;

      const members = students.filter((s) => s.hostelBlock === blockKey);
      const newThread: ChatThread = {
        id: `group-${blockKey.replace(/\s+/g, '-').toLowerCase()}`,
        type: 'group',
        title: `${blockKey} Mess Group`,
        groupKey: blockKey,
        participantIds: [...members.map((m) => m.id), ADMIN_ID],
        participantNames: [...members.map((m) => m.name), ADMIN_NAME],
        unreadCount: 0,
        createdAt: new Date().toISOString(),
      };

      setThreads((prev) => [newThread, ...prev]);
      return newThread;
    },
    [threads, students]
  );

  const getThreadsForCurrentUser = useCallback((): ChatThread[] => {
    return threads.filter((t) => {
      if (currentRole === 'admin') return true; // admin sees all
      // Students see their direct thread + their block group
      if (t.type === 'direct') return t.studentId === currentStudent.id;
      if (t.type === 'group') return t.groupKey === currentStudent.hostelBlock;
      return false;
    });
  }, [threads, currentRole, currentStudent]);

  const totalUnread = getThreadsForCurrentUser().reduce(
    (sum, t) => sum + t.unreadCount,
    0
  );

  return (
    <ChatContext.Provider
      value={{
        threads,
        activeThreadId,
        setActiveThreadId,
        messages: activeThreadId ? messagesByThread[activeThreadId] || [] : [],
        getMessagesForThread,
        sendMessage,
        markThreadRead,
        createFeedbackThread,
        ensureBlockGroupThread,
        getThreadsForCurrentUser,
        totalUnread,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
};

export default ChatContext;