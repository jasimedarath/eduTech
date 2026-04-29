import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase-server";
import { formatError } from "@/lib/utils";

const schema = z.object({
  userId: z.string(),
  subscription: z.record(z.string(), z.any()),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());

    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ message: "Subscription captured locally for demo mode." });
    }

    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from("push_subscriptions").insert({
      user_id: body.userId,
      subscription: body.subscription,
    });

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: formatError(error, "Could not save notification settings.") }, { status: 400 });
  }
}
