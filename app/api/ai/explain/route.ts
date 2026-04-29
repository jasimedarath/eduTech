import { NextResponse } from "next/server";
import { z } from "zod";
import { generateExplanation } from "@/lib/claude";
import { checkRateLimit } from "@/lib/rate-limit";
import { logAiUsage } from "@/lib/usage";
import { formatError } from "@/lib/utils";

const schema = z.object({
  topic: z.string().min(2),
  subject: z.string().min(2),
  grade: z.number().int().min(6).max(8),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const rate = checkRateLimit(`explain:${request.headers.get("x-user-id") ?? "anonymous"}`);
    if (!rate.ok) {
      return NextResponse.json({ error: "Hourly AI limit reached. Please try again later." }, { status: 429 });
    }

    const result = await generateExplanation(body.topic, body.subject, body.grade);
    await logAiUsage({
      userId: request.headers.get("x-user-id"),
      route: "/api/ai/explain",
      provider: "anthropic",
      actionType: "explain",
      tokensInput: 150,
      tokensOutput: 220,
      estimatedCost: 0.002,
      metadata: { topic: body.topic, subject: body.subject, grade: body.grade },
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: formatError(error, "Could not generate explanation right now.") }, { status: 400 });
  }
}
