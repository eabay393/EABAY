import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, Send, X, ArrowLeft, CheckCheck, Clock, 
  Store, Bike, User, ShieldCheck, ExternalLink, Sparkles 
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { chatService } from '../../lib/chat/chatService';
import { ChatConversationItem, ChatRole } from '../../types';

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialConversationId?: string | null;
}

export const ChatModal: React.FC<ChatModalProps> = ({
  isOpen,
  onClose,
  initialConversationId
}) => {
  const { user, setActiveTab, setSelectedOrderId, language } = useAppStore();
  const userId = user?.uid || 'current-user';
  const userName = user?.displayName || 'You';

  const [conversations, setConversations] = useState<ChatConversationItem[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(initialConversationId || null);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickReplies = language === 'am' ? [
    'ትዕዛዜ የት ደረሰ?',
    'እባክዎ በደጅ በኩል ይተውት',
    'አመሰግናለሁ!',
    'እባክዎ ተጨማሪ መረቅ ይጨምሩ'
  ] : [
    'Where is my order?', 
    'Please leave at the front gate', 
    'Thank you very much!', 
    'Extra sauce please'
  ];

  const refreshConversations = () => {
    const list = chatService.getConversations(userId);
    setConversations(list);
    if (!activeConversationId && list.length > 0 && initialConversationId) {
      setActiveConversationId(initialConversationId);
    }
  };

  useEffect(() => {
    if (isOpen) {
      refreshConversations();
      if (initialConversationId) {
        setActiveConversationId(initialConversationId);
        chatService.markAsRead(initialConversationId);
      }
      const interval = setInterval(refreshConversations, 2000);
      return () => clearInterval(interval);
    }
  }, [isOpen, initialConversationId]);

  useEffect(() => {
    if (activeConversationId) {
      chatService.markAsRead(activeConversationId);
      refreshConversations();
    }
  }, [activeConversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversations, activeConversationId]);

  if (!isOpen) return null;

  const activeConv = conversations.find(c => c.id === activeConversationId);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConversationId) return;

    chatService.sendMessage({
      conversationId: activeConversationId,
      senderId: userId,
      senderName: userName,
      senderRole: 'CUSTOMER',
      text: inputText.trim()
    });

    setInputText('');
    refreshConversations();
  };

  const handleSendCanned = (text: string) => {
    if (!activeConversationId) return;
    chatService.sendMessage({
      conversationId: activeConversationId,
      senderId: userId,
      senderName: userName,
      senderRole: 'CUSTOMER',
      text
    });
    refreshConversations();
  };

  const getRoleIcon = (role: ChatRole) => {
    switch (role) {
      case 'MERCHANT':
        return <Store className="w-4 h-4 text-emerald-400" />;
      case 'RIDER':
        return <Bike className="w-4 h-4 text-blue-400" />;
      default:
        return <User className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-in fade-in">
      <div className="w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl h-[85vh] max-h-[700px] flex flex-col border border-slate-100">
        
        {/* Modal Top Header */}
        <div className="bg-[#0F172A] text-white px-5 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            {activeConv && (
              <button 
                onClick={() => setActiveConversationId(null)}
                className="p-1.5 -ml-1 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
                title="Back to Conversations"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm text-white">
                {activeConv ? activeConv.title : 'Live Messages & In-App Chat'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {activeConv 
                  ? `${activeConv.participantName} • Direct Channel` 
                  : 'Chat directly with merchants, store managers & courier riders'}
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* Conversation List View */}
          {!activeConv && (
            <div className="w-full flex flex-col bg-slate-50 overflow-y-auto divide-y divide-slate-100">
              {conversations.length === 0 ? (
                <div className="p-12 text-center text-slate-500 space-y-3 m-auto">
                  <MessageSquare className="w-12 h-12 text-slate-300 mx-auto" />
                  <h4 className="font-black text-slate-800 text-sm">No Active Conversations</h4>
                  <p className="text-xs max-w-xs mx-auto">
                    When you place an order, book a hotel stay, or track a courier, you can chat with the merchant or rider here.
                  </p>
                </div>
              ) : (
                conversations.map(conv => (
                  <div
                    key={conv.id}
                    onClick={() => setActiveConversationId(conv.id)}
                    className="p-4 bg-white hover:bg-slate-50 transition-colors cursor-pointer flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 overflow-hidden relative shrink-0 border border-slate-200">
                        {conv.participantAvatar ? (
                          <img src={conv.participantAvatar} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-600 font-black">
                            {conv.participantName.charAt(0)}
                          </div>
                        )}
                        <span className="absolute bottom-0 right-0 p-1 bg-slate-900 rounded-tl-lg">
                          {getRoleIcon(conv.participantRole)}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-black text-xs text-slate-900 truncate group-hover:text-emerald-600 transition-colors">
                            {conv.title}
                          </h4>
                          {conv.unreadCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white font-black text-[10px]">
                              {conv.unreadCount} new
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
                          {conv.lastMessage}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-slate-400 font-bold block">
                        {new Date(conv.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Active Conversation Thread View */}
          {activeConv && (
            <div className="flex-1 flex flex-col bg-slate-50 min-w-0">
              
              {/* Context Banner */}
              {activeConv.orderNumber && (
                <div className="bg-emerald-50/80 border-b border-emerald-100 px-4 py-2 flex items-center justify-between text-xs font-bold text-emerald-800">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Verified Order: #{activeConv.orderNumber}
                  </span>
                  <button 
                    onClick={() => {
                      if (activeConv.orderId) setSelectedOrderId?.(activeConv.orderId);
                      setActiveTab('orders');
                      onClose();
                    }}
                    className="text-[11px] underline font-black hover:text-emerald-950 flex items-center gap-1"
                  >
                    View Status <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              )}

              {/* Messages Scroll Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {activeConv.messages.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400">
                    Say hello to start the conversation!
                  </div>
                ) : (
                  activeConv.messages.map(msg => {
                    const isMe = msg.senderRole === 'CUSTOMER';
                    return (
                      <div 
                        key={msg.id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <span className="text-[10px] font-bold text-slate-400 mb-1 px-1">
                          {msg.senderName}
                        </span>
                        <div 
                          className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs font-semibold shadow-xs ${
                            isMe 
                              ? 'bg-[#0F172A] text-white rounded-br-none' 
                              : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-none'
                          }`}
                        >
                          <p className="leading-relaxed">{msg.text}</p>
                          <div className={`flex items-center justify-end gap-1 mt-1 text-[9px] ${isMe ? 'text-slate-400' : 'text-slate-400'}`}>
                            <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            {isMe && <CheckCheck className="w-3 h-3 text-emerald-400" />}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Reply Suggestions */}
              <div className="px-4 py-2 bg-white border-t border-slate-100 flex gap-2 overflow-x-auto scrollbar-none">
                {quickReplies.map((canned, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendCanned(canned)}
                    className="px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] whitespace-nowrap transition-colors flex items-center gap-1 shrink-0"
                  >
                    <Sparkles className="w-3 h-3 text-emerald-600" />
                    {canned}
                  </button>
                ))}
              </div>

              {/* Message Input Box */}
              <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-slate-100 flex items-center gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={language === 'am' ? 'መልእክት ይጻፉ...' : 'Type a message...'}
                  className="flex-1 bg-slate-100 rounded-xl px-4 py-3 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="p-3 bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-40 text-white rounded-xl transition-colors shrink-0"
                >
                  <Send className="w-4 h-4 text-emerald-400" />
                </button>
              </form>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
