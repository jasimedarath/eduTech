import Anthropic from "@anthropic-ai/sdk";
import { QuizQuestion } from "@/lib/types";
import { timeoutSignal } from "@/lib/utils";

const anthropic = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null;

function mockExplanation(topic: string, grade: number) {
  return {
    explanation: `${topic} can be understood like a simple classroom idea for Grade ${grade} students. Think of it as something you already see in daily life, explained in short steps so it feels easy and familiar.`,
    useCaseExample: `${topic} shows up in real life when students connect classroom learning with everyday routines like food, games, and nature around them.`,
  };
}

export async function generateExplanation(topic: string, subject: string, grade: number) {
  if (!anthropic) {
    return mockExplanation(topic, grade);
  }

  const prompt = `Explain '${topic}' for a Grade ${grade} student in India.
Use simple language, one relatable Indian real-world example
(cricket, food, festivals, or daily life), and a simple
analogy. Keep it under 120 words. Do not use bullet points.

Then separately provide one use case:
Give one real-world use case of '${topic}' that a Grade ${grade}
Indian student would find interesting and relatable.
Keep it to 3 sentences.`;

  const response = await anthropic.messages.create(
    {
      model: "claude-haiku-4-5",
      max_tokens: 300,
      messages: [{ role: "user", content: prompt }],
    },
    { signal: timeoutSignal(30000) },
  );

  const combined = response.content
    .map((item) => ("text" in item ? item.text : ""))
    .join("\n")
    .trim();

  const [explanation, ...rest] = combined.split("\n");
  return {
    explanation: explanation || mockExplanation(topic, grade).explanation,
    useCaseExample: rest.join(" ").trim() || mockExplanation(topic, grade).useCaseExample,
    promptUsed: prompt,
    subject,
  };
}

function parseQuizJson(content: string): QuizQuestion[] {
  const parsed = JSON.parse(content) as QuizQuestion[];
  if (!Array.isArray(parsed) || parsed.length < 1) {
    throw new Error("Quiz response was empty.");
  }

  parsed.forEach((item) => {
    if (!item.question || item.options?.length !== 4 || typeof item.correct_index !== "number") {
      throw new Error("Quiz response format was invalid.");
    }
  });

  return parsed;
}

export async function generateQuiz(topic: string, grade: number) {
  const fallback: QuizQuestion[] = Array.from({ length: 5 }).map((_, index) => ({
    question: `Practice question ${index + 1} about ${topic}`,
    options: ["Option A", "Option B", "Option C", "Option D"],
    correct_index: index % 4,
    explanation: `This answer helps a Grade ${grade} student review ${topic} in a simple way.`,
  }));

  if (!anthropic) {
    return fallback;
  }

  const prompt = `Create 5 multiple choice questions about '${topic}' for Grade
${grade} students in India. Return ONLY a JSON array:
[{
  "question": "string",
  "options": ["string", "string", "string", "string"],
  "correct_index": 0,
  "explanation": "string"
}]`;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await anthropic.messages.create(
      {
        model: "claude-haiku-4-5",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      },
      { signal: timeoutSignal(30000) },
    );

    const text = response.content.map((item) => ("text" in item ? item.text : "")).join("");
    try {
      return parseQuizJson(text);
    } catch (error) {
      if (attempt === 1) {
        throw error;
      }
    }
  }

  return fallback;
}

export async function streamTutorReply(message: string, history: string, grade: number) {
  if (!anthropic) {
    return `Let us think through ${message} together for Grade ${grade}. Start with one small idea, connect it to daily life in India, and then check your understanding with one quick question: what is the main takeaway?`;
  }

  const response = await anthropic.messages.create(
    {
      model: "claude-haiku-4-5",
      max_tokens: 250,
      system: `You are a friendly, encouraging AI tutor for Grade ${grade}
students in India, part of the EquipAI platform. Explain
concepts simply using relatable Indian examples (cricket,
food, festivals, daily life). Always end with one quick
check question. Keep responses under 150 words. If the
student seems confused, offer a diagram or story example.`,
      messages: [
        {
          role: "user",
          content: `Conversation so far:\n${history}\n\nStudent: ${message}`,
        },
      ],
    },
    { signal: timeoutSignal(30000) },
  );

  return response.content.map((item) => ("text" in item ? item.text : "")).join("").trim();
}
