import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Volume2,
  VolumeX,
  Copy,
  Check,
  User,
  Sparkles,
  RefreshCw,
  Zap,
  ArrowRight,
  Code,
  BookOpen,
  Briefcase,
  Play,
  Square,
  HelpCircle,
  FileCheck,
  Languages,
  Brain,
} from "lucide-react";
import { AssistantMode, Message, CustomDoc, StoredMemory, OwnerProfile } from "../types";

interface ChatAreaProps {
  messages: Message[];
  currentMode: AssistantMode;
  onSendMessage: (content: string) => void;
  isLoading: boolean;
  onClearChat: () => void;
  activeLanguage: "bn" | "en";
  customDocuments: CustomDoc[];
  storedMemory: StoredMemory[];
  ownerProfile: OwnerProfile;
}

export default function ChatArea({
  messages,
  currentMode,
  onSendMessage,
  isLoading,
  onClearChat,
  activeLanguage,
  customDocuments,
  storedMemory,
  ownerProfile,
}: ChatAreaProps) {
  const [inputText, setInputText] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [ttsVoice, setTtsVoice] = useState<"Kore" | "Zephyr" | "Puck" | "Fenrir" | "Charon">("Kore");
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const [isTtsLoading, setIsTtsLoading] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Auto-scroll on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Clean-up voice on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText.trim());
    setInputText("");
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Speaks Zartashi's response via our AI TTS engine
  const handleToggleSpeech = async (msg: Message) => {
    if (playingMessageId === msg.id) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setPlayingMessageId(null);
      return;
    }

    setIsTtsLoading(msg.id);

    try {
      // 1. Fetch from backend TTS api
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: msg.content,
          voice: ttsVoice,
          ownerProfile: ownerProfile,
        }),
      });

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      if (data.audio) {
        // Create audio blob dynamically using correct mimeType returned by the server
        const binaryString = atob(data.audio);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const mimeType = data.mimeType || "audio/mp3";
        const blob = new Blob([bytes], { type: mimeType });
        const url = URL.createObjectURL(blob);

        if (audioRef.current) {
          audioRef.current.pause();
        }

        const audio = new Audio(url);
        audioRef.current = audio;
        
        audio.onended = () => {
          setPlayingMessageId(null);
        };

        setPlayingMessageId(msg.id);
        audio.play();
      }
    } catch (err) {
      console.error("TTS playback issue:", err);
      alert(activeLanguage === "bn" ? "ভয়েস জেনারেট করতে সমস্যা হয়েছে।" : "Failed to load speech synthesis.");
    } finally {
      setIsTtsLoading(null);
    }
  };

  const isBn = activeLanguage === "bn";

  // Starter suggestion chips based on the mode config
  const getSuggestions = () => {
    switch (currentMode) {
      case "coding":
        return [
          {
            bn: "একটি Node.js Express.js কোড দাও যা জেসন ফাইল পড়ে",
            en: "Give me an Express.js API endpoint that parses custom JSON securely",
          },
          {
            bn: "React useEffect অনন্ত লুপ বাগ কীভাবে সমাধান করব?",
            en: "What causes a React useEffect infinite re-render loop and how do I resolve it?",
          },
        ];
      case "study":
        return [
          {
            bn: "সোক্রেটিক পদ্ধতিতে কোয়ান্টাম ওয়েভ ফাংশন বোঝাও",
            en: "Explain Quantum Wave functions using Socratic metaphors and analogies",
          },
          {
            bn: "পড়া মনে রাখার জন্য রিভিশন কার্ড বানানোর কৌশল দাও",
            en: "Create a revision card outline for cellular bioenergetics",
          },
        ];
      case "content":
        return [
          {
            bn: "নতুন আইফোন রিভিউ এর আকর্ষণীয় আউটলাইন দাও",
            en: "Outline a highly viral 30-second tech gadget review video script",
          },
          {
            bn: "ডিজিটাল প্রোডাক্ট বিপণনের জন্য ৩টি ক্রিয়েটিভ ফেসবুক পোস্ট",
            en: "Draft 3 high-converting creative ad copies and tags for an educational course",
          },
        ];
      case "business":
        return [
          {
            bn: "একটি মাইক্রো-সাশ (Micro-SaaS) ব্যবসার SWOT অ্যানালিসিস",
            en: "Conduct a standard SWOT analysis for a solopreneur micro-SaaS workspace",
          },
          {
            bn: "এলটিভি (LTV) এবং সিএসি (CAC) অনুপাত হিসাব করার সূত্র",
            en: "Explain standard LTV-to-CAC ratios and what figures indicate sound unit economics",
          },
        ];
      default:
        return [
          {
            bn: "হাই জড়তাশি, আজ আমার দৈনিক রুটিন গোছাতে সাহায্য করো",
            en: "Hi Zartashi, help me organize my high-priority daily tasks today",
          },
          {
            bn: "স্মৃতি পরীক্ষায় সাহায্য করো, আমার পছন্দ সেভ হয়েছে কিনা দেখো",
            en: "Read what goals you hold in my saved memory vault",
          },
        ];
    }
  };

  // Structured custom high-fidelity markdown parser yielding premium styled divisions
  const renderMessageContent = (content: string, id: string) => {
    // Check if contains structured segments
    const lines = content.split("\n");
    const formattedElements: React.ReactNode[] = [];
    let keyCounter = 0;

    let inCodeBlock = false;
    let codeBlockContent: string[] = [];
    let codeBlockLanguage = "";

    const flushCodeBlock = () => {
      const codeText = codeBlockContent.join("\n");
      const currentBlockText = codeText; // capture closure
      const blockId = `${id}-code-${keyCounter++}`;
      
      formattedElements.push(
        <div key={blockId} className="my-4 border border-[#e6e2d3] rounded-xl overflow-hidden shadow-xs bg-stone-900 font-mono text-stone-100 text-xs">
          <div className="flex items-center justify-between px-4 py-2.5 bg-stone-850 border-b border-stone-800 text-stone-400 text-[10px] uppercase font-bold tracking-wider">
            <span>{codeBlockLanguage || "code block"}</span>
            <button
              onClick={() => handleCopyText(currentBlockText, blockId)}
              className="flex items-center gap-1 hover:text-stone-100 transition cursor-pointer"
            >
              {copiedId === blockId ? (
                <>
                  <Check size={11} className="text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy size={11} />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <pre className="p-4 overflow-x-auto whitespace-pre leading-relaxed text-stone-200">
            <code>{codeText}</code>
          </pre>
        </div>
      );
      codeBlockContent = [];
      inCodeBlock = false;
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Code block delimiters handler
      if (line.trim().startsWith("```")) {
        if (inCodeBlock) {
          flushCodeBlock();
        } else {
          inCodeBlock = true;
          codeBlockLanguage = line.trim().slice(3) || "typescript";
        }
        continue;
      }

      if (inCodeBlock) {
        codeBlockContent.push(line);
        continue;
      }

      // Headers Parser (supporting Zartashi Schematics specifically)
      const trimmedLine = line.trim();
      if (trimmedLine.startsWith("###")) {
        const headerText = trimmedLine.replace(/^###\s*/, "");
        const isBilingualHeader = headerText.includes("/");
        const displayLabel = isBilingualHeader ? headerText : headerText;

        formattedElements.push(
          <div
            key={`h3-${i}`}
            className="mt-6 mb-3 flex items-center gap-2 border-b border-[#e6e2d3]/50 pb-2.5"
          >
            <span className="w-1.5 h-4 bg-[#df6a50] rounded-full" />
            <span className="font-sans font-bold text-sm text-stone-800 tracking-tight uppercase">
              {displayLabel}
            </span>
          </div>
        );
        continue;
      }

      if (trimmedLine.startsWith("##")) {
        const headerText = trimmedLine.replace(/^##\s*/, "");
        formattedElements.push(
          <h2 key={`h2-${i}`} className="text-stone-800 font-bold text-base tracking-tight mt-6 mb-3">
            {headerText}
          </h2>
        );
        continue;
      }

      if (trimmedLine.startsWith("#")) {
        const headerText = trimmedLine.replace(/^#\s*/, "");
        formattedElements.push(
          <h1 key={`h1-${i}`} className="text-stone-900 font-extrabold text-lg mt-7 mb-4 tracking-tight border-b-2 border-stone-100 pb-2">
            {headerText}
          </h1>
        );
        continue;
      }

      // Bullet List Parser
      if (trimmedLine.startsWith("-") || trimmedLine.startsWith("*")) {
        const listText = trimmedLine.replace(/^[-*]\s*/, "");
        formattedElements.push(
          <div key={`li-${i}`} className="flex items-start gap-2.5 pl-2 my-1.5">
            <span className="text-[#df6a50] shrink-0 mt-2 text-xs font-bold font-mono">■</span>
            <p className="text-stone-700 text-xs leading-relaxed flex-1">{listText}</p>
          </div>
        );
        continue;
      }

      // Numbered List Parser
      if (/^\d+\.\s/.test(trimmedLine)) {
        const listText = trimmedLine.replace(/^\d+\.\s*/, "");
        const num = trimmedLine.match(/^\d+/)![0];
        formattedElements.push(
          <div key={`nli-${i}`} className="flex items-start gap-3 pl-2 my-2">
            <span className="text-[#df6a50] shrink-0 mt-0.5 text-xs font-mono font-bold font-semibold bg-[#df6a50]/10 w-5 h-5 rounded-full flex items-center justify-center border border-[#df6a50]/20">
              {num}
            </span>
            <p className="text-stone-700 text-xs leading-relaxed flex-1 pt-0.5">{listText}</p>
          </div>
        );
        continue;
      }

      // Standard text line with potential bold tags **
      if (line.trim() === "") {
        formattedElements.push(<div key={`br-${i}`} className="h-2.5" />);
      } else {
        // Parse bold elements in line
        const parts = line.split(/\*\*([^*]+)\*\*/g);
        const textNodes = parts.map((part, index) => {
          if (index % 2 === 1) {
            return <strong key={index} className="font-bold text-stone-850 bg-stone-100/50 px-1 py-0.5 rounded text-stone-900">{part}</strong>;
          }
          return part;
        });

        formattedElements.push(
          <p key={`p-${i}`} className="text-xs text-stone-700 leading-relaxed font-sans mb-1.5 break-words">
            {textNodes}
          </p>
        );
      }
    }

    if (inCodeBlock) {
      flushCodeBlock();
    }

    return formattedElements;
  };

  return (
    <div className="flex h-full w-full overflow-hidden bg-gradient-to-br from-[#fffbfb] via-[#fff8f9] to-[#fff5f6] font-sans">
      
      {/* Left Column: Full-Stack Conversational Stream */}
      <div id="chat_workspace_panel" className="flex-1 flex flex-col h-full bg-transparent overflow-hidden border-r border-pink-105 min-w-0">
      
      {/* Top Banner Control Panel */}
      <header className="px-6 py-4 border-b border-pink-100 flex items-center justify-between bg-white/85 backdrop-blur-md sticky top-0 z-10 shadow-xs">
        <div id="zartashi_status_bar" className="flex items-center gap-3">
          <div className="relative">
            <div className={`w-3.5 h-3.5 rounded-full absolute bottom-[-1px] right-[-1px] border-2 border-white ${isLoading ? "bg-pink-400" : "bg-emerald-500"} ${isLoading ? "animate-pulse" : ""}`} />
            <div className="w-10 h-10 rounded-full bg-pink-50 border border-pink-200 flex items-center justify-center text-pink-600 overflow-hidden shrink-0 relative">
              {ownerProfile.aiAvatarUrl ? (
                <img
                  src={ownerProfile.aiAvatarUrl}
                  alt="Zartashi avatar"
                  className="w-full h-full object-cover animate-fade-in"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="text-xl">🌸</span>
              )}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-stone-800">Zartashi AI</span>
              <span className="text-[10px] bg-stone-100 text-stone-500 font-mono px-2 py-0.5 rounded-full font-medium border border-stone-200 uppercase">
                {currentMode} mode
              </span>
            </div>
            <p className="text-[10px] text-stone-400 mt-0.5 flex items-center gap-1">
              {isLoading ? (
                <>
                  <span className="w-1 h-1 rounded-full bg-[#df6a50] animate-bounce" />
                  <span>{isBn ? "জড়তাশি ভাবছে..." : "Assistant formulating thoughts..."}</span>
                </>
              ) : (
                <>
                  <span className="w-1 h-1 rounded-full bg-emerald-500" />
                  <span>{isBn ? "আপনার সেবায় প্রস্তুত" : "Always at your service owner"}</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Action Controls: Voice configuration and Clear chat */}
        <div className="flex items-center gap-3">
          {/* Custom Voice selector */}
          <div className="hidden sm:flex items-center gap-1.5 border border-[#e6e2d3] rounded-lg p-1.5 bg-stone-50 text-xs">
            <Languages size={13} className="text-stone-400 ml-1" />
            <select
              value={ttsVoice}
              onChange={(e) => setTtsVoice(e.target.value as any)}
              className="text-[11px] font-semibold text-stone-600 bg-transparent border-none focus:outline-none cursor-pointer pr-1"
              title={isBn ? "অ্যাসিস্ট্যান্ট কণ্ঠস্বর" : "TTS Person voice"}
            >
              <option value="Kore">Kore / Friendly Female</option>
              <option value="Zephyr">Zephyr / Caring Female</option>
              <option value="Puck">Puck / Playful Male</option>
              <option value="Fenrir">Fenrir / Nordic Deep</option>
              <option value="Charon">Charon / Deep Reader</option>
            </select>
          </div>

          <button
            onClick={onClearChat}
            className="text-[11px] text-stone-400 hover:text-[#df6a50] px-2.5 py-1.5 rounded-md border border-stone-200/60 hover:border-[#df6a50]/20 bg-stone-50/50 hover:bg-[#df6a50]/5 transition font-semibold flex items-center gap-1 cursor-pointer"
            title={isBn ? "আলাপন সাফ করুন" : "Wipe session history"}
          >
            <RefreshCw size={11} />
            <span>{isBn ? "ক্লিয়ার" : "Clear"}</span>
          </button>
        </div>
      </header>

      {/* Main Conversation Feed Area */}
      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6">
        {messages.length === 0 ? (
          /* Empty State Welcome Hub */
          <div className="max-w-xl mx-auto text-center space-y-8 my-8 animate-fade-in">
            <div className="space-y-3">
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-[#df6a50]/20 rounded-full blur-md animate-ping opacity-75" />
                <div className="w-16 h-16 rounded-full bg-[#df6a50]/10 border border-[#df6a50]/20 flex items-center justify-center text-[#df6a50] mx-auto relative">
                  <Sparkles size={30} className="animate-pulse" />
                </div>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-stone-800">
                {isBn ? "আসসালামু আলাইকুম, আমি জড়তাশি এআই।" : "Assalamu Alaikum, I am Zartashi AI."}
              </h2>
              <p className="text-xs text-stone-500 leading-relaxed max-w-md mx-auto">
                {isBn
                  ? "আপনার দিনটিকে ফলপ্রসূ করতে এবং যেকোনো জটিল কাজে সাহায্য করতে আমি প্রস্তুত। উপরে আমার বিভিন্ন মোড ও জ্ঞানকোষ দেখতে পারেন।"
                  : "I am your personal intelligence suite. I remember your preferences from stored memories and access custom uploaded files to deliver perfect solutions."}
              </p>
            </div>

            {/* Context Stats indicators */}
            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
              <div className="p-3.5 bg-[#fcfbfa] border border-[#e6e2d3]/60 rounded-xl text-left space-y-1">
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wide">{isBn ? "সংযুক্ত জ্ঞান কোষ" : "Uploaded Context"}</span>
                <p className="text-sm font-bold text-stone-700 flex items-center gap-1.5">
                  <FileCheck size={14} className="text-[#df6a50]" />
                  {customDocuments.length} {isBn ? "টি ফাইল" : "files"}
                </p>
              </div>
              <div className="p-3.5 bg-[#fcfbfa] border border-[#e6e2d3]/60 rounded-xl text-left space-y-1">
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wide">{isBn ? "স্মরণকৃত তথ্য" : "Stored Memories"}</span>
                <p className="text-sm font-bold text-stone-700 flex items-center gap-1.5">
                  <Brain size={14} className="text-[#df6a50]" />
                  {storedMemory.length} {isBn ? "টি ঘটনা" : "facts"}
                </p>
              </div>
            </div>

            {/* Starter Suggestion Chips Grid layout */}
            <div className="space-y-3 pt-4">
              <p className="text-[10px] font-extrabold text-stone-400 uppercase tracking-widest flex items-center justify-center gap-1.5">
                <Zap size={11} className="text-[#df6a50]" />
                {isBn ? "নিচের যেকোনো টপিক দিয়ে শুরু করুন" : "Launch immediate work sample"}
              </p>
              <div className="grid gap-2.5 max-w-md mx-auto">
                {getSuggestions().map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setInputText(isBn ? sug.bn : sug.en);
                      onSendMessage(isBn ? sug.bn : sug.en);
                    }}
                    className="w-full text-left p-3 rounded-lg border border-[#e6e2d3]/60 hover:border-[#df6a50]/40 bg-stone-50/50 hover:bg-white text-xs hover:text-stone-850 hover:shadow-2xs transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <span className="font-medium text-stone-600 group-hover:text-stone-850 line-clamp-1">
                      {isBn ? sug.bn : sug.en}
                    </span>
                    <ArrowRight size={13} className="text-stone-400 group-hover:translate-x-0.5 group-hover:text-[#df6a50] transition-transform" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Actual Thread view list */
          <div className="max-w-2xl mx-auto space-y-6">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3.5 ${isUser ? "justify-end" : "justify-start"} animate-fade-in`}
                >
                  {/* Portrait Avatar on the left */}
                  {!isUser && (
                    <div className="w-8 h-8 rounded-full border border-pink-200 flex items-center justify-center shrink-0 mt-1 overflow-hidden bg-pink-50 text-pink-600 relative">
                      {ownerProfile.aiAvatarUrl ? (
                        <img
                          src={ownerProfile.aiAvatarUrl}
                          alt="Z"
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span className="text-sm">🌸</span>
                      )}
                    </div>
                  )}

                  {/* Text bubble frame */}
                  <div
                    className={`max-w-[85%] rounded-2xl px-5 py-4 border relative group ${
                      isUser
                        ? "bg-[#df6a50]/5 text-stone-850 border-[#df6a50]/15 rounded-tr-xs"
                        : "bg-white text-stone-800 border-[#e6e2d3]/80 rounded-tl-xs"
                    }`}
                  >
                    {/* Floating Utilities (TTS and Copy actions) */}
                    <div
                      className={`absolute top-2.5 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 bg-white/80 backdrop-blur-xs px-1.5 py-1 rounded-md border border-stone-150`}
                    >
                      {/* Hear Voice button */}
                      {!isUser && (
                        <button
                          onClick={() => handleToggleSpeech(msg)}
                          disabled={isTtsLoading === msg.id}
                          className={`p-1 rounded text-stone-400 hover:text-[#df6a50] transition cursor-pointer flex items-center justify-center ${playingMessageId === msg.id ? "text-[#df6a50] animate-pulse bg-[#df6a50]/5" : ""}`}
                          title={playingMessageId === msg.id ? "স্তব্ধ করুন" : "স্পিচ শুনুন"}
                        >
                          {isTtsLoading === msg.id ? (
                            <span className="w-3 h-3 border-2 border-[#df6a50] border-t-transparent rounded-full animate-spin" />
                          ) : playingMessageId === msg.id ? (
                            <Square size={12} className="fill-[#df6a50]" />
                          ) : (
                            <Volume2 size={12} />
                          )}
                        </button>
                      )}

                      {/* Explicit text copy capability */}
                      <button
                        onClick={() => handleCopyText(msg.content, msg.id)}
                        className="p-1 rounded text-stone-400 hover:text-[#df6a50] transition cursor-pointer flex items-center justify-center"
                        title={isBn ? "কপি করুন" : "Copy layout content"}
                      >
                        {copiedId === msg.id ? (
                          <Check size={12} className="text-emerald-500" />
                        ) : (
                          <Copy size={12} />
                        )}
                      </button>
                    </div>

                    {/* Rendering Text Body */}
                    {isUser ? (
                      <p className="text-xs text-stone-800 whitespace-pre-wrap leading-relaxed font-sans">
                        {msg.content}
                      </p>
                    ) : (
                      <div className="space-y-1">
                        {renderMessageContent(msg.content, msg.id)}
                      </div>
                    )}

                    {/* Meta Time stamp banner on footer */}
                    <div className="mt-2 text-[9px] text-stone-400 font-medium text-right select-none">
                      {msg.timestamp}
                    </div>
                  </div>

                  {/* Portrait Avatar on the right */}
                  {isUser && (
                    <div className="w-8 h-8 rounded-full bg-stone-100 border border-stone-200 text-stone-500 flex items-center justify-center shrink-0 mt-1">
                      <User size={14} />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Waiting loader representing typing state */}
            {isLoading && (
              <div className="flex gap-3.5 justify-start animate-pulse">
                <div className="w-8 h-8 rounded-full border border-pink-200 flex items-center justify-center shrink-0 overflow-hidden bg-pink-50 text-pink-600 relative">
                  {ownerProfile.aiAvatarUrl ? (
                    <img
                      src={ownerProfile.aiAvatarUrl}
                      alt="Z"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="text-sm">🌸</span>
                  )}
                </div>
                <div className="bg-white border border-[#e6e2d3]/50 rounded-2xl rounded-tl-xs px-5 py-4 max-w-[85%]">
                  <div className="flex items-center gap-1.5 py-1">
                    <span className="w-2.5 h-2.5 bg-[#df6a50]/30 rounded-full animate-bounce" />
                    <span className="w-2.5 h-2.5 bg-[#df6a50]/60 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-2.5 h-2.5 bg-[#df6a50]/30 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Persistent chat input form section */}
      <footer className="p-4 border-t border-[#e6e2d3] bg-[#fdfdfc]">
        <div className="max-w-xl mx-auto">
          
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <input
              type="text"
              required
              disabled={isLoading}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                isBn
                  ? `বার্তা পাঠান... (ভাষা: বাংলা)`
                  : `Message Zartashi AI... (Language: English)`
              }
              className="w-full pl-5 pr-14 py-3 bg-white border border-[#e6e2d3] hover:border-stone-300 focus:border-[#df6a50] focus:ring-1 focus:ring-[#df6a50]/35 rounded-xl text-stone-850 font-sans text-xs focus:outline-none transition-all shadow-2xs pr-16 disabled:bg-stone-50 disabled:text-stone-400"
            />
            
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="absolute right-2 p-2 rounded-lg bg-[#df6a50] hover:bg-[#df6a50]/90 text-white transition disabled:opacity-30 disabled:hover:bg-[#df6a50] cursor-pointer"
            >
              <Send size={15} />
            </button>
          </form>

          {/* Quick status footer line */}
          <div className="mt-2 text-[10px] text-stone-400 flex items-center justify-between font-sans px-1 select-none">
            <span>
              {isBn ? "জড়তাশি আপনার ব্যক্তিগত মেমোরি ও ফাইলসমূহ বিবেচনায় নিয়ে উত্তর দিবে।" : "All models operate on server-side with customized client metadata."}
            </span>
            <span className="font-mono text-[9px] text-[#df6a50] font-semibold">Gemini 3.5 Core</span>
          </div>
        </div>
      </footer>
      </div>

      {/* Right Column: Live Studio - Interactive Companion Body Panel (Special Anime Feature) */}
      <aside id="assistant_visual_dock" className="w-[335px] h-full border-l border-pink-200/50 bg-gradient-to-b from-white via-pink-50/10 to-pink-50/20 hidden lg:flex flex-col shrink-0 overflow-y-auto p-6 relative select-none">
        <div className="space-y-6 flex flex-col h-full justify-between">
          
          {/* Header Status */}
          <div className="text-center space-y-1">
            <h4 className="font-display font-semibold text-sm text-stone-800 tracking-tight flex items-center justify-center gap-1.5 pt-1">
              <span className="animate-spin-slow text-sm">🌸</span>
              {isBn ? "লাইভ স্টুডিও • জড়তাশি" : "Live Studio • Zartashi AI"}
            </h4>
            <div className="p-1 inline-block">
              <span className={`text-[9px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-widest ${
                playingMessageId 
                  ? "bg-rose-50 text-rose-600 border border-rose-100 animate-pulse" 
                  : isLoading 
                    ? "bg-yellow-50 text-yellow-600 border border-yellow-100" 
                    : "bg-emerald-50 text-emerald-750 border border-emerald-100"
              }`}>
                {playingMessageId 
                  ? (isBn ? "কথা বলছে • SPEAKING" : "TALKING LIVE NOW") 
                  : isLoading 
                    ? (isBn ? "ভাবছে • THINKING" : "THINKING...") 
                    : (isBn ? "অনলাইন • IDLE STANDBY" : "CONNECTED ACTIVE")}
              </span>
            </div>
          </div>

          {/* Interactive Figure Body Holder */}
          <div className="relative flex-1 flex items-center justify-center min-h-[320px]">
            
            {/* Ambient soundwave / speaking pulse rings */}
            {(playingMessageId || isLoading) && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="absolute w-52 h-52 rounded-full border border-pink-300/30 animate-ping [animation-duration:1.5s]" />
                <div className="absolute w-40 h-40 rounded-full border border-pink-200/40 animate-ping [animation-duration:2.5s]" />
              </div>
            )}

            {/* Glowing 3D-feeling Card Frame */}
            <div className={`w-[210px] h-[310px] rounded-[24px] border-2 overflow-hidden shadow-md bg-white flex items-center justify-center relative group transition-all duration-700 ${
              playingMessageId 
                ? "border-pink-400 scale-[1.03] shadow-lg shadow-pink-200/50" 
                : isLoading 
                  ? "border-pink-300 opacity-95 scale-[1.01]" 
                  : "border-pink-200/70 hover:border-pink-300 animate-bounce-slow"
            }`}>
              
              {/* Zartashi's Custom Full Body Portrait (1st Image) */}
              {ownerProfile.aiBodyUrl ? (
                <img
                  src={ownerProfile.aiBodyUrl}
                  alt="Zartashi live custom body"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  referrerPolicy="no-referrer"
                />
              ) : (
                /* Fallback default beautiful portrait of fashion model wearing a sparkling silver dress */
                <img
                  src="https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=500"
                  alt="Zartashi elegant silver dress placeholder"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  referrerPolicy="no-referrer"
                />
              )}

              {/* Talking Lip & Freq bars synchronized overlay */}
              {playingMessageId && (
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/15 flex flex-col justify-between p-4 pointer-events-none">
                  {/* Speech alert */}
                  <span className="text-[8px] text-white/95 bg-[#df6a50]/60 border border-white/20 px-2 py-0.5 rounded-full tracking-wider uppercase backdrop-blur-xs font-semibold max-w-max">
                    Speech Channel Active
                  </span>

                  {/* Vocal Level Meter Bars */}
                  <div className="space-y-1 text-center">
                    <p className="text-[9px] text-white/95 font-medium tracking-wide">
                      {isBn ? "কণ্ঠে মানুষের মতো কথা বলছে" : "Synthesizing authentic voice..."}
                    </p>
                    <div className="flex items-end justify-center gap-1.5 h-10 select-none pb-1 font-mono">
                      <span className="w-1.5 h-4 bg-pink-400 rounded-full animate-bar-dance" style={{ animationDelay: '0.1s' }} />
                      <span className="w-1.5 h-7 bg-pink-400 rounded-full animate-bar-dance" style={{ animationDelay: '0.3s' }} />
                      <span className="w-1.5 h-9 bg-pink-400 rounded-full animate-bar-dance" style={{ animationDelay: '0s' }} />
                      <span className="w-1.5 h-6 bg-pink-400 rounded-full animate-bar-dance" style={{ animationDelay: '0.4s' }} />
                      <span className="w-1.5 h-8 bg-pink-400 rounded-full animate-bar-dance" style={{ animationDelay: '0.2s' }} />
                      <span className="w-1.5 h-3 bg-pink-400 rounded-full animate-bar-dance" style={{ animationDelay: '0.5s' }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Formulation indicator overlay */}
              {isLoading && (
                <div className="absolute inset-0 bg-white/25 backdrop-blur-xs flex items-center justify-center">
                  <div className="p-3 bg-white/95 rounded-2xl border border-pink-200 shadow-sm flex items-center gap-1.5">
                    <Sparkles size={14} className="text-pink-500 animate-spin" />
                    <span className="text-[11px] font-bold text-stone-700">{isBn ? "ভাবছি..." : "Thinking..."}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Assistant voice bio / stats detail */}
          <div className="bg-white border border-pink-100 rounded-2xl p-4 space-y-3 shadow-2xs bg-gradient-to-br from-white to-[#fffbfb]">
            <h5 className="text-[10px] uppercase font-bold text-pink-500 tracking-wider text-center">
              {isBn ? "জড়তাশি সুর ও স্বর নিয়ন্ত্রণ" : "Speech & Cadence Synthesizer"}
            </h5>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[10px] font-semibold text-stone-500 font-sans">
                <span>{isBn ? "অরিজিনাল কণ্ঠ" : "Voice Persona"}</span>
                <span className="text-pink-600 font-extrabold">{ttsVoice}</span>
              </div>
              <p className="text-[9px] text-stone-400 leading-relaxed font-sans">
                {isBn 
                  ? "জড়তাশী জেমিনি ৩.১ টেক্সট-টু-স্পিচ মডেল ব্যবহার করে সম্পুর্ন মানুষের মুখের ভঙ্গিমায় ও শুদ্ধ চলিত বাংলা ভাষায় কথা বলতে পারে।"
                  : "We configure Gemini modalities dynamically for maximum human vocal fidelity."}
              </p>
            </div>

            <div className="text-[9px] text-pink-400 font-medium py-1.5 border-t border-pink-100 flex items-center justify-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {isBn ? "লাইভ ক্যারেক্টার ক্যাম সক্রিয়" : "Live Character Cam Online"}
            </div>
          </div>

        </div>
      </aside>

    </div>
  );
}
