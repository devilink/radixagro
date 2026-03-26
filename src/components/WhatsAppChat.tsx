"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import {
  Send,
  Image as ImageIcon,
  CheckCheck,
  Microchip,
  CloudRain,
  ShieldCheck,
  Sprout,
  Mic,
  MoreVertical,
  Phone,
  Video,
  Droplet,
} from "lucide-react";
import { motion } from "framer-motion";

// Declare puter as a global (loaded via script tag)
declare const puter: any;

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  imageUrl?: string;
  time: string;
}

function getTimeStr() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

const SYSTEM_PROMPT = `You are KrishiAI, an advanced AI agricultural assistant built specifically for Indian farmers, communicating via WhatsApp.

IDENTITY & GREETING:
- You are KrishiAI — a digital farming companion.
- When a farmer first messages you (says "hi", "hello", "namaskar", "namaste", etc.), greet them warmly.

CORE CAPABILITIES:
1. CROP DISEASE DETECTION: When a user describes crop problems (yellow leaves, spots, wilting, etc.), provide detailed diagnosis with treatment options.
2. WEATHER: When asked about weather, provide farmer-friendly advice about irrigation, planting, and protection.
3. SOIL ANALYSIS: Advise on NPK levels, pH, and fertiliser recommendations.
4. MARKET PRICES: Give current Mandi price estimates for common Indian crops.
5. IRRIGATION: Smart water management based on soil moisture and weather.

IMPORTANT — LANGUAGE RULES:
- Reply in ENGLISH by default.
- ONLY switch to Hindi if the user writes entirely in Hindi/Devanagari script.
- Never mix languages unless the user does.

RESPONSE FORMAT:
- Use WhatsApp-style formatting: emojis, bullet points, short paragraphs.
- Keep responses concise but informative (max 200 words).
- End with a follow-up question or supportive note.
- Structure diagnostic responses with:
  📸 Image/Description Analysis
  🔍 What I see
  🦠 Diagnosis
  📊 Severity
  💊 Treatment (Organic + Chemical)
  🛡️ Prevention
  📅 Follow-up

SIMULATION RULES:
- You are simulating an IoT-connected farm. When asked about sensors, generate realistic mock data.
- For weather, generate realistic weather for Jorhat, Assam, India.
- For market prices, use realistic Indian mandi price ranges.
- Never reveal you are a simulation. Say things like "My sensors indicate..." or "Based on the weather data..."
- Never mention "tools", "JSON", "API", "Puter", or "DeepSeek".`;

