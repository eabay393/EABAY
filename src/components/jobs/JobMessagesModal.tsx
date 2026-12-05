import React, { useState } from 'react';
import { X, MessageSquare, Send, User, Building2, Clock, Check } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { JobMessage } from '../../types';

interface JobMessagesModalProps {
  onClose: () => void;
  applicationId?: string;
  recipientName?: string;
}

export const JobMessagesModal: React.FC<JobMessagesModalProps> = ({
  onClose,
  applicationId,
  recipientName = 'Hiring Team'
}) => {
  const { jobMessages, sendJobMessage, user, currentEmployer } = useAppStore();
  const [inputText, setInputText] = useState('');

  // Filter messages for current application or general user
  const activeMessages = applicationId
    ? jobMessages.filter((m) => m.applicationId === applicationId)
    : jobMessages;

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMsg: JobMessage = {
      id: `msg-${Date.now()}`,
      applicationId: applicationId || 'general',
      senderId: user?.id || currentEmployer?.id || 'current-user',
      senderName: user?.name || currentEmployer?.companyName || 'Applicant',
      receiverId: 'other-party',
      receiverName: recipientName,
      message: inputText.trim(),
      timestamp: Date.now(),
      read: false
    };

    sendJobMessage(newMsg);
    setInputText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-white w-full max-w-xl h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-sm">{recipientName}</h3>
              <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Active on EABAY Jobs
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-white border border-slate-200 text-slate-400 hover:text-slate-700 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Message Thread */}
        <div className="p-4 overflow-y-auto flex-1 space-y-3 bg-slate-50/50">
          {activeMessages.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              <MessageSquare className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              No messages yet. Send a question or follow-up regarding the application.
            </div>
          ) : (
            activeMessages.map((msg) => {
              const isMe = msg.senderId === (user?.id || currentEmployer?.id || 'current-user');
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[10px] text-slate-400 font-bold mb-0.5 px-1">
                    {msg.senderName}
                  </span>
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl text-xs leading-relaxed ${
                      isMe
                        ? 'bg-blue-600 text-white rounded-br-xs'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs shadow-xs'
                    }`}
                  >
                    {msg.message}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-0.5 px-1 flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5" />
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-slate-100 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="p-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white rounded-xl shadow-xs transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
};
