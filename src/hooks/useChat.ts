import { useState, useEffect, useCallback, useRef } from 'react';
import type { ChatMessage } from '@/types';

interface UseChatProps {
  roomId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
}

interface UseChatReturn {
  messages: ChatMessage[];
  isConnected: boolean;
  sendMessage: (message: string) => void;
  deleteMessage: (messageId: string) => void;
  clearChat: () => void;
}

// Mock chat messages
const mockMessages: ChatMessage[] = [
  {
    id: 'msg-001',
    userId: 'user-001',
    userName: 'MusicLover',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=1',
    message: 'This set is fire! 🔥',
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
  },
  {
    id: 'msg-002',
    userId: 'user-002',
    userName: 'BeatMaster',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=2',
    message: 'Love the vibes tonight!',
    timestamp: new Date(Date.now() - 1000 * 60 * 3),
  },
  {
    id: 'msg-003',
    userId: 'user-003',
    userName: 'NightOwl',
    message: 'Can you play some deep house?',
    timestamp: new Date(Date.now() - 1000 * 60 * 1),
  },
];

export function useChat({ roomId, userId, userName, userAvatar }: UseChatProps): UseChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);

  // Simulate connecting to chat server
  useEffect(() => {
    // In production, connect to your WebSocket/Socket.io server
    // socketRef.current = new WebSocket('wss://your-chat-server.com');
    
    setIsConnected(true);
    setMessages(mockMessages);

    // Simulate receiving new messages
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        const randomMessages = [
          'Great track! 🎵',
          'Hello from London! 🇬🇧',
          'This is amazing!',
          'Can\'t stop dancing 💃',
          'Love this radio station',
          'First time here, loving it!',
        ];
        const randomNames = ['User123', 'MusicFan', 'RadioHead', 'BeatDropper', 'SoundWave'];
        const newMessage: ChatMessage = {
          id: `msg-${Date.now()}`,
          userId: `user-${Math.random().toString(36).substr(2, 9)}`,
          userName: randomNames[Math.floor(Math.random() * randomNames.length)],
          userAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()}`,
          message: randomMessages[Math.floor(Math.random() * randomMessages.length)],
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev.slice(-49), newMessage]);
      }
    }, 8000);

    return () => {
      clearInterval(interval);
      socketRef.current?.close();
    };
  }, [roomId]);

  const sendMessage = useCallback((message: string) => {
    if (!message.trim()) return;

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      userId,
      userName,
      userAvatar,
      message: message.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, newMessage]);

    // In production, send to WebSocket server
    // socketRef.current?.send(JSON.stringify(newMessage));
  }, [userId, userName, userAvatar]);

  const deleteMessage = useCallback((messageId: string) => {
    setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
  }, []);

  const clearChat = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    messages,
    isConnected,
    sendMessage,
    deleteMessage,
    clearChat,
  };
}
