import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || '');

export interface AIResponse {
    analysis?: string;
    suggestion?: string; // For title
    rewrite?: string;    // For description
    questions?: string[]; // For description
}

export const getAISuggestion = async (field: 'title' | 'description', value: string): Promise<AIResponse> => {
    if (!import.meta.env.VITE_GEMINI_API_KEY) {
        return { analysis: '⚠️ Gemini API key not configured. Add VITE_GEMINI_API_KEY to .env.local' };
    }

    try {
        const model = genAI.getGenerativeModel({
            model: 'gemini-2.5-flash',
            generationConfig: { responseMimeType: "application/json" }
        });

        const prompts = {
            title: `You are a helpful assistant for a bounty posting platform. A user has entered this project title: "${value}"

Analyze the title and provide output in this JSON format:
{
  "analysis": "Brief feedback. If it's a sentence (e.g. 'I need a...'), suggest converting it to a proper App Title.",
  "suggestion": "A catchy, clear App Name or Project Title for this idea (e.g. 'Baker's Delight App' instead of 'Website for bakery')."
}`,

            description: `You are a helpful assistant for a bounty posting platform. A user has entered this project description: "${value}"

Analyze the description and provide output in this JSON format:
{
  "analysis": "Brief feedback on what is good and what is missing.",
  "rewrite": "A polished, professional version of their description that incorporates their points but organizes them better.",
  "questions": ["Question 1", "Question 2", "Question 3"]
}
The 'questions' array should contain 3 specific questions asking for missing details that would make the bounty clearer for developers (e.g., about tech stack, timeline, or specific features).`
        };

        const result = await model.generateContent(prompts[field]);
        const response = await result.response;
        const text = response.text();

        try {
            return JSON.parse(text);
        } catch (e) {
            console.error('Failed to parse JSON:', text);
            return { analysis: '⚠️ Error parsing AI response.' };
        }
    } catch (error) {
        console.error('Gemini API error:', error);
        return { analysis: '⚠️ Unable to get AI suggestion at this time. Please try again.' };
    }
};
