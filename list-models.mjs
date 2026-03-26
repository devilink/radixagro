import { createGoogleGenerativeAI } from '@ai-sdk/google';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '.env.local') });

async function listModels() {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  console.log("Using API Key starting with:", apiKey.substring(0, 10));
  
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const data = await response.json();
    
    if (data.error) {
      console.error("Error fetching models:", data.error);
      return;
    }
    
    console.log("Available Models:");
    data.models.forEach(model => {
      console.log(`- ${model.name} (supports: ${model.supportedGenerationMethods.join(', ')})`);
    });
  } catch (e) {
    console.error("Fetch failed:", e.message);
  }
}

listModels();
