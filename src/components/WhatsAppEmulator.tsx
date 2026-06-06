/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Mic, 
  Square, 
  Check, 
  CheckCheck, 
  MoreVertical, 
  Phone, 
  Video, 
  ShieldCheck,
  Volume2
} from 'lucide-react';
import { ChatMessage } from '../types';

interface WhatsAppEmulatorProps {
  messages: ChatMessage[];
  onSendMessage: (text: string, isAudio?: boolean, audioDuration?: string) => void;
  isTyping: boolean;
  onClearChat: () => void;
  userName: string;
}

export default function WhatsAppEmulator({
  messages,
  onSendMessage,
  isTyping,
  onClearChat,
  userName
}: WhatsAppEmulatorProps) {
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const recordingTimer = useRef<NodeJS.Timeout | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Voice recording seconds ticker
  useEffect(() => {
    if (isRecording) {
      recordingTimer.current = setInterval(() => {
        setRecordingSeconds(sec => sec + 1);
      }, 1000);
    } else {
      if (recordingTimer.current) {
        clearInterval(recordingTimer.current);
      }
      setRecordingSeconds(0);
    }
    return () => {
      if (recordingTimer.current) clearInterval(recordingTimer.current);
    };
  }, [isRecording]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim(), false);
    setInputText('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend();
  };

  const startVoiceSim = () => {
    setIsRecording(true);
  };

  const stopVoiceSimAndSend = () => {
    setIsRecording(false);
    const duration = `00:${recordingSeconds < 10 ? '0' + recordingSeconds : recordingSeconds}`;
    const transcripts = [
      "Can you transfer ₦4,500 to Aisha on Providus Bank?",
      "Buy MTN airtime key of 1,000 for line 08031234567",
      "Draft $100 card for web payment please",
      "Check wallet status"
    ];
    // pick random simulated transcription
    const textTrans = transcripts[Math.floor(Math.random() * transcripts.length)];
    onSendMessage(`[Voice Note: "${textTrans}"]`, true, duration);
  };

  return (
    <div id="whatsapp-phone-mockup" className="relative mx-auto w-full max-w-[420px] h-[780px] bg-slate-950 rounded-[48px] p-3 border-8 border-slate-800 shadow-2xl flex flex-col overflow-hidden">
      
      {/* Phone Notch/Speaker Header */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 w-32 h-4 bg-slate-800 rounded-full z-20 flex justify-center items-center">
        <div className="w-12 h-1 bg-slate-900 rounded-full"></div>
      </div>

      {/* WhatsApp App Title & Status bar */}
      <div className="flex justify-between items-center bg-[#075e54] text-white pt-6 pb-3 px-4 shadow-md z-10">
        <div className="flex items-center gap-2">
          {/* Green Status indicator */}
          <div className="relative w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-[#075e54] font-extrabold shadow-inner">
            <span className="text-base text-emerald-850">W</span>
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-[#075e54] rounded-full"></div>
          </div>
          <div>
            <div className="flex items-center gap-1">
              <span className="font-semibold text-sm leading-tight text-white">WavieBank Bot</span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 fill-emerald-305" />
            </div>
            <span className="text-[10px] text-emerald-100/80">business account</span>
          </div>
        </div>

        <div className="flex items-center gap-3.5 text-emerald-100">
          <Phone className="w-4 h-4 cursor-pointer hover:text-white transition" />
          <Video className="w-4 h-4 cursor-pointer hover:text-white transition" />
          <div className="relative group">
            <MoreVertical className="w-4 h-4 cursor-pointer hover:text-white transition" onClick={onClearChat} title="Clear Chat History" />
          </div>
        </div>
      </div>

      {/* Verified Notice banner - Compacted & Integrated beautifully */}
      <div className="bg-[#fff9db] text-[#424242] text-[10px] py-1.5 px-3 flex items-center justify-center gap-1.5 shadow-sm text-center font-medium leading-tight">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
        <span>Tap options in the dashboard or type with natural Pidgin commands.</span>
      </div>

      {/* Chat Wallpaper Area */}
      <div 
        id="whatsapp-chat-arena"
        className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-3 bg-[#efeae2] relative"
        style={{ backgroundImage: 'radial-gradient(#dfdcd6 1.2px, transparent 1.2px)', backgroundSize: '16px 16px' }}
      >
        {/* Sticky welcome info */}
        <div className="mx-auto bg-white/95 backdrop-blur-sm border border-slate-200/65 text-slate-700 text-[11px] py-2 px-3.5 rounded-xl max-w-[90%] text-center shadow-sm leading-relaxed">
          💡 <span className="font-semibold text-[#075e54]">Chat-Banking Sandbox</span>
          <p className="mt-0.5 text-slate-500 font-medium">Type transfers, airtime top-ups, virtual card requests, or BVN verification in plain Pidgin/English.</p>
        </div>

        {/* Message Loop */}
        {messages.map((msg) => {
          const isBot = msg.sender === 'bot';
          return (
            <div 
              key={msg.id}
              className={`flex flex-col max-w-[85%] ${isBot ? 'self-start' : 'self-end'}`}
            >
              <div 
                className={`p-3 rounded-2xl relative shadow-sm text-sm border ${
                  isBot 
                    ? 'bg-white text-slate-800 rounded-tl-none border-white' 
                    : 'bg-[#e2f7cb] text-emerald-950 rounded-tr-none border-[#d4f3b7]'
                }`}
              >
                {/* Audio label if voice message */}
                {msg.isAudio && (
                  <div className="flex items-center gap-2 mb-1.5 bg-black/5 p-1 px-2 rounded-lg text-xs text-slate-700 font-mono">
                    <Volume2 className="w-3.5 h-3.5 text-[#075e54] animate-pulse" />
                    <span>Voice Note ({msg.audioDuration})</span>
                  </div>
                )}

                {/* Main Body */}
                <span className="whitespace-pre-line leading-relaxed font-sans">{msg.text}</span>

                {/* Timestamp & Read ticks */}
                <div className="flex justify-end items-center gap-1 mt-1 text-[10px] text-slate-500 float-right">
                  <span>{msg.timestamp}</span>
                  {!isBot ? (
                    <CheckCheck className="w-3.5 h-3.5 text-blue-500" />
                  ) : (
                    <span className="w-1 h-1"></span>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Typing indicator */}
        {isTyping && (
          <div className="self-start bg-white text-slate-800 rounded-2xl rounded-tl-none p-3 shadow-sm border border-white max-w-[120px] flex items-center justify-center gap-1">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce"></span>
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Interactive Bottom Input Row */}
      <div className="bg-slate-950 p-2.5 flex items-center gap-2 border-t border-slate-900">
        <div className="flex-1 bg-slate-900 text-white rounded-full flex items-center px-4 py-2 border border-slate-800">
          <input 
            type="text"
            className="flex-1 bg-transparent text-sm focus:outline-none placeholder-slate-500 text-white font-medium"
            placeholder={isRecording ? "Listening..." : "Type NGN transfer, BVN..."}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyPress}
            disabled={isRecording}
          />
        </div>

        {/* Dynamic Mic/Record vs SEND Button */}
        {inputText.trim() ? (
          <button 
            onClick={handleSend}
            className="w-10 h-10 bg-emerald-500 hover:bg-emerald-400 text-white rounded-full flex items-center justify-center shadow-lg transition-all"
          >
            <Send className="w-4 h-4 ml-0.5 text-slate-950 font-bold" />
          </button>
        ) : (
          <div className="flex items-center gap-1.5">
            {isRecording ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-red-400 font-mono animate-pulse">{recordingSeconds}s</span>
                <button 
                  onClick={stopVoiceSimAndSend}
                  className="w-10 h-10 bg-red-500 hover:bg-red-400 text-white rounded-full flex items-center justify-center animate-bounce shadow-lg"
                  title="Stop and Send Voice Note"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
              </div>
            ) : (
              <button 
                onClick={startVoiceSim}
                className="w-10 h-10 bg-transparent text-slate-400 hover:text-white rounded-full flex items-center justify-center hover:bg-slate-800 transition-all"
                title="Simulate Voice"
              >
                <Mic className="w-5 h-5 text-emerald-400" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Decorative Phone Bottom bar indicator */}
      <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-28 h-1 bg-slate-700 rounded-full"></div>
    </div>
  );
}