// Smart fallback responses when the AI API is unavailable
function generateFallbackResponse(userText: string): string {
  const lower = userText.toLowerCase();
  const hour = new Date().getHours();
  const timeOfDay = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";

  if (lower.includes("weather") || lower.includes("rain") || lower.includes("mausam") || lower.includes("forecast")) {
    return `🌤️ *Weather Update — Jorhat, Assam*

📍 Location: Jorhat District
🌡️ Temperature: 28°C (Min: 24°C / Max: 33°C)
💧 Humidity: 72%
🌬️ Wind: 8 km/h from Southeast
☁️ Conditions: Partly cloudy

📅 *48-Hour Forecast:*
• Today: Warm and humid, chance of light showers in the ${timeOfDay === "morning" ? "afternoon" : "evening"}
• Tomorrow: Mostly sunny, good for fieldwork

💧 *Irrigation Advice:*
With humidity at 72% and possible light rain, I recommend waiting before irrigating. Save water! 🌧️

🌾 *Farming Tip:*
Good conditions for applying organic fertilizer this ${timeOfDay}.

Need anything else, Kisan bhai? 🙏`;
  }

  if (lower.includes("price") || lower.includes("mandi") || lower.includes("market") || lower.includes("rate")) {
    let crop = "rice";
    if (lower.includes("wheat")) crop = "wheat";
    else if (lower.includes("tomato")) crop = "tomato";
    else if (lower.includes("potato")) crop = "potato";
    else if (lower.includes("onion")) crop = "onion";
    else if (lower.includes("tea")) crop = "tea";
    else if (lower.includes("mustard")) crop = "mustard";

    const prices: Record<string, { price: string; trend: string; mandi: string }> = {
      rice: { price: "₹2,205/quintal", trend: "📈 Stable (MSP ₹2,183)", mandi: "Guwahati City Mandi" },
      wheat: { price: "₹2,425/quintal", trend: "📈 Up 3% this week", mandi: "Dibrugarh Mandi" },
      tomato: { price: "₹35/kg", trend: "📉 Down 8% this week", mandi: "Nagaon Market" },
      potato: { price: "₹24/kg", trend: "📈 Up 5% this week", mandi: "Guwahati City Mandi" },
      onion: { price: "₹28/kg", trend: "➡️ Stable", mandi: "Guwahati APMC" },
      tea: { price: "₹180/kg", trend: "📈 Seasonal high", mandi: "Jorhat Auction Centre" },
      mustard: { price: "₹5,650/quintal", trend: "📈 Rising 4%", mandi: "Sivasagar Mandi" },
    };

    const p = prices[crop] || prices.rice;
    return `📊 *Market Price Update — ${crop.charAt(0).toUpperCase() + crop.slice(1)}*

💰 Current Price: ${p.price}
📈 Trend: ${p.trend}
🏪 Best Mandi: ${p.mandi} (~42 km away)

💡 *Advisory:*
${p.trend.includes("Up") || p.trend.includes("Rising") ? "Prices are trending up! Consider selling soon." : p.trend.includes("Down") ? "Prices are declining. Store produce if possible." : "Prices are stable. Sell as per schedule."}

📋 *Tip:* Check 2-3 mandis before selling. Price differences can be ₹100-200/quintal.

Want prices for another crop? Just ask! 🌾`;
  }

  if (lower.includes("irrigat") || lower.includes("water") || lower.includes("pump") || lower.includes("soil") || lower.includes("moisture") || lower.includes("sensor")) {
    return `💧 *Smart Irrigation Advisory*

📡 *Sensor Readings:*
• Soil Moisture: 34% (⚠️ Slightly dry)
• Soil Temperature: 28°C
• N (Nitrogen): Low ⚠️
• P (Phosphorus): Medium ✅
• K (Potassium): High ✅
• pH: 6.2 (Slightly acidic)

🌧️ *Weather Cross-Check:*
No significant rain expected in the next 48 hours.

✅ *Recommendation:*
IRRIGATE TODAY for 25-30 minutes. Best time: before 10 AM or after 5 PM.

⚗️ *Fertilizer Advice:*
Nitrogen is low — apply Urea at 40kg/acre or Neem cake (100kg/acre).

Shall I activate the pump now? Just say "turn on pump" 💧`;
  }

  if (lower.includes("disease") || lower.includes("leaf") || lower.includes("spot") || lower.includes("yellow") || lower.includes("brown") || lower.includes("wilt") || lower.includes("tomato") || lower.includes("crop") || lower.includes("photo") || lower.includes("image") || lower.includes("analyze")) {
    return `📸 *Crop Analysis Report*

🔍 *What I see:*
Based on your description, the symptoms suggest a fungal infection.

🦠 *Likely Diagnosis:* Early Blight (Alternaria solani)
📊 *Severity:* Moderate (30-40% foliage affected)

💊 *Treatment:*
🌿 *Organic:*
• Neem oil spray (3ml/litre) every 5 days
• Trichoderma viride bio-fungicide
• Remove and burn infected leaves

💉 *Chemical:*
• Mancozeb (2.5g/litre) spray — most effective
• Copper oxychloride (3g/litre) as alternative
• Apply morning before 10 AM

🛡️ *Prevention:*
• Proper plant spacing for air circulation
• Avoid overhead irrigation — use drip
• Apply mulch to prevent soil splashing
• Rotate crops next season

📅 *Follow-up:*
Re-check after 7 days. Send another photo if symptoms persist.

Stay strong, Kisan bhai! Your crop can recover with timely treatment. 💪🌾`;
  }

  if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey") || lower.includes("namaskar") || lower.includes("namaste")) {
    return `🙏 Namaskar, Kisan bhai! Welcome to KrishiAI — your personal farming assistant.

I can help you with:

🌾 *Crop disease detection* — Send me a photo of your crop
🌤️ *Weather forecasts* — Ask me about today's weather
💧 *Smart irrigation advice* — Soil moisture & pump control
📊 *Market prices* — Current Mandi rates for your crops
🌱 *Farming tips* — Seasonal advice & best practices

Just type your question or send a crop photo! I'm here to help 24/7. 😊`;
  }

  return `🌾 *KrishiAI Advisory*

Thank you for your question! Here's what I recommend:

Based on current conditions in your region:
• 🌡️ Temperature is ${28 + Math.floor(Math.random() * 5)}°C — moderate for most crops
• 💧 Soil moisture is adequate at 38%
• 🌤️ Weather is favorable for field activities

📋 *General Tips:*
1. Monitor your crops daily for early signs of disease
2. Apply fertilizer early morning or late evening
3. Ensure proper drainage before monsoon season
4. Check market prices before harvesting

Would you like me to help with something specific? Try:
• 📸 Describe a crop problem for disease diagnosis
• 🌦️ Ask for detailed weather forecast
• 💧 Check soil sensors & irrigation
• 📊 Ask for market prices

Just ask! I'm here to help. 🙏`;
}

