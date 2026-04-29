import { NextResponse } from "next/server";
import { z } from "zod";
import { generateQuiz } from "@/lib/claude";
import { checkRateLimit } from "@/lib/rate-limit";
import { createSupabaseAdminClient } from "@/lib/supabase-server";
import { logAiUsage } from "@/lib/usage";
import { formatError } from "@/lib/utils";

const schema = z.object({
  topic: z.string().min(2),
  subject: z.string().min(2),
  grade: z.number().int().min(6).max(8),
  topicId: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const rate = checkRateLimit(`quiz:${request.headers.get("x-user-id") ?? "anonymous"}`);
    if (!rate.ok) {
      return NextResponse.json({ error: "Hourly AI limit reached. Please try again later." }, { status: 429 });
    }

    const questions = await generateQuiz(body.topic, body.grade);

    if (body.topicId && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createSupabaseAdminClient();
      await supabase.from("quizzes").insert(
        questions.map((question) => ({
          topic_id: body.topicId,
          question: question.question,
          options: question.options,
          correct_index: question.correct_index,
          explanation: question.explanation,
        })),
      );
    }

    await logAiUsage({
      userId: request.headers.get("x-user-id"),
      route: "/api/ai/quiz",
      provider: "anthropic",
      actionType: "quiz",
      tokensInput: 220,
      tokensOutput: 520,
      estimatedCost: 0.004,
      metadata: { topic: body.topic, subject: body.subject, grade: body.grade },
    });
    return NextResponse.json({ questions });
  } catch (error) {
    return NextResponse.json({ error: formatError(error, "Could not build quiz right now.") }, { status: 400 });
  }
}
