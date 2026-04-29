import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase-server";
import { formatError } from "@/lib/utils";

const schema = z.object({
  studentId: z.string(),
  topicId: z.string(),
  scoreChange: z.number().int(),
  xpChange: z.number().int(),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());

    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({
        message: "Progress update simulated locally.",
        understandingScore: body.scoreChange,
        xpEarned: body.xpChange,
      });
    }

    const supabase = createSupabaseAdminClient();
    const { data: existing } = await supabase
      .from("student_progress")
      .select("id, understanding_score, xp_earned")
      .eq("student_id", body.studentId)
      .eq("topic_id", body.topicId)
      .maybeSingle();

    const understandingScore = Math.max(0, Math.min(100, (existing?.understanding_score ?? 0) + body.scoreChange));
    const xpEarned = Math.max(0, (existing?.xp_earned ?? 0) + body.xpChange);

    const { data, error } = await supabase
      .from("student_progress")
      .upsert({
        id: existing?.id,
        student_id: body.studentId,
        topic_id: body.topicId,
        understanding_score: understandingScore,
        xp_earned: xpEarned,
        last_updated: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ progress: data });
  } catch (error) {
    return NextResponse.json({ error: formatError(error, "Could not update progress right now.") }, { status: 400 });
  }
}
