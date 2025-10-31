
import React from 'react';
import { Bot, User } from 'lucide-react';

export type MessageType = 'user' | 'bot';

interface ChatMessageProps {
  type: MessageType;
  content: string;
  timestamp?: Date;
  className?: string;
}

const ChatMessage: React.FC<ChatMessageProps> = ({
  type,
  content,
  timestamp = new Date(),
  className = ""
}) => {
  const isUser = type === 'user';
  
  return (
    <div 
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4 ${className}`}
      data-user={isUser}
    >
      <div className={`flex max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <div 
          className={`
            ${isUser 
              ? 'bg-primary text-primary-foreground mr-2' 
              : 'glass-card ml-2'
            } 
            rounded-2xl px-4 py-3 shadow-sm
          `}
        >
          <div className="text-sm">{content}</div>
          <div className={`text-xs mt-1 ${isUser ? 'text-primary-foreground/70' : 'text-muted-foreground'} text-right`}>
            {timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
          </div>
        </div>
        
        <div className={`flex-shrink-0 ${isUser ? 'ml-1' : 'mr-1'}`}>
          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
            {isUser 
              ? <User className="h-4 w-4" /> 
              : <Bot className="h-4 w-4" />
            }
          </div>
        </div>
      </div>
    </div>
  );
};
export default ChatMessage;
