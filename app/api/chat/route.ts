import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";
import { createSupabaseAdminClient } from "@/lib/supabase-server";
import { ChatMessage } from "@/lib/types";
import { streamTutorReply } from "@/lib/claude";
import { logAiUsage } from "@/lib/usage";
import { formatError } from "@/lib/utils";

const schema = z.object({
  message: z.string().min(1),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string() })),
  studentId: z.string(),
  classId: z.string(),
  grade: z.number().int().min(6).max(8),
  topicId: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const rate = checkRateLimit(`chat:${body.studentId}`);
    if (!rate.ok) {
      return NextResponse.json({ error: "Hourly AI limit reached. Please try again later." }, { status: 429 });
    }

    const historyText = body.history.map((item) => `${item.role}: ${item.content}`).join("\n");
    const reply = await streamTutorReply(body.message, historyText, body.grade);

    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createSupabaseAdminClient();
      const rows: ChatMessage[] = [
        { role: "user", content: body.message },
        { role: "assistant", content: reply },
      ];
      await supabase.from("chat_messages").insert(
        rows.map((row) => ({
          student_id: body.studentId,
          class_id: body.classId,
          topic_id: body.topicId ?? null,
          role: row.role,
          content: row.content,
        })),
      );
    }

    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(reply));
        controller.close();
      },
    });

    await logAiUsage({
      userId: body.studentId,
      route: "/api/chat",
      provider: "anthropic",
      actionType: "chat",
      tokensInput: 180,
      tokensOutput: 160,
      estimatedCost: 0.002,
      metadata: { classId: body.classId, topicId: body.topicId ?? null, grade: body.grade },
    });

    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (error) {
    return NextResponse.json({ error: formatError(error, "Chat is unavailable right now.") }, { status: 400 });
  }
}
