import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface Question {
  optionA: string;
  optionB: string;
  context?: string;
}

export interface Reaction {
  text: string;
  type: 'humorous' | 'hilarious' | 'general' | 'conspiracy' | 'silly' | 'spooky';
}

export async function generateQuestion(genre: string = "general"): Promise<Question> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a creative and engaging "Would You Rather" question for the genre: ${genre}. 
    The options should be challenging, funny, or thought-provoking.
    IMPORTANT: Both options MUST be phrased as if they follow the words "Would you rather...".
    Return the result in JSON format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          optionA: { type: Type.STRING, description: "The first choice (e.g. 'always have cold feet')" },
          optionB: { type: Type.STRING, description: "The second choice (e.g. 'always have wet socks')" },
          context: { type: Type.STRING, description: "Optional funny or interesting context for the dilemma" }
        },
        required: ["optionA", "optionB"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}") as Question;
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return {
      optionA: "have to hop everywhere",
      optionB: "have to shout everything you say",
      context: "A classic physical dilemma."
    };
  }
}

export async function generateReaction(question: Question, choice: 'A' | 'B'): Promise<Reaction> {
  const chosenText = choice === 'A' ? question.optionA : question.optionB;
  const otherText = choice === 'A' ? question.optionB : question.optionA;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `The user was asked: "Would you rather ${question.optionA} or ${question.optionB}?"
    They chose: "${chosenText}".
    Generate a short, punchy, and either humorous, hilarious, general, conspiracy theory, silly, or spooky reaction to this choice.
    Return the result in JSON format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING, description: "The reaction text" },
          type: { type: Type.STRING, enum: ['humorous', 'hilarious', 'general', 'conspiracy', 'silly', 'spooky'], description: "The type of reaction" }
        },
        required: ["text", "type"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}") as Reaction;
  } catch (e) {
    return { text: "Interesting choice. The simulation is watching.", type: 'conspiracy' };
  }
}
