export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: number;
}

export interface ChatSession {
  id: string;
  messages: Message[];
  // Used to show a notification dot in the admin panel
  userHasNewMessage: boolean;
}
