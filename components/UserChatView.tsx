import React, { useState, useEffect, useRef } from 'react';
import { ChatSession, Message } from '../types';
import { SendIcon, UserIcon, AiIcon } from './icons';

interface UserChatViewProps {
  session: ChatSession | null;
  onSendMessage: (text: string) => void;
  isAiTyping: boolean;
}

const ChatBubble: React.FC<{ message: Message }> = ({ message }) => {
  const isUser = message.sender === 'user';
  return (
    <div className={`flex items-start gap-3 my-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-ai-bubble flex-shrink-0 flex items-center justify-center">
          <AiIcon className="w-5 h-5 text-text-primary" />
        </div>
      )}
      <div
        className={`px-4 py-3 rounded-2xl max-w-sm md:max-w-md break-words ${
          isUser
            ? 'bg-user-bubble text-white rounded-br-none'
            : 'bg-ai-bubble text-text-primary rounded-bl-none'
        }`}
      >
        <p>{message.text}</p>
      </div>
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-user-bubble flex-shrink-0 flex items-center justify-center">
          <UserIcon className="w-5 h-5 text-white" />
        </div>
      )}
    </div>
  );
};

const TypingIndicator: React.FC = () => (
    <div className="flex items-start gap-3 my-4 justify-start">
        <div className="w-8 h-8 rounded-full bg-ai-bubble flex-shrink-0 flex items-center justify-center">
            <AiIcon className="w-5 h-5 text-text-primary" />
        </div>
        <div
            className="px-4 py-3 rounded-2xl max-w-sm md:max-w-md break-words bg-ai-bubble text-text-primary rounded-bl-none"
        >
            <div className="flex items-center justify-center space-x-1">
                <span className="text-text-secondary">génération en cours</span>
                <div className="w-2 h-2 bg-text-secondary rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-text-secondary rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-text-secondary rounded-full animate-pulse"></div>
            </div>
        </div>
    </div>
);


const UserChatView: React.FC<UserChatViewProps> = ({ session, onSendMessage, isAiTyping }) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [session?.messages, isAiTyping]);

  const handleSend = () => {
    if (input.trim()) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-surface overflow-hidden">
      <div className="p-4 border-b border-border-color flex-shrink-0">
        <h1 className="text-xl font-bold text-center">Power AI</h1>
        <p className="text-sm text-center text-text-secondary">Je suis Power AI. Demandez-moi n'importe quoi.</p>
      </div>
      <div ref={scrollRef} className="flex-1 p-4 overflow-y-auto">
        {session ? (
          session.messages.map((msg) => <ChatBubble key={msg.id} message={msg} />)
        ) : (
          <div className="flex justify-center items-center h-full">
            <div className="text-center text-text-secondary">
                <p>Connexion au service de chat...</p>
                <p className="text-xs mt-2">Si ce message reste affiché, vérifiez la configuration Firebase dans `firebaseConfig.ts`.</p>
            </div>
          </div>
        )}
        {isAiTyping && <TypingIndicator />}
      </div>
      <div className="p-4 border-t border-border-color flex-shrink-0">
        <div className="flex items-center bg-brand-bg rounded-full">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Écrivez votre message..."
            className="w-full bg-transparent px-5 py-3 focus:outline-none text-text-primary"
            disabled={!session}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || !session}
            className="bg-primary hover:bg-primary-hover text-white rounded-full p-3 m-1 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserChatView;