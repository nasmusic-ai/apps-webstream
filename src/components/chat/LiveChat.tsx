import { useState, useRef, useEffect } from 'react';
import { Send, Smile, MoreVertical, Trash2, Ban } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { ChatMessage, UserRole } from '@/types';

interface LiveChatProps {
  messages: ChatMessage[];
  currentUserId: string;
  userRole: UserRole;
  onSendMessage: (message: string) => void;
  onDeleteMessage?: (messageId: string) => void;
  onBanUser?: (userId: string) => void;
  isConnected?: boolean;
  className?: string;
}

export function LiveChat({
  messages,
  currentUserId,
  userRole,
  onSendMessage,
  onDeleteMessage,
  onBanUser,
  isConnected = true,
  className,
}: LiveChatProps) {
  const [inputMessage, setInputMessage] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const isModerator = userRole === 'admin' || userRole === 'dj';

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputMessage.trim() && isConnected) {
      onSendMessage(inputMessage.trim());
      setInputMessage('');
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={cn('flex flex-col bg-slate-950 border border-slate-800 rounded-xl overflow-hidden', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800">
        <div>
          <h3 className="font-semibold text-white">Live Chat</h3>
          <p className="text-xs text-slate-400">
            {isConnected ? (
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                {messages.length} messages
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-red-500 rounded-full" />
                Disconnected
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-3">
          {messages.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <p>No messages yet</p>
              <p className="text-sm">Be the first to say hello!</p>
            </div>
          ) : (
            messages.map((message) => {
              const isOwnMessage = message.userId === currentUserId;
              return (
                <div
                  key={message.id}
                  className={cn(
                    'flex gap-3 group',
                    isOwnMessage && 'flex-row-reverse'
                  )}
                >
                  <Avatar className="w-8 h-8 flex-shrink-0">
                    <AvatarImage src={message.userAvatar} />
                    <AvatarFallback className="bg-slate-700 text-slate-300 text-xs">
                      {message.userName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className={cn('flex-1 min-w-0', isOwnMessage && 'text-right')}>
                    <div
                      className={cn(
                        'inline-flex flex-col max-w-[85%]',
                        isOwnMessage ? 'items-end' : 'items-start'
                      )}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium text-slate-400">
                          {message.userName}
                        </span>
                        <span className="text-xs text-slate-600">
                          {formatTime(message.timestamp)}
                        </span>
                        {message.isModerator && (
                          <span className="text-xs bg-purple-600 text-white px-1.5 py-0.5 rounded">
                            MOD
                          </span>
                        )}
                      </div>

                      <div
                        className={cn(
                          'px-3 py-2 rounded-2xl text-sm',
                          isOwnMessage
                            ? 'bg-purple-600 text-white rounded-tr-sm'
                            : 'bg-slate-800 text-slate-200 rounded-tl-sm'
                        )}
                      >
                        {message.message}
                      </div>
                    </div>
                  </div>

                  {/* Moderation Actions */}
                  {isModerator && !isOwnMessage && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <MoreVertical className="w-3 h-3 text-slate-500" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-slate-900 border-slate-700">
                        <DropdownMenuItem
                          onClick={() => onDeleteMessage?.(message.id)}
                          className="text-red-400 focus:text-red-400 focus:bg-red-950"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete Message
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onBanUser?.(message.userId)}
                          className="text-red-400 focus:text-red-400 focus:bg-red-950"
                        >
                          <Ban className="w-4 h-4 mr-2" />
                          Ban User
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              );
            })
          )}
        </div>
      </ScrollArea>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 border-t border-slate-800">
        <div className="flex gap-2">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={isConnected ? 'Type a message...' : 'Connecting...'}
            disabled={!isConnected}
            className="flex-1 bg-slate-900 border-slate-700 text-white placeholder:text-slate-500"
            maxLength={200}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={!isConnected}
            className="text-slate-400 hover:text-white"
          >
            <Smile className="w-5 h-5" />
          </Button>
          <Button
            type="submit"
            disabled={!inputMessage.trim() || !isConnected}
            className="bg-purple-600 hover:bg-purple-700"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-slate-600 mt-2 text-right">
          {inputMessage.length}/200
        </p>
      </form>
    </div>
  );
}
