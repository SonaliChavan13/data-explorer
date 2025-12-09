import { GoogleGenAI } from "@google/genai";
import { Post, Comment } from "../types";

// Note: In a real production app, you might proxy this through a backend to hide the key,
// but for this specific client-side demo assignment, we use the env var directly.
// Ensure process.env.API_KEY is set in your environment.

export const generatePostInsight = async (post: Post, comments: Comment[]): Promise<string> => {
  if (!process.env.API_KEY) {
    return "API Key is missing. Please configure the environment.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Construct a context-rich prompt
    const commentsText = comments.map(c => `- "${c.body}" (by ${c.name})`).join('\n');
    const prompt = `
      Analyze the following social media post and its comments.
      
      POST TITLE: ${post.title}
      POST BODY: ${post.body}
      
      COMMENTS:
      ${commentsText}
      
      Please provide a concise analysis in English containing:
      1. The overall sentiment of the discussion.
      2. A one-sentence summary of the post.
      3. A key takeaway from the user comments.
      
      Keep it professional and concise.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No analysis could be generated.";

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return "Failed to generate insight. Please check your network or API key.";
  }
};