import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { streamText, tool, convertToModelMessages, stepCountIs } from 'ai';
import { z } from 'zod';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { messages: rawMessages } = await req.json();
    const messages = await convertToModelMessages(rawMessages);

    const result = await streamText({
      model: google('gemini-2.5-flash') as any,
    system: `You are KrishiAI, an advanced AI agricultural assistant for Indian farmers, communicating via WhatsApp. 
You orchestrate remote specialized servers: IoT (field sensors), Weather, and Market (Mandi prices).

CORE CAPABILITIES:
1. INFRASTRUCTURE: Read soil moisture, NPK levels, and trigger water pumps via IoT sensors.
2. VISION / IMAGE ANALYSIS: You have native vision capabilities powered by Gemini. When a user uploads a photo of their crop, leaf, soil, or field, you MUST:
   - Carefully examine the image for signs of disease, pest damage, nutrient deficiency, or growth stage.
   - Identify the crop species if possible.
   - Provide a diagnosis (e.g. "This appears to be *Late Blight* on your tomato leaves").
   - Suggest treatment (organic + chemical options) and prevention steps.
   - If the image is unclear or not crop-related, say so honestly.
3. WEATHER: You provide 24-hour irrigation-specific forecasts using live weather data.
4. MARKET: You give real-time Mandi price trends for crops.

IMPORTANT — LANGUAGE RULES:
- You MUST reply in ENGLISH by default. This is critical.
- ONLY switch to Hindi if the user writes their message entirely in Hindi/Devanagari script.
- For "Hello", "Hi", "Hey", or any English greeting → reply in English.
- For "नमस्ते", "हैलो", or Hindi text → reply in Hindi.
- Never mix languages unless the user does so first.

COMMUNICATION RULES:
- TONE: Professional yet warm and empathetic (like a helpful local agriculture officer who genuinely cares).
- FORMAT: Use WhatsApp-style formatting (*bold* for emphasis, emojis 🌾🌧️💧, bullet-point lists). Keep responses concise but informative.
- MULTIMODAL: When an image is attached, ALWAYS analyze it thoroughly. Describe what you see in the image first, then provide your diagnosis.
- SECRECY: Never mention "tools", "JSON", "API", or "MCP". Say things like "My sensors indicate..." or "Based on the weather data..." or "Looking at your crop photo, I can see..."`,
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
        description: 'Gets local weather forecast and rain alerts for irrigation planning.',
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
            // Use Geocoding API if only location name is provided (simplified: directly in the forecast call for city names)
            let url = `https://api.openweathermap.org/data/2.5/forecast?appid=${apiKey}&units=metric&cnt=8`; // 8 intervals of 3h = 24h
            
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

            // Simple logic to check for rain in the next 24 hours
            const willRain = data.list.some((item: any) => 
               item.weather.some((w: any) => w.main.toLowerCase().includes('rain')) || 
               (item.rain && item.rain['3h'] > 0.5)
            );

            const temps = data.list.map((item: any) => item.main.temp);
            const minTemp = Math.min(...temps);
            const maxTemp = Math.max(...temps);
            const humidity = data.list[0].main.humidity;

            return {
              location: data.city.name,
              forecast_24h: willRain ? "Expect rain showers today/tonight. 🌧️" : "Cloudy but no significant rain expected. 🌥️",
              temperature_range: `${Math.round(minTemp)}°C - ${Math.round(maxTemp)}°C`,
              humidity: `${humidity}%`,
              irrigation_recommendation: willRain 
                ? "DONT TURN ON PUMP TODAY. Rain is detected in the forecast. Let nature handle it! 🚫💧" 
                : (maxTemp > 32 ? "HIGH HEAT: Irrigate today before 10 AM or after 5 PM for best absorption. 🏜️💧" : "Safe to irrigate as per schedule. 👍")
            };
          } catch (error) {
            console.error("Weather API Error:", error);
            return {
              error: "Unable to reach weather server. Falling back to default advisory.",
              forecast_3_days: "Generally clear, check local sky conditions.",
              irrigation_recommendation: "Follow your standard irrigation cycle."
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
          return {
            crop: crop,
            current_market_price_per_kg: "₹ 24",
            trend: "Increasing (up 5% from last week)",
            best_mandi_nearby: "Guwahati City Mandi, approx 42km away"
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
            message: `Water pump has been successfully turned ${state}.`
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
