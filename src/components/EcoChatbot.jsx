import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { QUICK_CHAT_PROMPTS, generateEcoBotReply } from '../utils/chatbotEngine.js';

export default function EcoChatbot({ latestEntry, profile }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: `Hi ${profile?.name || 'there'}! I'm EcoBot. Ask me about your Green Score, transport vs electricity vs food emissions, or how to cut your monthly CO₂e.`,
    },
  ]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === 'welcome'
          ? {
              ...msg,
              text: `Hi ${profile?.name || 'there'}! I'm EcoBot. Ask me about your Green Score, transport vs electricity vs food emissions, or how to cut your monthly CO₂e.`,
            }
          : msg
      )
    );
  }, [profile?.name]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const sendMessage = (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
    };

    const replyText = generateEcoBotReply(query, {
      currentResult: latestEntry?.result,
      userName: profile?.name || 'there',
      monthlyGoalKg: profile?.monthlyGoalKg || 250,
    });

    const botMsg = {
      id: `bot-${Date.now() + 1}`,
      sender: 'bot',
      text: replyText,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (textToSend === undefined) {
      setInput('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && e.nativeEvent?.isComposing) {
      e.preventDefault();
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen ? (
        <div className="flex h-[30rem] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-[#1B4332] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2D6A4F]">
                <Bot className="h-5 w-5 text-[#95D5B2]" />
              </span>
              <div>
                <p className="font-display text-sm font-bold">EcoBot Assistant</p>
                <p className="flex items-center gap-1 text-[11px] text-[#95D5B2]">
                  <Sparkles className="h-3 w-3" /> Sustainability Guide
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close EcoBot chat"
              className="rounded-lg p-1.5 text-emerald-100 transition hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#F8FCF9] p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                    msg.sender === 'user'
                      ? 'rounded-br-sm bg-[#1B4332] text-white'
                      : 'rounded-bl-sm border border-emerald-100 bg-white text-slate-700'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-emerald-100 bg-white px-3 py-2">
            {QUICK_CHAT_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="shrink-0 rounded-full border border-emerald-200 bg-[#F2FBF5] px-2.5 py-1 text-[11px] font-semibold text-[#1B4332] transition hover:bg-[#D8F3DC]"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-emerald-100 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask an eco question..."
              aria-label="Ask an eco question"
              className="flex-1 rounded-xl border border-emerald-200 px-3 py-2 text-base text-slate-800 focus:border-[#2D6A4F] focus:outline-none sm:text-xs"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B4332] text-white transition hover:bg-[#2D6A4F]"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-2.5 rounded-full bg-[#1B4332] px-5 py-3.5 text-sm font-bold text-white shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2D6A4F]"
        >
          <MessageCircle className="h-5 w-5 text-[#95D5B2]" />
          <span>Ask EcoBot</span>
        </button>
      )}
    </div>
  );
}
