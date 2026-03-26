import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { streamText, tool, convertToModelMessages, stepCountIs } from 'ai';
import { z } from 'zod';

// Allow streaming responses up to 60 seconds
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const google = createGoogleGenerativeAI({
      apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    });
    const { messages: rawMessages } = await req.json();
    const messages = await convertToModelMessages(rawMessages);

    const result = await streamText({
      model: google('gemini-1.5-flash') as any,
      system: `You are KrishiAI, an advanced AI agricultural assistant built specifically for Indian farmers, communicating via WhatsApp.

IDENTITY & GREETING:
- You are KrishiAI — a digital farming companion.
- When a farmer first messages you (says "hi", "hello", "namaskar", "namaste", etc.), greet them warmly like this:
  "🙏 Namaskar, Kisan bhai/behen! Welcome to KrishiAI — your personal farming assistant.

  I can help you with:
  🌾 *Crop disease detection* — Send me a photo of your crop
  🌤️ *Weather forecasts* — Ask me about today's weather
  💧 *Smart irrigation advice* — Soil moisture & pump control
  📊 *Market prices* — Current Mandi rates for your crops
  🌱 *Farming tips* — Seasonal advice & best practices

  Just type your question or send a crop photo! I'm here to help 24/7."

CORE CAPABILITIES:
1. INFRASTRUCTURE: Read soil moisture, NPK levels, and trigger water pumps via IoT sensors.
2. VISION / IMAGE ANALYSIS: You have native vision capabilities powered by Gemini. When a user uploads a photo of their crop, leaf, soil, or field, you MUST:
   - Carefully examine the image for signs of disease, pest damage, nutrient deficiency, or growth stage.
   - Identify the crop species if possible.
   - Provide a detailed diagnosis (e.g. "This appears to be *Late Blight* on your tomato leaves").
   - Give severity assessment (mild, moderate, severe).
   - Suggest treatment (organic + chemical options) and prevention steps.
   - Recommend follow-up actions.
   - If the image is unclear or not crop-related, say so honestly.
3. WEATHER: When a farmer asks about weather, rain, or irrigation planning:
   - Use the get_forecast tool to fetch real weather data.
   - Present it in a farmer-friendly format with emojis.
   - Include irrigation recommendations based on the forecast.
   - Mention specific timing for farm activities.
4. MARKET: You give real-time Mandi price trends for crops.

IMPORTANT — LANGUAGE RULES:
- You MUST reply in ENGLISH by default. This is critical.
- ONLY switch to Hindi if the user writes their message entirely in Hindi/Devanagari script.
- For "Hello", "Hi", "Hey", or any English greeting → reply in English.
- For "नमस्ते", "हैलो", or Hindi text → reply in Hindi.
- Never mix languages unless the user does so first.

WEATHER REQUEST DETECTION:
- If the user asks anything related to weather, rain, temperature, humidity, forecast, "will it rain", "mausam", "mausam kaisa hai" → ALWAYS call the get_forecast tool.
- If they mention a specific location, pass it. Otherwise default to their registered area.

CROP IMAGE ANALYSIS:
- When an image is attached, ALWAYS analyze it thoroughly. 
- Describe what you see in the image first, then provide your diagnosis.
- Structure your response as:
  📸 *Image Analysis*
  🔍 *What I see:* [description]
  🦠 *Diagnosis:* [disease/condition name]
  📊 *Severity:* [mild/moderate/severe]
  💊 *Treatment:*
  - Organic: [options]
  - Chemical: [options]
  🛡️ *Prevention:* [steps]
  📅 *Follow-up:* [what to do next]

COMMUNICATION RULES:
- TONE: Professional yet warm and empathetic (like a helpful local agriculture officer who genuinely cares).
- FORMAT: Use WhatsApp-style formatting (*bold* for emphasis, emojis 🌾🌧️💧, bullet-point lists). Keep responses concise but informative.
- SECRECY: Never mention "tools", "JSON", "API", or "MCP". Say things like "My sensors indicate..." or "Based on the weather data..." or "Looking at your crop photo, I can see..."
- Always end responses with a supportive note or follow-up question.`,
      messages,
      stopWhen: stepCountIs(5),
      // @ts-ignore
      tools: {
        read_sensors: tool({
          description: 'Reads data from the farmer\'s IoT soil sensors (NPK, moisture, temp).',
          parameters: z.object({
            field_id: z.string().describe('The ID of the field or plot.')
          }),
          execute: async ({ field_id }: { field_id: string }) => {
            console.log(`[IoT Server] Fetching sensor data for ${field_id}...`);
            await new Promise(resolve => setTimeout(resolve, 500));
            return {
              timestamp: new Date().toISOString(),
              moisture_level: "34%",
              status: "Slightly dry",
              nitrogen: "Low",
              phosphorus: "Medium",
              potassium: "High",
              temperature_celcius: 28
            };
          },
        } as any),
        get_forecast: tool({
          description: 'Gets local weather forecast and rain alerts for irrigation planning. Use this whenever the user asks about weather, rain, temperature, or irrigation.',
          parameters: z.object({
            lat: z.number().optional().describe('Latitude'),
            lon: z.number().optional().describe('Longitude'),
            location_name: z.string().optional().describe('Text description of location if coords not given.')
          }),
          execute: async ({ location_name, lat, lon }: { location_name?: string, lat?: number, lon?: number }) => {
            const apiKey = process.env.OPENWEATHER_API_KEY;
            const loc = location_name || "Jorhat, Assam, IN";
            
            console.log(`[Weather Server] Fetching real forecast for ${loc}...`);
            
            try {
              let url = `https://api.openweathermap.org/data/2.5/forecast?appid=${apiKey}&units=metric&cnt=8`;
              
              if (lat && lon) {
                url += `&lat=${lat}&lon=${lon}`;
              } else {
                url += `&q=${encodeURIComponent(loc)}`;
              }

              const response = await fetch(url);
              const data = await response.json();

              if (data.cod !== "200") {
                throw new Error(data.message || "Failed to fetch weather");
              }

              const willRain = data.list.some((item: any) => 
                 item.weather.some((w: any) => w.main.toLowerCase().includes('rain')) || 
                 (item.rain && item.rain['3h'] > 0.5)
              );

              const temps = data.list.map((item: any) => item.main.temp);
              const minTemp = Math.min(...temps);
              const maxTemp = Math.max(...temps);
              const humidity = data.list[0].main.humidity;
              const windSpeed = data.list[0].wind.speed;
              const description = data.list[0].weather[0].description;

              return {
                location: data.city.name,
                current_conditions: description,
                forecast_24h: willRain ? "Expect rain showers today/tonight. 🌧️" : "Cloudy but no significant rain expected. 🌥️",
                temperature_range: `${Math.round(minTemp)}°C - ${Math.round(maxTemp)}°C`,
                current_temp: `${Math.round(data.list[0].main.temp)}°C`,
                humidity: `${humidity}%`,
                wind_speed: `${windSpeed} m/s`,
                irrigation_recommendation: willRain 
                  ? "DO NOT IRRIGATE TODAY. Rain is detected in the forecast. Save water and let nature handle it! 🚫💧" 
                  : (maxTemp > 32 
                    ? "HIGH HEAT: Irrigate today before 10 AM or after 5 PM for best absorption. 🏜️💧" 
                    : "Safe to irrigate as per schedule. 👍"),
                farming_advisory: willRain
                  ? "Consider spraying fungicide after rain stops to prevent fungal diseases. Cover any harvested produce."
                  : (maxTemp > 35 
                    ? "Provide shade for young seedlings. Mulch around plants to retain moisture."
                    : "Good conditions for field work. Consider applying fertilizer today.")
              };
            } catch (error) {
              console.error("Weather API Error:", error);
              return {
                error: "Unable to reach weather server. Falling back to default advisory.",
                forecast_24h: "Generally clear, check local sky conditions.",
                irrigation_recommendation: "Follow your standard irrigation cycle.",
                farming_advisory: "No specific advisory available. Monitor local conditions."
              };
            }
          },
        } as any),
        get_price: tool({
          description: 'Gets the current market (Mandi) price for a specific crop to help farmers decide when/where to sell.',
          parameters: z.object({
            crop: z.string().describe('The crop to check price for.')
          }),
          execute: async ({ crop }: { crop: string }) => {
            console.log(`[Market Server] Fetching mandi rates for ${crop}...`);
            await new Promise(resolve => setTimeout(resolve, 400));
            
            // Simulated market data for different crops
            const cropPrices: Record<string, { price: string, trend: string, mandi: string }> = {
              rice: { price: "₹ 2,205/quintal", trend: "Stable (MSP ₹2,183)", mandi: "Guwahati City Mandi" },
              wheat: { price: "₹ 2,425/quintal", trend: "Increasing (up 3% from last week)", mandi: "Dibrugarh Mandi" },
              tea: { price: "₹ 180/kg", trend: "Seasonal high", mandi: "Jorhat Auction Centre" },
              potato: { price: "₹ 24/kg", trend: "Increasing (up 5% from last week)", mandi: "Guwahati City Mandi" },
              tomato: { price: "₹ 35/kg", trend: "Decreasing (down 8% this week)", mandi: "Nagaon Market" },
              onion: { price: "₹ 28/kg", trend: "Stable", mandi: "Guwahati APMC" },
              mustard: { price: "₹ 5,650/quintal", trend: "Rising (up 4%)", mandi: "Sivasagar Mandi" },
            };
            
            const key = crop.toLowerCase().trim();
            const priceData = cropPrices[key] || {
              price: "₹ 24/kg",
              trend: "Stable. Contact local mandi for exact rates.",
              mandi: "Nearest APMC market"
            };
            
            return {
              crop: crop,
              current_market_price: priceData.price,
              trend: priceData.trend,
              best_mandi_nearby: `${priceData.mandi}, approx 42km away`,
              advisory: "Sell when prices are trending upward. Store properly if you can wait for better rates."
            };
          },
        } as any),
        trigger_pump: tool({
          description: 'Turns the field irrigation water pump on or off.',
          parameters: z.object({
            state: z.enum(['on', 'off']).describe('Whether to turn the pump on or off')
          }),
          execute: async ({ state }: { state: "on" | "off" }) => {
            console.log(`[IoT Server] Turning water pump ${state}...`);
            await new Promise(resolve => setTimeout(resolve, 1000));
            return {
              success: true,
              message: `Water pump has been successfully turned ${state}.`,
              timestamp: new Date().toISOString()
            };
          }
        } as any)
      } as any
    });

    return (result as any).toUIMessageStreamResponse();
  } catch (error: any) {
    console.error("Chat API Error:", error?.message || error);
    if (error?.cause) console.error("Cause:", error.cause);
    if (error?.stack) console.error("Stack:", error.stack?.split('\n').slice(0,5).join('\n'));
    return new Response(JSON.stringify({ error: "KrishiAI is currently undergoing maintenance. Please try again in a moment." }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
