export const geminiService = {
    enhanceDescription: async (text: string): Promise<string> => {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        return `${text}\n\n[AI ENHANCED - GEMINI]\nBased on the core idea, here are some elaborated details:\n\n1. Use Case Scenarios: Integrating user feedback loops early on.\n2. Technical Considerations: Scalability using microservices architecture.\n3. Market Differentiation: Focus on premium UX/UI as detailed in the vision.\n\n(This is a simulated response using the mock Gemini service)`;
    },

    generateTags: async (text: string): Promise<string[]> => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const keywords = ['React', 'TypeScript', 'Node.js', 'AI Integration', 'Cloud Architecture'];
        // Randomly pick 3
        return keywords.sort(() => 0.5 - Math.random()).slice(0, 3);
    }
};
