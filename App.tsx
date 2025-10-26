import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, updateDoc, doc, arrayUnion, query, orderBy } from 'firebase/firestore';
import { db } from './firebaseConfig';
import { ChatSession, Message } from './types';
import UserChatView from './components/UserChatView';
import AdminLogin from './components/AdminLogin';
import AdminPanel from './components/AdminPanel';
import { SwitchIcon } from './components/icons';

type View = 'user' | 'admin-login' | 'admin-panel';

const App: React.FC = () => {
  const [view, setView] = useState<View>('user');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [sessions, setSessions] = useState<Record<string, ChatSession>>({});
  const [currentUserChatId, setCurrentUserChatId] = useState<string | null>(
    () => localStorage.getItem('currentUserChatId')
  );
  const [isAiTyping, setIsAiTyping] = useState<boolean>(false);

  // Écoute les changements dans la collection 'sessions' de Firestore
  useEffect(() => {
    // FIX: Changed orderBy to use 'lastUpdated' field for correct sorting, as ordering by an array field is not supported.
    const q = query(collection(db, 'sessions'), orderBy('lastUpdated', 'desc'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const sessionsData: Record<string, ChatSession> = {};
      querySnapshot.forEach((doc) => {
        sessionsData[doc.id] = { id: doc.id, ...doc.data() } as ChatSession;
      });
      setSessions(sessionsData);
      
      // Si une réponse de l'admin arrive pour le chat actuel de l'utilisateur, on arrête l'indicateur de frappe
      if (currentUserChatId && sessionsData[currentUserChatId]) {
          const currentSession = sessionsData[currentUserChatId];
          const lastMessage = currentSession.messages[currentSession.messages.length - 1];
          if (lastMessage && lastMessage.sender === 'ai') {
              setIsAiTyping(false);
          }
      }
    });

    return () => unsubscribe();
  }, [currentUserChatId]);

  // Crée une nouvelle session de chat pour l'utilisateur si nécessaire
  useEffect(() => {
    const createNewSession = async () => {
      const timestamp = Date.now();
      const initialMessage: Message = {
        id: `msg_${timestamp}`,
        text: "Bonjour ! Je suis l'assistant Oiia. Comment puis-je vous aider ?",
        sender: 'ai',
        timestamp: timestamp,
      };
      
      const newSessionRef = await addDoc(collection(db, 'sessions'), {
        messages: [initialMessage],
        userHasNewMessage: false,
        lastUpdated: timestamp, // Added for reliable sorting
      });
      
      localStorage.setItem('currentUserChatId', newSessionRef.id);
      setCurrentUserChatId(newSessionRef.id);
    };

    if (view === 'user' && !currentUserChatId) {
      createNewSession();
    }
  }, [view, currentUserChatId]);
  
  const handleSendMessage = async (chatId: string, text: string, sender: 'user' | 'ai') => {
      const sessionDocRef = doc(db, 'sessions', chatId);
      const timestamp = Date.now();
      const newMessage: Message = {
          id: `msg_${timestamp}_${Math.random()}`,
          text,
          sender,
          timestamp: timestamp,
      };

      const updatePayload: any = {
          messages: arrayUnion(newMessage),
          lastUpdated: timestamp, // Update timestamp for sorting
      };

      if (sender === 'user') {
          updatePayload.userHasNewMessage = true;
      } else {
          updatePayload.userHasNewMessage = false;
      }
      
      await updateDoc(sessionDocRef, updatePayload);
  };


  const handleUserSendMessage = (text: string) => {
    if (currentUserChatId) {
      handleSendMessage(currentUserChatId, text, 'user');
      setIsAiTyping(true);
    }
  };

  const handleAdminSendMessage = (chatId: string, text: string) => {
    handleSendMessage(chatId, text, 'ai');
  };

  const handleLogin = (success: boolean) => {
    if (success) {
      setIsLoggedIn(true);
      setView('admin-panel');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setView('user');
  };
  
  const toggleView = () => {
    if (view === 'user') {
        setView(isLoggedIn ? 'admin-panel' : 'admin-login');
    } else {
        setView('user');
    }
  };

  const renderView = () => {
    switch (view) {
      case 'admin-login':
        return <AdminLogin onLogin={handleLogin} />;
      case 'admin-panel':
        return <AdminPanel sessions={sessions} onSendMessage={handleAdminSendMessage} onLogout={handleLogout} />;
      case 'user':
      default:
        return (
          <UserChatView
            session={currentUserChatId ? sessions[currentUserChatId] : null}
            onSendMessage={handleUserSendMessage}
            isAiTyping={isAiTyping}
          />
        );
    }
  };

  return (
    <div className="w-screen h-screen flex flex-col">
      <div className="absolute top-4 right-4 z-50">
          <button onClick={toggleView} className="p-2 rounded-full bg-surface hover:bg-primary-hover text-text-secondary hover:text-white transition-colors" title={view === 'user' ? 'Switch to Admin View' : 'Switch to User View'}>
              <SwitchIcon className="w-6 h-6" />
          </button>
      </div>
      <div className={`flex-grow h-full ${view !== 'user' ? 'p-4' : ''}`}>
         {renderView()}
      </div>
    </div>
  );
};

export default App;