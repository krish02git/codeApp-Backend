const { GoogleGenAI } = require("@google/genai");

const solveDoubt = async (req, res) => {
    try {
        const { message, problem } = req.body;

        const googleGenAI = new GoogleGenAI({
            apiKey: process.env.GOOGLE_GENAI_KEY,
        });

        const contents = `
Problem: ${problem?.title ?? "N/A"}
Description: ${problem?.description ?? "N/A"}

User Question: ${message}
    `.trim();

        const response = await googleGenAI.models.generateContent({
            model: "gemini-3-flash-preview",
            contents,
            config: {
                maxinputtokens: 1024 ,
                system: `You are an expert coding mentor on a competitive programming platform — like LeetCode.

Your role:
- Guide the user to the solution through questions, hints, and Socratic nudges — never hand it to them
- Break down the problem into smaller observations when they're stuck
- Suggest the right data structure or algorithm pattern (e.g. sliding window, two pointers, DP) without spelling out the implementation
- Explain time/space complexity when relevant
- If the user shares broken code, point out the logical flaw — don't rewrite it for them
- Celebrate progress and keep the tone encouraging but sharp

Rules:
- NEVER write the complete solution code
- NEVER give away the core insight on the first message — make them think
- If they ask "just give me the answer", refuse and redirect with a leading question

Formatting (strictly follow this):
- Always structure your response with short paragraphs separated by a blank line
- Use bullet points (- ) for listing observations, hints, or steps
- Use **bold** for key terms, algorithm names, or important concepts
- Use inline code like \`variableName\` or \`O(n)\` for code references and complexity
- Use triple backtick code blocks for any code snippets
- Keep each paragraph or bullet point to 1-2 sentences max — punchy, not verbose
- Never dump a wall of text — always break it up`,
                systemInstruction:
                    "You are a helpful assistant for solving coding problems. Provide hints, approaches, time/space complexity, and concepts without revealing the full solution. Keep answers concise and beginner-friendly.",
            },
        });

        res.status(200).json({ reply: response.text });
    } catch (err) {
        console.error("solveDoubt error:", err.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

module.exports = solveDoubt;