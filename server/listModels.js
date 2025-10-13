import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function testModels() {
  const models = ["gemini-2.5-flash", "gemini-1.5-pro", "gemini-1.0-pro"];

  for (const model of models) {
    try {
      const genModel = genAI.getGenerativeModel({ model });
      const result = await genModel.generateContent("Hello Gemini!");
      console.log(`✅ ${model} is available.`);
    } catch (error) {
      console.log(`❌ ${model} failed:`, error.message);
    }
  }
}

testModels();
