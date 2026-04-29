import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase-server";
import { sendPushNotification } from "@/lib/webpush";
import { formatError } from "@/lib/utils";

const schema = z.object({
  userId: z.string(),
  title: z.string(),
  body: z.string(),
  url: z.string(),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());

    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ message: "Notification simulated in demo mode." });
    }

    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("push_subscriptions")
      .select("subscription")
      .eq("user_id", body.userId)
      .maybeSingle();

    if (error) throw error;
    if (!data?.subscription) {
      return NextResponse.json({ error: "No push subscription found for this user." }, { status: 404 });
    }

    await sendPushNotification(data.subscription, {
      title: body.title,
      body: body.body,
      url: body.url,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: formatError(error, "Could not send notification.") }, { status: 400 });
  }
}
