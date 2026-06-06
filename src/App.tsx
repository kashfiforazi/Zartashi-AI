import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import ChatArea from "./components/ChatArea";
import { AssistantMode, CustomDoc, StoredMemory, OwnerProfile, Message } from "./types";

export default function App() {
  // 1. Core Profile preferences (Default to owner md kawsar)
  const [ownerProfile, setOwnerProfile] = useState<OwnerProfile>(() => {
    const saved = localStorage.getItem("zartashi_owner_profile");
    if (saved) return JSON.parse(saved);
    return {
      name: "md kawsar",
      primaryLanguage: "bn",
      focusTopics: ["AI Apps", "Full Stack Development"],
      ownerGoals: "Develop premium full-stack AI tools",
    };
  });

  // 2. Custom Documents (Source files for Context Knowledge Base)
  const [customDocuments, setCustomDocuments] = useState<CustomDoc[]>(() => {
    const saved = localStorage.getItem("zartashi_custom_documents");
    return saved ? JSON.parse(saved) : [];
  });

  // 3. Stored Memories (Personal preference assertions synced to AI instructions)
  const [storedMemory, setStoredMemory] = useState<StoredMemory[]>(() => {
    const saved = localStorage.getItem("zartashi_stored_memory");
    return saved ? JSON.parse(saved) : [
      { id: "m-1", key: "Preferred framework", value: "React with TypeScript & ESM modules" },
      { id: "m-2", key: "Target workspace", value: "Cloud Run containers with Express proxy" },
      { id: "m-3", key: "Assistant Relationship", value: "Polite, supportive personal workspace coordinator" }
    ];
  });

  // 4. Conversation logs
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem("zartashi_messages");
    return saved ? JSON.parse(saved) : [];
  });

  // 5. Active operational mode
  const [currentMode, setCurrentMode] = useState<AssistantMode>("chat");
  const [isLoading, setIsLoading] = useState(false);

  // Synchronizers to local persistence
  useEffect(() => {
    localStorage.setItem("zartashi_owner_profile", JSON.stringify(ownerProfile));
  }, [ownerProfile]);

  useEffect(() => {
    localStorage.setItem("zartashi_custom_documents", JSON.stringify(customDocuments));
  }, [customDocuments]);

  useEffect(() => {
    localStorage.setItem("zartashi_stored_memory", JSON.stringify(storedMemory));
  }, [storedMemory]);

  useEffect(() => {
    localStorage.setItem("zartashi_messages", JSON.stringify(messages));
  }, [messages]);

  // Sidebar controls
  const handleAddDocument = (newDoc: Omit<CustomDoc, "id" | "uploadedAt">) => {
    const doc: CustomDoc = {
      ...newDoc,
      id: "doc-" + Date.now(),
      uploadedAt: new Date().toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };
    setCustomDocuments((prev) => [doc, ...prev]);
  };

  const handleDeleteDocument = (id: string) => {
    setCustomDocuments((prev) => prev.filter((d) => d.id !== id));
  };

  const handleAddMemory = (key: string, value: string) => {
    const mem: StoredMemory = {
      id: "mem-" + Date.now(),
      key,
      value,
    };
    setStoredMemory((prev) => [mem, ...prev]);
  };

  const handleDeleteMemory = (id: string) => {
    setStoredMemory((prev) => prev.filter((m) => m.id !== id));
  };

  const handleUpdateProfile = (updates: Partial<OwnerProfile>) => {
    setOwnerProfile((prev) => ({ ...prev, ...updates }));
  };

  // Triggers streaming response generation from Express-Gemini server API
  const handleSendMessage = async (content: string) => {
    const msgTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " UTC";
    const userMessage: Message = {
      id: "msg-owner-" + Date.now(),
      role: "user",
      content,
      timestamp: msgTime,
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      const activeMemoriesObj = storedMemory.reduce(
        (acc, curr) => ({ ...acc, [curr.key]: curr.value }),
        {}
      );

      // Contact Express full-stack API
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          currentMode,
          activeLanguage: ownerProfile.primaryLanguage,
          activeMemory: activeMemoriesObj,
          customDocuments: customDocuments,
          ownerProfile: ownerProfile,
        }),
      });

      if (!res.ok) {
        throw new Error("Assistant core server returned an error status.");
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder("utf-8");
      if (!reader) throw new Error("Connection stream read failed.");

      // Setup placeholder assistant message
      const botMsgId = "msg-assistant-" + Date.now();
      const botTimestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " UTC";
      
      setMessages((prev) => [
        ...prev,
        { id: botMsgId, role: "assistant", content: "", timestamp: botTimestamp },
      ]);

      let done = false;
      let accumulatedText = "";
      let buffer = "";

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          buffer += decoder.decode(value, { stream: !done });
          let boundary = buffer.indexOf("\n\n");
          
          while (boundary !== -1) {
            const line = buffer.substring(0, boundary).trim();
            buffer = buffer.substring(boundary + 2);
            boundary = buffer.indexOf("\n\n");

            if (line.startsWith("data: ")) {
              const rawData = line.slice(6).trim();
              if (rawData === "[DONE]") {
                done = true;
                break;
              }
              try {
                const parsed = JSON.parse(rawData);
                if (parsed.error) {
                  accumulatedText += `\n\n[অ্যাসিস্ট্যান্ট কল ব্যর্থ হয়েছে: ${parsed.error}]`;
                } else if (parsed.text) {
                  accumulatedText += parsed.text;
                }
                
                // Update live text chunks
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === botMsgId ? { ...msg, content: accumulatedText } : msg
                  )
                );
              } catch (e) {
                // Buffer incomplete JSON segments to process on the next iteration
              }
            }
          }
        }
      }
    } catch (err: any) {
      console.error("Failed to query Zartashi backend:", err);
      const botMsgId = "msg-err-" + Date.now();
      setMessages((prev) => [
        ...prev,
        {
          id: botMsgId,
          role: "assistant",
          content: `### উত্তর / Answer\nদুঃখিত মালিক! আপনার রিকুয়েস্ট সফল হয়নি। অনুগ্রহ করে আপনার API সিক্রেট যাচাই করুন।\n\n### Important Notes / গুরুত্বপুর্ন নোট\n- জেমিনি এপিআই কি ব্যাকএন্ড সার্ভারে সঠিকভাবে সংযুক্ত থাকা আবশ্যক। অনুগ্রহ করে আপনার সেটিংস ও সিক্রেট প্যানেল চেক করতে পারেন।`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " UTC",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  return (
    <div id="full_application_screen" className="flex h-screen bg-[#fcfbfa] overflow-hidden text-stone-800 antialiased">
      {/* Sidebar Management Dock */}
      <Sidebar
        currentMode={currentMode}
        setMode={setCurrentMode}
        customDocuments={customDocuments}
        onAddDocument={handleAddDocument}
        onDeleteDocument={handleDeleteDocument}
        storedMemory={storedMemory}
        onAddMemory={handleAddMemory}
        onDeleteMemory={handleDeleteMemory}
        ownerProfile={ownerProfile}
        onUpdateProfile={handleUpdateProfile}
      />

      {/* Main Conversation space */}
      <main id="chat_canvas_area" className="flex-1 h-full md:pl-80 relative select-none">
        <ChatArea
          messages={messages}
          currentMode={currentMode}
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          onClearChat={handleClearChat}
          activeLanguage={ownerProfile.primaryLanguage}
          customDocuments={customDocuments}
          storedMemory={storedMemory}
          ownerProfile={ownerProfile}
        />
      </main>
    </div>
  );
}
