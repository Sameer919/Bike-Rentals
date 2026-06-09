"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Bot, User, CornerDownLeft, Sparkles, AlertCircle } from "lucide-react";

interface Message {
  id: string;
  text: string;
  sender: "bot" | "user";
  timestamp: string;
}

const DEFAULT_SUGGESTIONS = [
  "How do I book a bike?",
  "What documents do I need?",
  "Do you offer hotel delivery?",
  "Show bike pricing",
];

const TOPIC_SUGGESTIONS: Record<string, string[]> = {
  booking: ["What is the deposit?", "Can I modify dates?", "Where is pick up?"],
  pricing: ["Discount on weekly rentals?", "Vespa rental cost?", "Is fuel included?"],
  delivery: ["Delivery to South Goa?", "Airport pickup options?", "Calangute hub hours?"],
  documents: ["International license rules?", "Security deposit amount?", "Age requirement?"],
};

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [characterCount, setCharacterCount] = useState(0);
  const [suggestions, setSuggestions] = useState<string[]>(DEFAULT_SUGGESTIONS);
  const [rateLimitError, setRateLimitError] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const MAX_CHAR_LIMIT = 250;
  const SESSION_STORAGE_KEY = "sandy_chat_history";

  // Load chat history from sessionStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedHistory = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (savedHistory) {
      try {
        setMessages(JSON.parse(savedHistory));
      } catch (err) {
        console.error("Failed to parse chat history", err);
      }
    } else {
      // Set initial message
      const initialMsg: Message = {
        id: "initial_sandy",
        text: "Hey there! 🌊 Welcome to San & Sand Goa. I'm Sandy, your virtual ride companion. Tell me, are you looking for a zippy scooter or a cruising motorcycle? 🛵🌴",
        sender: "bot",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages([initialMsg]);
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify([initialMsg]));
    }
  }, []);

  // Save chat history to sessionStorage when it updates
  const saveChatHistory = (updatedMessages: Message[]) => {
    setMessages(updatedMessages);
    if (typeof window !== "undefined") {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedMessages));
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Handle auto-grow textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 100)}px`;
    }
  }, [inputValue]);

  const detectContext = (text: string): string => {
    const q = text.toLowerCase();
    if (q.includes("book") || q.includes("rent") || q.includes("reserve")) return "booking";
    if (q.includes("price") || q.includes("cost") || q.includes("cheap") || q.includes("rate")) return "pricing";
    if (q.includes("delivery") || q.includes("hotel") || q.includes("airport") || q.includes("pickup")) return "delivery";
    if (q.includes("document") || q.includes("license") || q.includes("proof")) return "documents";
    return "default";
  };

  const updateSuggestions = (context: string) => {
    const newSuggestions = TOPIC_SUGGESTIONS[context] || DEFAULT_SUGGESTIONS;
    setSuggestions(newSuggestions);
  };

  const handleSend = async (text: string) => {
    if (!text.trim()) return;
    if (messages.filter((m) => m.sender === "user").length >= 30) {
      setRateLimitError(true);
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      text,
      sender: "user",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedMessages = [...messages, userMessage];
    saveChatHistory(updatedMessages);
    setInputValue("");
    setCharacterCount(0);
    setIsTyping(true);

    const context = detectContext(text);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({
            sender: m.sender,
            text: m.text,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Chatbot API offline");
      }

      const data = await response.json();

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: data.text || "Thanks for your inquiry! Our support line is available 24/7 at +91 80504 55546. 🌴",
        sender: "bot",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      saveChatHistory([...updatedMessages, botMessage]);
      updateSuggestions(context);
    } catch (err) {
      console.warn("API route failed, running client rule engine.", err);
      // Client offline/rule fallback logic
      setTimeout(() => {
        let reply = "I'd love to help you with that! 🌴 I am Sandy, your Goan ride companion. I can tell you about bike prices, documents, and free hotel delivery. Ping our team on WhatsApp at +91 80504 55546! 🛵";
        
        const q = text.toLowerCase();
        if (q.includes("book") || q.includes("rent")) {
          reply = "Booking a ride is quick and simple! 🏍️ Just pick your vehicle from the Fleet page, enter your dates and pick-up location, and proceed to booking. Or talk to us on WhatsApp +91 80504 55546.";
        } else if (q.includes("document") || q.includes("license")) {
          reply = "To rent, you need: \n1. Original Driving License (DL) 📋\n2. Aadhaar card or Passport copy\n3. Refundable security deposit (₹1,000 to ₹2,000 depending on vehicle).";
        } else if (q.includes("price") || q.includes("cost")) {
          reply = "Rates start at ₹399/day for Scooters (Activa 6G, Vespa) and up to ₹1,299-₹1,599/day for Royal Enfield Classic/Himalayan cruisers. Check the fleet list for full details!";
        } else if (q.includes("delivery") || q.includes("hotel")) {
          reply = "Yes! We offer FREE doorstep delivery and pick-up to hotels and guesthouses in Calangute, Baga, Candolim, and Anjuna. Small charges apply for airport drops.";
        }

        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: reply,
          sender: "bot",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        saveChatHistory([...updatedMessages, botMessage]);
        updateSuggestions(context);
        setIsTyping(false);
      }, 1200);
      return;
    } finally {
      setIsTyping(false);
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    if (val.length <= MAX_CHAR_LIMIT) {
      setInputValue(val);
      setCharacterCount(val.length);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(inputValue);
    }
  };

  const clearChat = () => {
    if (typeof window === "undefined") return;
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    const initialMsg: Message = {
      id: "initial_sandy",
      text: "Hey there! 🌊 Welcome to San & Sand Goa. I'm Sandy, your virtual ride companion. How can I help you today?",
      sender: "bot",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages([initialMsg]);
    setRateLimitError(false);
  };

  return (
    <>
      {/* Floating Action Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-cyan-600 to-cyan-500 text-white shadow-xl shadow-cyan-500/30 flex items-center justify-center hover:shadow-cyan-500/50 transition-shadow duration-300 cursor-pointer"
            aria-label="Open virtual assistant"
          >
            <MessageCircle className="w-6 h-6 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat window takeover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="fixed bottom-0 right-0 md:bottom-6 md:right-6 z-50 w-full h-[100dvh] md:w-[380px] md:h-[580px] md:max-h-[calc(100vh-120px)] bg-slate-900 border border-slate-800 md:rounded-3xl shadow-2xl flex flex-col overflow-hidden glass-dark-ui"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-b border-slate-800 px-5 py-4 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-cyan-950 border border-cyan-800/50 flex items-center justify-center">
                    <Bot className="w-5.5 h-5.5 text-cyan-400" />
                  </div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-900 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm flex items-center gap-1.5">
                    Sandy
                    <span className="text-[10px] font-semibold text-cyan-400 bg-cyan-950 px-1.5 py-0.5 rounded border border-cyan-900/30 flex items-center gap-0.5 uppercase">
                      <Sparkles className="w-2.5 h-2.5" /> AI Assistant
                    </span>
                  </h3>
                  <p className="text-[10px] text-slate-400 font-medium">Beachy Hospitality • 24/7 Online</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={clearChat}
                  title="Clear history"
                  className="text-xs text-slate-500 hover:text-slate-300 p-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  Reset
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  aria-label="Close Sandy"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Message Body */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-slate-950/70 scrollbar-thin scrollbar-thumb-slate-800">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`flex items-start gap-2.5 max-w-[85%] ${
                      message.sender === "user" ? "flex-row-reverse" : ""
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                        message.sender === "bot" ? "bg-cyan-950/50 border border-cyan-800/30" : "bg-slate-800"
                      }`}
                    >
                      {message.sender === "bot" ? (
                        <Bot className="w-3.5 h-3.5 text-cyan-400" />
                      ) : (
                        <User className="w-3.5 h-3.5 text-slate-300" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <div
                        className={`px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                          message.sender === "bot"
                            ? "bg-slate-900 text-slate-200 border border-slate-800/80 rounded-tl-none"
                            : "bg-cyan-600 text-white rounded-tr-none shadow-lg shadow-cyan-500/10"
                        }`}
                      >
                        {message.text.split("\n").map((line, idx) => (
                          <span key={idx} className="block mt-0.5">{line}</span>
                        ))}
                      </div>
                      <span className="text-[9px] text-slate-500 block px-1 text-right">
                        {message.timestamp}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-cyan-950/50 border border-cyan-800/30 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                  <div className="bg-slate-900 border border-slate-850 px-4 py-3 rounded-2xl rounded-tl-none flex flex-col gap-1">
                    <div className="flex gap-1.5 items-center">
                      <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                    <span className="text-[9px] text-slate-500">Sandy is thinking...</span>
                  </div>
                </div>
              )}

              {rateLimitError && (
                <div className="p-3.5 bg-rose-950/40 border border-rose-900/40 rounded-2xl flex gap-2.5 text-rose-350 text-xs">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <p>
                    Session rate-limit reached. Please restart the session using the <strong>Reset</strong> button above.
                  </p>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Contextual Suggestion Chips */}
            {!rateLimitError && suggestions.length > 0 && (
              <div className="px-4 py-3 border-t border-slate-800/60 bg-slate-950 flex-shrink-0 overflow-x-auto scrollbar-none">
                <div className="flex gap-2 whitespace-nowrap">
                  {suggestions.map((q) => (
                    <button
                      key={q}
                      onClick={() => handleSend(q)}
                      className="text-[10px] px-3.5 py-1.5 rounded-full bg-slate-900 text-cyan-400 border border-slate-800 hover:bg-cyan-950 hover:text-cyan-300 hover:border-cyan-800/40 transition-all font-medium cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Bar */}
            <div className="px-4 py-3.5 border-t border-slate-850 bg-slate-900 flex-shrink-0">
              <div className="flex items-end gap-2.5 bg-slate-950 border border-slate-800 focus-within:border-cyan-800 rounded-2xl p-2.5 transition-all">
                <textarea
                  ref={textareaRef}
                  value={inputValue}
                  onChange={handleTextareaChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask Sandy a question..."
                  rows={1}
                  className="flex-1 px-1 bg-transparent text-slate-200 text-xs placeholder:text-slate-500 focus:outline-none resize-none max-h-[100px] overflow-y-auto scrollbar-none leading-relaxed"
                />
                
                <div className="flex items-center gap-2">
                  <span className="text-[9px] text-slate-500">
                    {characterCount}/{MAX_CHAR_LIMIT}
                  </span>
                  
                  <button
                    onClick={() => handleSend(inputValue)}
                    disabled={!inputValue.trim() || rateLimitError}
                    className="p-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors shadow-lg shadow-cyan-600/10 cursor-pointer"
                    aria-label="Send query"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
