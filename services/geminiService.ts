
import { GoogleGenAI } from "@google/genai";

/**
 * Initializes the Gemini API client.
 * NOTE: The API_KEY is expected to be available via process.env.API_KEY.
 * No UI for API key input should be generated.
 */
const getGeminiClient = (): GoogleGenAI => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set for Gemini API.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

/**
 * Generates a summary for a given text using the Gemini API.
 * @param text The text content to summarize.
 * @returns A promise that resolves to the summary string.
 */
export const generateTextSummary = async (text: string): Promise<string> => {
  try {
    const ai = getGeminiClient();
    const model = "gemini-3-flash-preview"; // Using a general-purpose text model

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [{ text: `Summarize the following text concisely:\n\n${text}` }],
      },
      config: {
        temperature: 0.7,
        topP: 0.95,
        topK: 64,
        maxOutputTokens: 200, // Limit summary length
      },
    });

    const summary = response.text;
    if (!summary) {
      return "Could not generate a summary.";
    }
    return summary.trim();
  } catch (error: any) {
    console.error("Error generating text summary with Gemini API:", error);
    if (error.message && error.message.includes("Requested entity was not found.")) {
      // Specific handling for API key issues if relevant, though `process.env.API_KEY` is assumed.
      return "Error: API key might be invalid or not selected. Please ensure you have a valid API key linked to a paid GCP project.";
    }
    return `Failed to generate summary: ${error.message || 'Unknown error'}`;
  }
};
