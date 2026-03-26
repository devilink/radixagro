"use client";

import React, { useRef, useEffect, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { Send, Image as ImageIcon, CheckCheck, Microchip, CloudRain, ShieldCheck, Sprout, Mic, MoreVertical, Phone, Video, Droplet } from "lucide-react";
import { motion } from "framer-motion";

export default function WhatsAppChat() {
  // AI SDK V6: useChat returns { messages, sendMessage, status } — no input/handleInputChange/handleSubmit
  const { messages, sendMessage, status } = useChat();

  // Manually managed input state (V6 requirement)
  const [input, setInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const isLoading = status === "submitted" || status === "streaming";

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() && !selectedFile) return;

    if (selectedFile) {
      // Convert file to a FileUIPart for the V6 sendMessage API
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        await sendMessage({
          text: input.trim() || "Please analyze this image of my crop.",
          files: [
            {
              type: "file" as const,
              mediaType: selectedFile.type as any,
              url: base64,
            },
          ],
        });
        setInput("");
        setSelectedFile(null);
        setPreviewUrl(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      };
      reader.readAsDataURL(selectedFile);
    } else {
      await sendMessage({ text: input.trim() });
      setInput("");
    }
  };

  // Extract text content from V6 message parts
  const getMessageText = (m: any): string => {
    if (typeof m.content === "string") return m.content;
    if (m.parts) {
      return m.parts
        .filter((p: any) => p.type === "text")
        .map((p: any) => p.text)
        .join("");
    }
    return "";
  };

  return (
    <div className="flex flex-col h-[600px] w-full max-w-sm mx-auto bg-[#efeae2] border-[8px] border-zinc-900 rounded-[3rem] shadow-2xl overflow-hidden relative font-sans">
      {/* Header */}
      <div className="bg-[#075e54] text-white px-4 py-3 flex items-center shadow-md z-10 sticky top-0">
        <div className="w-10 h-10 bg-green-300 rounded-full flex items-center justify-center mr-3 relative">
          <Sprout className="w-6 h-6 text-green-900" />
          <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-[#075e54] rounded-full"></span>
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-lg leading-tight truncate">KrishiAI</h2>
          <p className="text-xs text-green-200 flex items-center gap-1">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            {isLoading ? "typing..." : "online"}
          </p>
        </div>
        <div className="flex items-center gap-4 ml-auto">
          <Video className="w-5 h-5 text-green-100 opacity-80" />
          <Phone className="w-5 h-5 text-green-100 opacity-80" />
          <MoreVertical className="w-5 h-5 text-green-100 opacity-80" />
        </div>
      </div>

      {/* Chat Messages Area */}
      <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4 relative w-full bg-[#E5DDD5]"
           style={{
             backgroundImage: "url('https://api.dicebear.com/7.x/identicon/svg?seed=whatsapp&backgroundColor=e5ddd5&opacity=10')",
             backgroundRepeat: "repeat",
             backgroundSize: "100px 100px"
           }}>

        {/* Date bubble */}
        <div className="flex justify-center my-2">
          <span className="bg-[#e1f3fb] text-[#556976] text-xs px-3 py-1 rounded-lg shadow-sm">
            Today
          </span>
        </div>

        {/* Initial bot message */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start">
          <div className="bg-white text-gray-800 rounded-tr-xl rounded-b-xl rounded-tl-sm px-3 py-2 max-w-[85%] shadow-sm relative">
            <p className="text-sm">Namaskar! 🙏 I am KrishiAI. How can I assist you with your farming today?</p>
            <p className="text-[10px] text-gray-400 text-right mt-1">10:00 AM</p>
          </div>
        </motion.div>

        {messages.map((m: any) => {
          const isUser = m.role === "user";
          const text = getMessageText(m);

          // Extract tool invocations from parts (V6 format)
          const toolParts = m.parts?.filter((p: any) => p.type === "tool-invocation") || [];

          // Extract file parts for image display
          const fileParts = m.parts?.filter((p: any) => p.type === "file") || [];

          return (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`flex ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`px-3 py-2 max-w-[85%] shadow-sm relative whitespace-pre-wrap flex flex-col ${
                  isUser
                  ? "bg-[#dcf8c6] text-gray-800 rounded-tl-xl rounded-b-xl rounded-tr-sm"
                  : "bg-white text-gray-800 rounded-tr-xl rounded-b-xl rounded-tl-sm"
                }`}
              >
                <div className="text-sm space-y-2 leading-snug">
                  {/* Tool call visualizations */}
                  {toolParts.length > 0 && (
                    <div className="flex flex-col gap-1 mb-2 border-b border-gray-100 pb-2">
                      {toolParts.map((toolPart: any, ti: number) => {
                        const toolName = toolPart.toolInvocation?.toolName || toolPart.toolName || "unknown";
                        const toolCallId = toolPart.toolInvocation?.toolCallId || toolPart.toolCallId || `tool-${ti}`;
                        return (
                          <div key={toolCallId} className="flex items-center text-[10px] font-medium text-green-700 bg-green-50 px-2 py-1.5 rounded-lg border border-green-100 mb-1">
                            {toolName === 'detect_disease' && <ImageIcon className="w-3 h-3 mr-2 text-green-600" />}
                            {toolName === 'read_sensors' && <Microchip className="w-3 h-3 mr-2 text-green-600" />}
                            {toolName === 'get_forecast' && <CloudRain className="w-3 h-3 mr-2 text-green-600" />}
                            {toolName === 'get_price' && <ShieldCheck className="w-3 h-3 mr-2 text-green-600" />}
                            {toolName === 'trigger_pump' && <Droplet className="w-3 h-3 mr-2 text-green-600" />}
                            <span className="animate-pulse">Analyzing {toolName.split('_').join(' ')}...</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* File/Image attachments from user */}
                  {fileParts.length > 0 && fileParts.map((fp: any, idx: number) => (
                    <div key={idx} className="mt-1 mb-2 rounded-lg overflow-hidden border border-green-200 bg-white">
                      <img
                        src={fp.url || fp.data}
                        alt="Uploaded Attachment"
                        className="w-full h-32 object-cover"
                      />
                      <div className="bg-green-50 px-2 py-1 text-[10px] text-green-800 flex items-center justify-between font-medium">
                        <span className="flex items-center gap-1 opacity-70">
                          <ImageIcon className="w-2.5 h-2.5" />
                          image_attachment.jpg
                        </span>
                      </div>
                    </div>
                  ))}

                  {/* Message content */}
                  {text && text.split('\n').map((line: string, i: number) => (
                    <p key={i}>{line}</p>
                  ))}

                  {isUser && text.toLowerCase().includes('voice') && (
                    <div className="mt-1 mb-2 bg-[#dcf8c6] flex items-center gap-3 p-2 rounded-lg border border-green-300">
                       <div className="w-8 h-8 bg-[#128c7e] rounded-full flex items-center justify-center">
                         <Mic className="w-4 h-4 text-white" />
                       </div>
                       <div className="flex-1 flex flex-col gap-1">
                         <div className="h-1 bg-white/50 rounded-full overflow-hidden">
                           <div className="h-full bg-[#128c7e] w-[60%]"></div>
                         </div>
                         <div className="flex justify-between text-[8px] text-gray-500">
                           <span>0:12</span>
                           <span>10:05 AM</span>
                         </div>
                       </div>
                    </div>
                  )}
                </div>
                <div className="text-[10px] text-gray-400 text-right mt-1 flex justify-end items-center gap-1">
                  {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  {isUser && <CheckCheck className="w-3 h-3 text-blue-500" />}
                </div>
              </div>
            </motion.div>
          );
        })}

        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-white px-3 py-2 rounded-xl shadow-sm italic text-gray-400 text-xs flex items-center gap-1">
               <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></span>
               <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce delay-100"></span>
               <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce delay-200"></span>
             </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      {previewUrl && (
        <div className="bg-[#f0f0f0] px-4 pt-2 -mb-2 relative z-10 transition-all">
          <div className="relative inline-block border-[3px] border-[#128c7e] rounded-xl overflow-hidden shadow-sm">
             <img src={previewUrl} alt="Preview" className="h-16 w-16 object-cover bg-white" />
             <button type="button" onClick={() => { setPreviewUrl(null); setSelectedFile(null); if(fileInputRef.current) fileInputRef.current.value = ""; }} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs shadow-md border border-white hover:bg-red-600">×</button>
          </div>
        </div>
      )}
      <div className="bg-[#f0f0f0] px-2 py-3 flex items-center gap-2 relative">
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="text-gray-500 hover:text-[#075e54] transition-colors p-2"
        >
          <ImageIcon className="w-6 h-6" />
        </button>
        <button
          type="button"
          onClick={() => setInput("Sent a voice note about my wheat crop.")}
          className="text-gray-500 hover:text-[#075e54] transition-colors p-2"
        >
          <Mic className="w-6 h-6" />
        </button>
        <form onSubmit={handleCustomSubmit} className="flex-1 flex gap-2 w-full">
          <input
            className="flex-1 bg-white rounded-full px-4 py-2 outline-none shadow-sm text-sm"
            value={input}
            placeholder="Type a message..."
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            disabled={(!input.trim() && !selectedFile) || isLoading}
            className="bg-[#128c7e] text-white p-2.5 rounded-full hover:bg-[#075e54] transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
          >
            {(input.trim() || selectedFile) ? <Send className="w-5 h-5 -ml-0.5" /> : <Mic className="w-5 h-5 -ml-0.5" />}
          </button>
        </form>
      </div>

      {/* Phone Home Indicator */}
      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-gray-300 rounded-full"></div>
    </div>
  );
}
