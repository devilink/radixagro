import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText } from 'ai';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '.env.local') });

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

async function main() {
  console.log("Using API Key starting with:", process.env.GOOGLE_GENERATIVE_AI_API_KEY.substring(0, 10));
  try {
    console.log("Testing gemini-1.5-flash...");
    const { text } = await generateText({
      model: google('gemini-1.5-flash'),
      prompt: 'Say hello in one word.',
    });
    console.log("Success! Response:", text);
  } catch (e) {
    console.error("Failed:", e.message);
  }
}

main();