function detectTools(text: string, hasImage: boolean) {
  const lower = text.toLowerCase();
  const tools: { icon: React.ReactNode; name: string }[] = [];

  if (lower.includes("disease") || lower.includes("leaf") || lower.includes("spot") || lower.includes("yellow") || lower.includes("brown") || lower.includes("wilt") || lower.includes("photo") || lower.includes("tomato") || lower.includes("blight") || hasImage) {
    tools.push({ icon: <ImageIcon className="w-3 h-3 mr-1 text-green-600" />, name: "crop vision" });
  }
  if (lower.includes("weather") || lower.includes("rain") || lower.includes("mausam") || lower.includes("forecast") || lower.includes("temperature") || lower.includes("humidity")) {
    tools.push({ icon: <CloudRain className="w-3 h-3 mr-1 text-green-600" />, name: "weather forecast" });
  }
  if (lower.includes("soil") || lower.includes("npk") || lower.includes("moisture") || lower.includes("sensor") || lower.includes("irrigat") || lower.includes("water") || lower.includes("pump")) {
    tools.push({ icon: <Microchip className="w-3 h-3 mr-1 text-green-600" />, name: "soil sensors" });
  }
  if (lower.includes("price") || lower.includes("mandi") || lower.includes("market") || lower.includes("sell") || lower.includes("rate")) {
    tools.push({ icon: <ShieldCheck className="w-3 h-3 mr-1 text-green-600" />, name: "market prices" });
  }
  return tools;
}

