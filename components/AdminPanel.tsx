import React, { useState, useEffect, useRef } from 'react';
import { ChatSession, Message } from '../types';
import { SendIcon, UserIcon, AiIcon, LogoutIcon } from './icons';

interface AdminPanelProps {
  sessions: Record<string, ChatSession>;
  onSendMessage: (chatId: string, text: string) => void;
  onLogout: () => void;
}

const AdminChatBubble: React.FC<{ message: Message }> = ({ message }) => {
  const isUser = message.sender === 'user';
  return (
    <div className={`flex items-start gap-3 my-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && <div className="w-8 h-8 rounded-full bg-ai-bubble flex-shrink-0 flex items-center justify-center"><AiIcon className="w-5 h-5"/></div>}
      <div className={`px-4 py-2 rounded-lg max-w-md break-words ${isUser ? 'bg-user-bubble' : 'bg-ai-bubble'}`}>
        <p>{message.text}</p>
      </div>
      {isUser && <div className="w-8 h-8 rounded-full bg-user-bubble flex-shrink-0 flex items-center justify-center"><UserIcon className="w-5 h-5"/></div>}
    </div>
  );
};

const AdminPanel: React.FC<AdminPanelProps> = ({ sessions, onSendMessage, onLogout }) => {
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  // Fix: Explicitly type sessionList as ChatSession[] to resolve type inference issues with Object.values.
  const sessionList: ChatSession[] = Object.values(sessions);

  useEffect(() => {
    // If no chat is selected, or the selected one is gone, select the first one.
    if (!selectedChatId || !sessions[selectedChatId]) {
      setSelectedChatId(sessionList.length > 0 ? sessionList[0].id : null);
    }
  }, [sessions, selectedChatId, sessionList]);
  
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [sessions[selectedChatId ?? '']?.messages]);


  const handleSendReply = () => {
    if (reply.trim() && selectedChatId) {
      onSendMessage(selectedChatId, reply.trim());
      setReply('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSendReply();
    }
  };
  
  const selectedSession = selectedChatId ? sessions[selectedChatId] : null;

  return (
    <div className="flex h-full bg-surface shadow-2xl rounded-lg overflow-hidden">
      {/* Sidebar with Chat List */}
      <aside className="w-1/3 md:w-1/4 bg-brand-bg border-r border-border-color flex flex-col">
        <div className="p-4 border-b border-border-color flex justify-between items-center">
          <h2 className="text-lg font-semibold">Active Chats</h2>
          <button onClick={onLogout} title="Logout" className="text-text-secondary hover:text-white transition-colors">
            <LogoutIcon className="w-6 h-6"/>
          </button>
        </div>
        <ul className="flex-1 overflow-y-auto">
          {sessionList.length > 0 ? (
            sessionList.map((session) => (
              <li
                key={session.id}
                onClick={() => setSelectedChatId(session.id)}
                className={`p-3 cursor-pointer border-b border-border-color hover:bg-surface transition-colors ${
                  selectedChatId === session.id ? 'bg-primary' : ''
                }`}
              >
                <div className="flex justify-between items-center">
                    <span className="font-medium truncate">User {session.id.substring(0, 6)}</span>
                    {session.userHasNewMessage && (
                        <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
                    )}
                </div>
                <p className="text-sm text-text-secondary truncate">
                  {session.messages[session.messages.length - 1]?.text || 'New chat started...'}
                </p>
              </li>
            ))
          ) : (
            <p className="p-4 text-text-secondary">No active chats.</p>
          )}
        </ul>
      </aside>

      {/* Main Chat Window */}
      <main className="flex-1 flex flex-col">
        {selectedSession ? (
          <>
            <div className="p-4 border-b border-border-color">
                <h3 className="font-semibold">Chat with User {selectedSession.id.substring(0, 6)}</h3>
            </div>
            <div ref={scrollRef} className="flex-1 p-4 overflow-y-auto">
              {selectedSession.messages.map((msg) => (
                <AdminChatBubble key={msg.id} message={msg} />
              ))}
            </div>
            <div className="p-4 border-t border-border-color">
              <div className="flex items-center bg-brand-bg rounded-lg">
                <input
                  type="text"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={`Reply as AI to User ${selectedSession.id.substring(0,6)}...`}
                  className="w-full bg-transparent px-4 py-2 focus:outline-none"
                />
                <button
                  onClick={handleSendReply}
                  disabled={!reply.trim()}
                  className="bg-primary hover:bg-primary-hover text-white rounded-lg p-2 m-1 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
                >
                  <SendIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-text-secondary">Select a chat to view messages.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminPanel;