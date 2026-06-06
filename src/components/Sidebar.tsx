import React, { useState, useRef } from "react";
import {
  Sparkles,
  BookOpen,
  Code,
  MessageSquare,
  Briefcase,
  FileText,
  Trash2,
  Plus,
  Volume2,
  Menu,
  X,
  Save,
  Brain,
  Languages,
  User,
  Clock,
  PlusCircle,
  FileCheck2,
  ShieldAlert,
  Key,
  Cpu,
} from "lucide-react";
import { AssistantMode, CustomDoc, StoredMemory, OwnerProfile } from "../types";

interface SidebarProps {
  currentMode: AssistantMode;
  setMode: (mode: AssistantMode) => void;
  customDocuments: CustomDoc[];
  onAddDocument: (doc: Omit<CustomDoc, "id" | "uploadedAt">) => void;
  onDeleteDocument: (id: string) => void;
  storedMemory: StoredMemory[];
  onAddMemory: (key: string, value: string) => void;
  onDeleteMemory: (id: string) => void;
  ownerProfile: OwnerProfile;
  onUpdateProfile: (profile: Partial<OwnerProfile>) => void;
}

export default function Sidebar({
  currentMode,
  setMode,
  customDocuments,
  onAddDocument,
  onDeleteDocument,
  storedMemory,
  onAddMemory,
  onDeleteMemory,
  ownerProfile,
  onUpdateProfile,
}: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"modes" | "knowledge" | "memory" | "profile">("modes");

  // Document add states
  const [docName, setDocName] = useState("");
  const [docContent, setDocContent] = useState("");
  const [showAddDoc, setShowAddDoc] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Memory add states
  const [memoryKey, setMemoryKey] = useState("");
  const [memoryVal, setMemoryVal] = useState("");
  const [showAddMem, setShowAddMem] = useState(false);

  // Mode descriptors bilingually
  const modesList = [
    {
      id: "chat" as AssistantMode,
      name: "General Assistance",
      nameBn: "সাধারণ আলোচনা",
      description: "Casual chat, smart companion, text correction and translations.",
      descriptionBn: "সহজ কথোপকথন, বুদ্ধিমান সহকারী এবং নিত্যদিনের কাজের সমাধান।",
      icon: MessageSquare,
      color: "bg-amber-100/70 text-amber-800 border-amber-200",
    },
    {
      id: "coding" as AssistantMode,
      name: "Coding Architect",
      nameBn: "কোডিং অ্যাসিস্ট্যান্ট",
      description: "Deep code generation, bug fixing, structures, and optimization.",
      descriptionBn: "উন্নত কোড জেনারেশন, বাগ ফিক্সিং, আর্কিটেকচার এবং অপ্টিমাইজেশান।",
      icon: Code,
      color: "bg-cyan-100/70 text-cyan-800 border-cyan-200",
    },
    {
      id: "study" as AssistantMode,
      name: "Socratic Study Room",
      nameBn: "অধ্যয়ন ও গবেষণা",
      description: "Thorough Socratic explanations, exam revisions, & check-in questions.",
      descriptionBn: "ধাপে ধাপে পড়া মনে রাখার কৌশল, পরীক্ষার প্রস্তুতি ও বিশ্লেষণ।",
      icon: BookOpen,
      color: "bg-emerald-100/70 text-emerald-800 border-emerald-200",
    },
    {
      id: "content" as AssistantMode,
      name: "Creative Content Suite",
      nameBn: "কনটেন্ট ক্রিয়েটর",
      description: "Engaging social copies, blog pitches, tags, and script building.",
      descriptionBn: "ফেসবুক পোস্ট, ব্লগ আউটলাইন, ক্রিয়েটিভ স্ক্রিপ্ট এবং মার্কেটিং কপি রাইটিং।",
      icon: Sparkles,
      color: "bg-pink-100/70 text-pink-800 border-pink-200",
    },
    {
      id: "business" as AssistantMode,
      name: "Business strategist",
      nameBn: "ব্যবসায়িক কৌশল",
      description: "Branding tactics, Startup pitch checks, and SWOT breakdown analysis.",
      descriptionBn: "স্টার্টআপ আইডিয়া যাচাইকরণ, ব্রান্ডিং পলিসি এবং SWOT এনালাইসিস।",
      icon: Briefcase,
      color: "bg-indigo-100/70 text-indigo-800 border-indigo-200",
    },
  ];

  // Raw file upload handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        onAddDocument({
          name: file.name,
          content: content,
          size: Math.round(file.size / 1024), // inside KB
        });
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleManualDocSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim() || !docContent.trim()) return;
    onAddDocument({
      name: docName.trim().endsWith(".txt") ? docName.trim() : `${docName.trim()}.txt`,
      content: docContent.trim(),
      size: Math.round(new Blob([docContent]).size / 1024),
    });
    setDocName("");
    setDocContent("");
    setShowAddDoc(false);
  };

  const handleMemorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memoryKey.trim() || !memoryVal.trim()) return;
    onAddMemory(memoryKey.trim(), memoryVal.trim());
    setMemoryKey("");
    setMemoryVal("");
    setShowAddMem(false);
  };

  const isBn = ownerProfile.primaryLanguage === "bn";

  return (
    <>
      {/* Mobile Sidebar Trigger Toggle button */}
      <button
        id="sidebar_mobile_toggle"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-40 bg-stone-900 text-stone-100 p-2.5 rounded-full shadow-lg md:hidden hover:bg-stone-800 transition"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Backdrop overlay for mobile */}
      {isOpen && (
        <div
          id="sidebar_backdrop"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        id="side_navigation_bar"
        className={`fixed inset-y-0 left-0 z-30 flex flex-col w-80 bg-[#f7f5f0] border-r border-[#e6e2d3] shadow-xs transform ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-transform duration-300 ease-in-out`}
      >
        {/* Workspace Brand Header */}
        <div className="flex flex-col p-6 border-b border-[#e6e2d3] bg-[#fdfdfc]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#df6a50]/10 flex items-center justify-center border border-[#df6a50]/20">
              <Sparkles className="text-[#df6a50]" size={20} />
            </div>
            <div>
              <h1 className="font-sans text-xl font-bold tracking-tight text-stone-800 flex items-center gap-1.5">
                Zartashi AI
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded-full bg-stone-200 text-stone-600">
                  v1.2
                </span>
              </h1>
              <p className="text-xs text-stone-500 font-medium">
                {isBn ? "আপনার বুদ্ধিমান ব্যক্তিগত সহকারী" : "Personal Intelligent Assistant"}
              </p>
            </div>
          </div>
        </div>

        {/* Tab Navigation Switches */}
        <div className="flex border-b border-[#e6e2d3] bg-[#f9f8f4] text-xs">
          <button
            onClick={() => setActiveTab("modes")}
            className={`flex-1 py-3 text-center font-medium transition-colors cursor-pointer border-b-2 ${
              activeTab === "modes"
                ? "border-[#df6a50] text-[#df6a50] bg-[#f5f1e5]/40"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            {isBn ? "মোডসমূহ" : "Modes"}
          </button>
          <button
            onClick={() => setActiveTab("knowledge")}
            className={`flex-1 py-3 text-center font-medium transition-colors cursor-pointer border-b-2 relative ${
              customDocuments.length > 0 ? "font-semibold" : ""
            } ${
              activeTab === "knowledge"
                ? "border-[#df6a50] text-[#df6a50] bg-[#f5f1e5]/40"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            {isBn ? "জ্ঞান কোষ" : "Doc Hub"}
            {customDocuments.length > 0 && (
              <span className="absolute top-2 right-1 w-4 h-4 bg-[#df6a50] text-[9px] text-white rounded-full flex items-center justify-center font-bold">
                {customDocuments.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("memory")}
            className={`flex-1 py-3 text-center font-medium transition-colors cursor-pointer border-b-2 relative ${
              storedMemory.length > 0 ? "font-semibold" : ""
            } ${
              activeTab === "memory"
                ? "border-[#df6a50] text-[#df6a50] bg-[#f5f1e5]/40"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            {isBn ? "মেমোরি" : "Memory"}
            {storedMemory.length > 0 && (
              <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-[#df6a50] rounded-full animate-ping" />
            )}
          </button>
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex-1 py-3 text-center font-medium transition-colors cursor-pointer border-b-2 ${
              activeTab === "profile"
                ? "border-[#df6a50] text-[#df6a50] bg-[#f5f1e5]/40"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            {isBn ? "প্রোফাইল" : "Profile"}
          </button>
        </div>

        {/* Content of Active Tab */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          
          {/* TAB 1: MODES */}
          {activeTab === "modes" && (
            <div className="space-y-3 animate-fade-in">
              <h3 className="text-xs uppercase tracking-wider font-bold text-stone-400 px-1 mb-1">
                {isBn ? "সক্রিয় কার্যক্ষমতা নির্ধারণ করুন" : "Select Active Competence"}
              </h3>
              {modesList.map((m) => {
                const Icon = m.icon;
                const isSelected = currentMode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      setMode(m.id);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "bg-white border-[#df6a50] shadow-sm scale-[1.01]"
                        : "bg-white/40 hover:bg-white border-[#e6e2d3]/60 hover:border-stone-300"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg border ${isSelected ? "bg-[#df6a50]/15 text-[#df6a50] border-[#df6a50]/30" : "bg-stone-100 text-stone-600 border-stone-200"}`}>
                        <Icon size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-sm text-stone-800">
                            {isBn ? m.nameBn : m.name}
                          </h4>
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-[#df6a50]" />
                          )}
                        </div>
                        <p className="text-xs text-stone-500 mt-1 leading-relaxed line-clamp-2">
                          {isBn ? m.descriptionBn : m.description}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* TAB 2: KNOWLEDGE BASE / CUSTOM DOCUMENTS */}
          {activeTab === "knowledge" && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <h3 className="text-xs uppercase tracking-wider font-bold text-stone-400">
                  {isBn ? "ব্যক্তিগত নথি সমূহ" : "Knowledge Base Files"}
                </h3>
                <button
                  onClick={() => setShowAddDoc(!showAddDoc)}
                  className="p-1 rounded-md text-[#df6a50] hover:bg-[#df6a50]/10 border border-transparent hover:border-[#df6a50]/20 transition flex items-center gap-1 cursor-pointer"
                >
                  <PlusCircle size={15} />
                  <span className="text-xs font-semibold">{isBn ? "নতুন" : "Add"}</span>
                </button>
              </div>

              {/* Upload warning context */}
              <div className="p-3 rounded-lg bg-orange-50 border border-orange-200 text-[11px] text-orange-800 leading-relaxed flex gap-2">
                <FileCheck2 size={24} className="shrink-0 text-orange-600" />
                <div>
                  <p className="font-semibold">{isBn ? "জ্ঞান অগ্রাধিকার" : "Priority Knowledge"}</p>
                  <p>{isBn ? "উত্তরের জন্য অ্যাসিস্ট্যান্ট সবার প্রথম এই নথিগুলোকে অনুসরণ করবে।" : "Assistant checks these documents first before using external sources."}</p>
                </div>
              </div>

              {/* Add form togglable */}
              {showAddDoc && (
                <div className="p-3 bg-white border border-[#e6e2d3] rounded-xl space-y-3 shadow-xs">
                  <div className="flex justify-between items-center pb-2 border-b border-stone-100">
                    <span className="text-xs font-bold text-stone-700">{isBn ? "নথি যুক্ত করুন" : "Add Custom Doc"}</span>
                    <button onClick={() => setShowAddDoc(false)} className="text-stone-400 hover:text-stone-600"><X size={14} /></button>
                  </div>
                  
                  {/* File dialog trigger */}
                  <div>
                    <label className="block text-[10px] font-bold text-stone-400 uppercase mb-1">{isBn ? "ফাইল আপলোড করুন" : "Upload File"}</label>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept=".txt,.md,.json"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-2 px-3 text-center border-2 border-dashed border-stone-200 rounded-lg text-xs font-semibold text-stone-600 hover:text-[#df6a50] hover:border-[#df6a50] transition bg-stone-50 cursor-pointer"
                    >
                      {isBn ? "📄 টেক্সট ফাইল নির্বাচন করুন" : "📄 Pick TXT, MD, JSON"}
                    </button>
                  </div>

                  <hr className="border-stone-100" />

                  {/* Manual entry */}
                  <form onSubmit={handleManualDocSubmit} className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-bold text-stone-400 uppercase mb-1">{isBn ? "নথির শিরোনাম" : "Document Title"}</label>
                      <input
                        type="text"
                        placeholder="business_rules.txt"
                        required
                        value={docName}
                        onChange={(e) => setDocName(e.target.value)}
                        className="w-full text-xs p-2 border border-stone-200 rounded-md focus:outline-none focus:border-[#df6a50] bg-stone-50"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-stone-400 uppercase mb-1">{isBn ? "নথির বিবরণ/তথ্য" : "Document Body"}</label>
                      <textarea
                        rows={4}
                        placeholder={isBn ? "এখানে প্রয়োজনীয় তথ্য বা নির্দেশাবলী দিন..." : "Paste raw details..."}
                        required
                        value={docContent}
                        onChange={(e) => setDocContent(e.target.value)}
                        className="w-full text-xs p-2 border border-stone-200 rounded-md focus:outline-none focus:border-[#df6a50] bg-stone-50 resize-y"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-[#df6a50] text-white py-1.5 rounded-md text-xs font-semibold hover:bg-[#df6a50]/90 cursor-pointer"
                    >
                      {isBn ? "সংরক্ষণ করুন" : "Save Document"}
                    </button>
                  </form>
                </div>
              )}

              {/* Document Inventory list */}
              <div className="space-y-2">
                {customDocuments.length === 0 ? (
                  <div className="text-center p-6 text-stone-400 text-xs border border-dashed border-[#e6e2d3] rounded-xl bg-white/30">
                    <FileText size={24} className="mx-auto mb-2 text-stone-300" />
                    <p>{isBn ? "কোনো নথি নেই" : "No files uploaded"}</p>
                    <p className="text-[10px] mt-1">{isBn ? "যুক্ত করতে নতুন বাটনে চাপ দিন।" : "Click Add to upload rules/KB details."}</p>
                  </div>
                ) : (
                  customDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-3 bg-white border border-[#e6e2d3]/80 rounded-xl hover:shadow-xs transition"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <FileText size={14} className="text-[#df6a50] shrink-0" />
                          <h4 className="font-medium text-xs text-stone-800 truncate" title={doc.name}>
                            {doc.name}
                          </h4>
                        </div>
                        <p className="text-[10px] text-stone-400 mt-1">
                          {doc.size} KB • {doc.uploadedAt}
                        </p>
                      </div>
                      <button
                        onClick={() => onDeleteDocument(doc.id)}
                        className="p-1 rounded text-stone-400 hover:text-red-500 hover:bg-stone-50 ml-2 transition cursor-pointer"
                        title={isBn ? "সরিয়ে ফেলুন" : "Remove"}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: MEMORY VAULT */}
          {activeTab === "memory" && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <h3 className="text-xs uppercase tracking-wider font-bold text-stone-400">
                  {isBn ? "স্মৃতি ভান্ডারের তথ্য" : "Stored Fact Memory"}
                </h3>
                <button
                  onClick={() => setShowAddMem(!showAddMem)}
                  className="p-1 rounded-md text-[#df6a50] hover:bg-[#df6a50]/10 border border-transparent hover:border-[#df6a50]/20 transition flex items-center gap-1 cursor-pointer"
                >
                  <PlusCircle size={15} />
                  <span className="text-xs font-semibold">{isBn ? "যোগ" : "Record"}</span>
                </button>
              </div>

              {/* Memory logic explanation tooltip banner */}
              <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-100 text-[11px] text-indigo-900 leading-relaxed flex gap-2">
                <Brain size={24} className="shrink-0 text-indigo-600" />
                <div>
                  <p className="font-semibold">{isBn ? "পার্সোনাল মেমোরি লক" : "Personalized Vault"}</p>
                  <p>{isBn ? "এখানের সংরক্ষিত যেকোনো তথ্য অ্যাসিস্ট্যান্ট মনে রাখবে।" : "The assistant persists these instructions to personalize future text outputs."}</p>
                </div>
              </div>

              {/* Add database entry state */}
              {showAddMem && (
                <form
                  onSubmit={handleMemorySubmit}
                  className="p-3 bg-white border border-[#e6e2d3] rounded-xl space-y-3 shadow-xs"
                >
                  <div className="flex justify-between items-center pb-2 border-b border-stone-100">
                    <span className="text-xs font-bold text-[#df6a50]">{isBn ? "নতুন তথ্য যুক্ত" : "Record Fact"}</span>
                    <button type="button" onClick={() => setShowAddMem(false)} className="text-stone-400 hover:text-stone-600"><X size={14} /></button>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-stone-400 uppercase mb-1">{isBn ? "বিষয় / Key" : "Fact Key"}</label>
                    <input
                      type="text"
                      placeholder="e.g., Favorite IDE"
                      required
                      value={memoryKey}
                      onChange={(e) => setMemoryKey(e.target.value)}
                      className="w-full text-xs p-2 border border-stone-200 rounded-md focus:outline-none focus:border-[#df6a50] bg-stone-50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-stone-400 uppercase mb-1">{isBn ? "বিবরণ / Value" : "Fact Description"}</label>
                    <input
                      type="text"
                      placeholder="e.g., VS Code with Nord theme"
                      required
                      value={memoryVal}
                      onChange={(e) => setMemoryVal(e.target.value)}
                      className="w-full text-xs p-2 border border-stone-200 rounded-md focus:outline-none focus:border-[#df6a50] bg-stone-50"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#df6a50] text-white py-1.5 rounded-md text-xs font-semibold hover:bg-[#df6a50]/90 cursor-pointer"
                  >
                    {isBn ? "মেমোরিতে সেভ করুন" : "Persist Fact"}
                  </button>
                </form>
              )}

              {/* Facts listing */}
              <div className="space-y-2">
                {storedMemory.length === 0 ? (
                  <div className="text-center p-6 text-stone-400 text-xs border border-dashed border-[#e6e2d3] rounded-xl bg-white/30">
                    <Brain size={24} className="mx-auto mb-2 text-stone-300" />
                    <p>{isBn ? "কোনো মেমোরি রেকর্ড নেই" : "No recorded facts"}</p>
                    <p className="text-[10px] mt-1">{isBn ? "আপনার অভ্যাস বা পছন্দ মনে রাখতে যুক্ত করুন।" : "Write details for the AI to hold."}</p>
                  </div>
                ) : (
                  storedMemory.map((mem) => (
                    <div
                      key={mem.id}
                      className="p-3 bg-white border border-[#e6e2d3]/60 rounded-xl space-y-1 hover:shadow-xs transition relative group"
                    >
                      <button
                        onClick={() => onDeleteMemory(mem.id)}
                        className="absolute top-2 right-2 p-1 rounded text-stone-300 hover:text-red-500 hover:bg-stone-50 transition opacity-0 group-hover:opacity-100 cursor-pointer"
                        title={isBn ? "মুছে ফেলুন" : "Erase"}
                      >
                        <Trash2 size={12} />
                      </button>
                      <div className="text-[10px] font-bold text-stone-400 uppercase tracking-wider truncate pr-6">
                        {mem.key}
                      </div>
                      <div className="text-xs font-medium text-stone-700 leading-relaxed pr-6">
                        {mem.value}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: OWNER SETTINGS & ANIME APPEARANCE */}
          {activeTab === "profile" && (
            <div className="space-y-4 animate-fade-in text-stone-700">
              <h3 className="text-xs uppercase tracking-wider font-semibold text-pink-400 px-1 flex items-center gap-1.5">
                <Sparkles size={12} className="text-pink-400" />
                {isBn ? "ডিজাইনার স্টুডিও ও প্রোফাইল" : "Anime Studio & Profile"}
              </h3>

              <div className="bg-white border border-pink-200 rounded-2xl p-4 space-y-4 shadow-xs relative overflow-hidden bg-gradient-to-br from-white to-pink-50/20">
                {/* Active Owner display */}
                <div className="flex items-center gap-3 pb-3 border-b border-pink-100">
                  <div className="w-10 h-10 rounded-full bg-pink-100 text-pink-650 flex items-center justify-center font-bold border border-pink-200">
                    {ownerProfile.name[0]?.toUpperCase() || "O"}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-stone-800">{ownerProfile.name}</h4>
                    <p className="text-[11px] text-[#df6a50] font-medium flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-ping" />
                      {isBn ? "ডিজাইনার মোড সক্রিয়" : "Creative Mod Active"}
                    </p>
                  </div>
                </div>

                {/* AI APPEARANCE MANIPULATOR */}
                <div className="space-y-3 pt-1">
                  <h5 className="text-[10px] uppercase font-bold text-pink-500 tracking-wider">
                    {isBn ? "জড়তাশি রূপসজ্জা / Appearance" : "Zartashi Visual Setup"}
                  </h5>

                  {/* 1. Profile Avatar (2nd Image) */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold text-stone-600">
                      {isBn ? "১. প্রোফাইল অবতার (২য় ছবি দিন)" : "1. Profile Avatar (Pink Sweater Pic)"}
                    </label>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full border-2 border-pink-300 overflow-hidden shrink-0 bg-pink-50 flex items-center justify-center relative">
                        {ownerProfile.aiAvatarUrl ? (
                          <img
                            src={ownerProfile.aiAvatarUrl}
                            alt="Avatar Preview"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span className="text-xl">🌸</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <label className="inline-block px-3 py-1.5 bg-[#df6a50]/10 hover:bg-[#df6a50]/20 text-[#df6a50] text-xs font-semibold rounded-lg border border-[#df6a50]/20 transition cursor-pointer text-center w-full">
                          {isBn ? "সোয়েটার পিক আপলোড করুন 📁" : "Upload Sweater Pic 📁"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (ev) => {
                                  onUpdateProfile({ aiAvatarUrl: ev.target?.result as string });
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                        <p className="text-[9px] text-stone-400 mt-0.5">
                          {isBn ? "২য় ছবি বা পিঙ্ক সোয়েটার পিকটি এখানে আপলোড করুন" : "Upload Sweater image!"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 2. Interactive Full Body (1st Image) */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold text-stone-600">
                      {isBn ? "২. অ্যাসিস্ট্যান্ট বডি (১ম ছবি দিন)" : "2. Assistant Body (Silver Gown Pic)"}
                    </label>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-16 rounded-xl border-2 border-pink-300 overflow-hidden shrink-0 bg-pink-50 flex items-center justify-center relative">
                        {ownerProfile.aiBodyUrl ? (
                          <img
                            src={ownerProfile.aiBodyUrl}
                            alt="Body Preview"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span className="text-xl">✨</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <label className="inline-block px-3 py-1.5 bg-pink-500/10 hover:bg-pink-500/20 text-pink-650 text-xs font-semibold rounded-lg border border-pink-200 transition cursor-pointer text-center w-full">
                          {isBn ? "গাউন পিক আপলোড করুন 📁" : "Upload Silver Dress Pic 📁"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (ev) => {
                                  onUpdateProfile({ aiBodyUrl: ev.target?.result as string });
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                        <p className="text-[9px] text-stone-400 mt-0.5">
                          {isBn ? "১ম ছবি বা সিলভার গাউন পিকটি এখানে আপলোড করুন" : "Upload full silver gown image!"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Primary input preferences */}
                <div className="space-y-3.5 text-xs pt-3 border-t border-pink-150">
                  <div>
                    <label className="block text-[10px] font-bold text-pink-400 uppercase mb-1.5">
                      {isBn ? "অ্যাসিস্ট্যান্ট ভাষা" : "Primary Language"}
                    </label>
                    <div className="grid grid-cols-2 gap-2 bg-pink-50/50 p-1 rounded-lg border border-pink-100">
                      <button
                        type="button"
                        onClick={() => onUpdateProfile({ primaryLanguage: "bn" })}
                        className={`py-1 rounded text-center font-medium transition cursor-pointer ${
                          ownerProfile.primaryLanguage === "bn"
                            ? "bg-white text-pink-650 shadow-xs"
                            : "text-stone-500 hover:text-stone-800"
                        }`}
                      >
                        বাংলা (Bengali)
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateProfile({ primaryLanguage: "en" })}
                        className={`py-1 rounded text-center font-medium transition cursor-pointer ${
                          ownerProfile.primaryLanguage === "en"
                            ? "bg-white text-pink-655 shadow-xs"
                            : "text-stone-500 hover:text-stone-800"
                        }`}
                      >
                        English
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-stone-400 uppercase mb-1">
                      {isBn ? "মালিকের নাম" : "Owner Full Name"}
                    </label>
                    <input
                      type="text"
                      value={ownerProfile.name}
                      onChange={(e) => onUpdateProfile({ name: e.target.value })}
                      className="w-full text-xs p-2 border border-pink-200 rounded-md focus:outline-none focus:border-pink-500 bg-stone-50 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-stone-400 uppercase mb-1">
                      {isBn ? "ব্যক্তিগত বা বাণিজ্যিক লক্ষ্য" : "My Active Productivity Goals"}
                    </label>
                    <textarea
                      rows={3}
                      value={ownerProfile.ownerGoals}
                      onChange={(e) => onUpdateProfile({ ownerGoals: e.target.value })}
                      className="w-full text-xs p-2 border border-pink-200 rounded-md focus:outline-none focus:border-pink-500 bg-stone-50 resize-none font-medium leading-relaxed"
                      placeholder={isBn ? "যেমন, নতুন স্টার্টআপ প্ল্যান তৈরি করা..." : "Describe goals..."}
                    />
                  </div>

                  {/* Custom API Integrations Option */}
                  <div className="pt-3 border-t border-pink-100 space-y-3">
                    <h4 className="text-[10px] uppercase font-bold text-pink-500 tracking-wider flex items-center gap-1.5">
                      <Key size={12} className="text-pink-500" />
                      {isBn ? "এপিআই সেটিংস ও মডেল নির্বাচন" : "API Provider Setup"}
                    </h4>

                    {/* Active Provider Selector */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-semibold text-stone-600">
                        {isBn ? "সক্রিয় এপিআই গেটওয়ে" : "Active AI Gateway"}
                      </label>
                      <div className="grid grid-cols-3 gap-1.5 bg-pink-50/40 p-1 rounded-lg border border-pink-100">
                        <button
                          type="button"
                          onClick={() => onUpdateProfile({ activeModelProvider: "default" })}
                          className={`py-1 text-[10px] rounded text-center font-bold transition cursor-pointer ${
                            !ownerProfile.activeModelProvider || ownerProfile.activeModelProvider === "default"
                              ? "bg-white text-pink-600 shadow-xs border border-pink-200"
                              : "text-stone-500 hover:text-stone-800"
                          }`}
                        >
                          {isBn ? "ডিফল্ট" : "Default"}
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateProfile({ activeModelProvider: "gemini" })}
                          className={`py-1 text-[10px] rounded text-center font-bold transition cursor-pointer ${
                            ownerProfile.activeModelProvider === "gemini"
                              ? "bg-white text-pink-600 shadow-xs border border-pink-200"
                              : "text-stone-500 hover:text-stone-800"
                          }`}
                        >
                          Gemini
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateProfile({ activeModelProvider: "openrouter" })}
                          className={`py-1 text-[10px] rounded text-center font-bold transition cursor-pointer ${
                            ownerProfile.activeModelProvider === "openrouter"
                              ? "bg-white text-pink-600 shadow-xs border border-pink-200"
                              : "text-stone-500 hover:text-stone-800"
                          }`}
                        >
                          OpenRouter
                        </button>
                      </div>
                    </div>

                    {/* Custom Gemini API Key UI */}
                    {ownerProfile.activeModelProvider === "gemini" && (
                      <div className="space-y-1.5 animate-fade-in bg-pink-50/10 p-2.5 rounded-xl border border-pink-100">
                        <label className="block text-[11px] font-semibold text-stone-600">
                          {isBn ? "কাস্টম জেমিনি এপিআই কি" : "Custom Gemini API Key"}
                        </label>
                        <input
                          type="password"
                          value={ownerProfile.customGeminiApiKey || ""}
                          onChange={(e) => onUpdateProfile({ customGeminiApiKey: e.target.value })}
                          placeholder="AIzaSy..."
                          className="w-full text-xs p-2 border border-pink-250 rounded-md focus:outline-none focus:border-pink-500 bg-white font-mono"
                        />
                        <p className="text-[9px] text-stone-400">
                          {isBn ? "আপনার নিজস্ব Google AI Studio API Key দিন।" : "Provide your own Google AI Studio Key."}
                        </p>
                      </div>
                    )}

                    {/* Custom OpenRouter UI */}
                    {ownerProfile.activeModelProvider === "openrouter" && (
                      <div className="space-y-2.5 animate-fade-in bg-pink-50/10 p-2.5 rounded-xl border border-pink-100">
                        <div className="space-y-1">
                          <label className="block text-[11px] font-semibold text-stone-600">
                            {isBn ? "ওপেনরাউটার এপিআই কি" : "OpenRouter API Key"}
                          </label>
                          <input
                            type="password"
                            value={ownerProfile.customOpenRouterApiKey || ""}
                            onChange={(e) => onUpdateProfile({ customOpenRouterApiKey: e.target.value })}
                            placeholder="sk-or-v1-..."
                            className="w-full text-xs p-2 border border-pink-250 rounded-md focus:outline-none focus:border-pink-500 bg-white font-mono"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[11px] font-semibold text-stone-600 flex items-center gap-1">
                            <Cpu size={12} className="text-pink-400" />
                            {isBn ? "ওপেনরাউটার মডেল" : "OpenRouter Model API Name"}
                          </label>
                          <input
                            type="text"
                            value={ownerProfile.customOpenRouterModel || ""}
                            onChange={(e) => onUpdateProfile({ customOpenRouterModel: e.target.value })}
                            placeholder="google/gemini-2.5-flash"
                            className="w-full text-xs p-2 border border-pink-250 rounded-md focus:outline-none focus:border-pink-500 bg-white font-mono text-[10px]"
                          />
                          <p className="text-[9px] text-stone-400 leading-normal">
                            {isBn ? "যেমন: deepseek/deepseek-chat বা google/gemini-2.5-flash" : "e.g. google/gemini-2.5-flash or deepseek/deepseek-chat"}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-2">
                    <p className="text-[10px] text-stone-400 leading-relaxed text-center">
                      {isBn ? "তথ্য পরিবর্তন করার সাথে সাথে সিস্টেম ব্যাকএন্ডে স্বয়ংক্রিয়ভাবে সিঙ্ক হয়ে যাবে।" : "Any change automatically updates the system background instructions."}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer profile area */}
        <div className="p-4 border-t border-[#e6e2d3] bg-[#fdfdfc] text-xs text-stone-500 font-medium">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Clock size={13} className="text-stone-400" />
              <span>{isBn ? "আইডিই টাইম" : "Work Time"}: 06:40 UTC</span>
            </span>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-100 font-bold uppercase tracking-wider">
              {isBn ? "অনলাইন" : "ONLINE"}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