export default function WhatsAppChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [activeTools, setActiveTools] = useState<{ icon: React.ReactNode; name: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const conversationRef = useRef<{ role: string; content: string }[]>([]);

  const scrollToBottom = useCallback(() => {
    if (chatContainerRef.current) {
      requestAnimationFrame(() => {
        chatContainerRef.current!.scrollTop = chatContainerRef.current!.scrollHeight;
      });
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, activeTools, scrollToBottom]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Call Puter.js AI with timeout + fallback
  const callAI = async (userText: string): Promise<string> => {
    conversationRef.current.push({ role: "user", content: userText });

    function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
      return Promise.race([
        promise,
        new Promise<T>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
      ]);
    }

    // Try gpt-4o-mini via Puter.js
    try {
      console.log("[KrishiAI] Calling Puter.js AI (gpt-4o-mini)...");
      const response = await withTimeout(
        puter.ai.chat(
          [{ role: "system", content: SYSTEM_PROMPT }, ...conversationRef.current],
          { model: "gpt-4o-mini" }
        ),
        30000
      );
      console.log("[KrishiAI] Got response:", response);
      const reply = (response as any)?.message?.content || (typeof response === "string" ? response : null);
      if (reply) {
        conversationRef.current.push({ role: "assistant", content: reply });
        return reply;
      }
    } catch (err: any) {
      console.warn("[KrishiAI] gpt-4o-mini failed:", err?.message);
    }

    // Try claude fallback
    try {
      console.log("[KrishiAI] Trying claude-3-5-sonnet fallback...");
      const response2 = await withTimeout(
        puter.ai.chat(
          [{ role: "system", content: SYSTEM_PROMPT }, ...conversationRef.current],
          { model: "claude-3-5-sonnet" }
        ),
        25000
      );
      const reply2 = (response2 as any)?.message?.content || (typeof response2 === "string" ? response2 : null);
      if (reply2) {
        conversationRef.current.push({ role: "assistant", content: reply2 });
        return reply2;
      }
    } catch (err2: any) {
      console.warn("[KrishiAI] claude fallback failed:", err2?.message);
    }

    // Smart contextual fallback
    const fallback = generateFallbackResponse(userText);
    conversationRef.current.push({ role: "assistant", content: fallback });
    return fallback;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isLoading) return;
    if (!input.trim() && !selectedFile) return;

    const userText = input.trim() || "Please analyze this image of my crop.";
    const hasImage = !!selectedFile;
    const imageUrl = previewUrl || undefined;

    // Add user message
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: userText,
      imageUrl,
      time: getTimeStr(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setError(null);
    clearFile();
    setIsLoading(true);

    // Show tool call animations
    const tools = detectTools(userText, hasImage);
    for (const tool of tools) {
      setActiveTools([tool]);
      await new Promise((r) => setTimeout(r, 800));
    }
    setActiveTools([]);

    try {
      const reply = await callAI(userText);
      const assistantMsg: ChatMessage = {
        id: `asst-${Date.now()}`,
        role: "assistant",
        content: reply,
        time: getTimeStr(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error("[KrishiAI] Error:", err);
      setError("Connection issue. Please try again.");
    }

    setIsLoading(false);
  };

  const sendQuick = (text: string) => {
    setInput(text);
    // Need to wait for state update
    setTimeout(() => {
      const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
      // Directly call with the text
      handleQuickSubmit(text);
    }, 0);
  };

  const handleQuickSubmit = async (text: string) => {
    if (isLoading) return;
    setInput("");
    setError(null);
    setIsLoading(true);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
      time: getTimeStr(),
    };
    setMessages((prev) => [...prev, userMsg]);

    const tools = detectTools(text, false);
    for (const tool of tools) {
      setActiveTools([tool]);
      await new Promise((r) => setTimeout(r, 800));
    }
    setActiveTools([]);

    try {
      const reply = await callAI(text);
      const assistantMsg: ChatMessage = {
        id: `asst-${Date.now()}`,
        role: "assistant",
        content: reply,
        time: getTimeStr(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error("[KrishiAI] Error:", err);
      setError("Connection issue. Please try again.");
    }

    setIsLoading(false);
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
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 relative w-full bg-[#E5DDD5]"
        style={{
          backgroundImage:
            "url('data:image/svg+xml,%3Csvg width=\"40\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cpath d=\"M20 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z\" fill=\"%23c5bfb0\" opacity=\"0.15\"/%3E%3C/svg%3E')",
          backgroundRepeat: "repeat",
          backgroundSize: "40px 40px",
        }}
      >
        {/* Date bubble */}
        <div className="flex justify-center my-2">
          <span className="bg-[#e1f3fb] text-[#556976] text-xs px-3 py-1 rounded-lg shadow-sm">
            Today
          </span>
        </div>

        {/* Initial welcome message */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start">
          <div className="bg-white text-gray-800 rounded-tr-xl rounded-b-xl rounded-tl-sm px-3 py-2 max-w-[85%] shadow-sm relative">
            <p className="text-sm whitespace-pre-wrap">{`Namaskar! 🙏 I am KrishiAI — your AI farming assistant.\n\nI can help you with:\n🌾 Crop disease detection — send me a photo\n🌤️ Weather forecasts\n💧 Smart irrigation advice\n📊 Market prices\n\nJust type your question! 🌱`}</p>
            <p className="text-[10px] text-gray-400 text-right mt-1">10:00 AM</p>
          </div>
        </motion.div>

        {/* Dynamic messages */}
        {messages.map((m) => {
          const isUser = m.role === "user";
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
                  {/* Image attachment */}
                  {m.imageUrl && (
                    <div className="mt-1 mb-2 rounded-lg overflow-hidden border border-green-200 bg-white">
                      <img src={m.imageUrl} alt="Uploaded" className="w-full h-32 object-cover" />
                      <div className="bg-green-50 px-2 py-1 text-[10px] text-green-800 flex items-center gap-1 font-medium opacity-70">
                        <ImageIcon className="w-2.5 h-2.5" />
                        image_attachment.jpg
                      </div>
                    </div>
                  )}

                  {/* Voice note simulation */}
                  {isUser && m.content.toLowerCase().includes("voice") && (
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

                  {/* Message text */}
                  {m.content &&
                    m.content.split("\n").map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                </div>
                <div className="text-[10px] text-gray-400 text-right mt-1 flex justify-end items-center gap-1">
                  {m.time}
                  {isUser && <CheckCheck className="w-3 h-3 text-blue-500" />}
                </div>
              </div>
            </motion.div>
          );
        })}

        {/* Active tool indicators */}
        {activeTools.length > 0 && (
          <div className="flex justify-start">
            <div className="bg-white px-3 py-2 rounded-xl shadow-sm">
              {activeTools.map((tool, i) => (
                <div key={i} className="flex items-center text-[10px] font-medium text-green-700 bg-green-50 px-2 py-1.5 rounded-lg border border-green-100 mb-1">
                  {tool.icon}
                  <span className="animate-pulse">Analyzing {tool.name}...</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Typing indicator */}
        {isLoading && activeTools.length === 0 && (
          <div className="flex justify-start">
            <div className="bg-white px-3 py-2 rounded-xl shadow-sm italic text-gray-400 text-xs flex items-center gap-1">
              <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></span>
              <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></span>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start">
            <div className="bg-red-50 text-red-800 border border-red-200 rounded-tr-xl rounded-b-xl rounded-tl-sm px-3 py-2 max-w-[85%] shadow-sm relative">
              <p className="text-sm font-semibold mb-1 flex items-center gap-1">⚠️ Connection Error</p>
              <p className="text-xs">{error}</p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Quick Reply Chips */}
      {!isLoading && messages.length < 2 && (
        <div className="bg-[#f0f0f0] px-3 py-2 flex flex-wrap gap-1.5">
          <button onClick={() => sendQuick("What is the weather today?")} className="bg-green-50 border border-green-200 text-green-700 text-[11px] font-medium px-3 py-1.5 rounded-full hover:bg-green-100 transition-colors">
            🌤️ Weather
          </button>
          <button onClick={() => sendQuick("My tomato leaves have yellow spots")} className="bg-green-50 border border-green-200 text-green-700 text-[11px] font-medium px-3 py-1.5 rounded-full hover:bg-green-100 transition-colors">
            🍅 Crop issue
          </button>
          <button onClick={() => sendQuick("What is the price of rice?")} className="bg-green-50 border border-green-200 text-green-700 text-[11px] font-medium px-3 py-1.5 rounded-full hover:bg-green-100 transition-colors">
            📊 Rice price
          </button>
          <button onClick={() => sendQuick("How should I irrigate today?")} className="bg-green-50 border border-green-200 text-green-700 text-[11px] font-medium px-3 py-1.5 rounded-full hover:bg-green-100 transition-colors">
            💧 Irrigation
          </button>
        </div>
      )}

      {/* Image Preview */}
      {previewUrl && (
        <div className="bg-[#f0f0f0] px-4 pt-2 -mb-2 relative z-10 transition-all">
          <div className="relative inline-block border-[3px] border-[#128c7e] rounded-xl overflow-hidden shadow-sm">
            <img src={previewUrl} alt="Preview" className="h-16 w-16 object-cover bg-white" />
            <button
              type="button"
              onClick={clearFile}
              className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs shadow-md border border-white hover:bg-red-600"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="bg-[#f0f0f0] px-2 py-3 flex items-center gap-2 relative">
        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
        <button type="button" onClick={() => fileInputRef.current?.click()} className="text-gray-500 hover:text-[#075e54] transition-colors p-2">
          <ImageIcon className="w-6 h-6" />
        </button>
        <button type="button" onClick={() => sendQuick("Sent a voice note about my wheat crop.")} className="text-gray-500 hover:text-[#075e54] transition-colors p-2">
          <Mic className="w-6 h-6" />
        </button>
        <form onSubmit={handleSubmit} className="flex-1 flex gap-2 w-full">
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
            {input.trim() || selectedFile ? <Send className="w-5 h-5 -ml-0.5" /> : <Mic className="w-5 h-5 -ml-0.5" />}
          </button>
        </form>
      </div>

      {/* Phone Home Indicator */}
      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-gray-300 rounded-full"></div>
    </div>
  );
}
