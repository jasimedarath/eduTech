import { NextResponse } from "next/server";
import { z } from "zod";
import { generateImage } from "@/lib/cloudflare";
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
    const rate = checkRateLimit(`image:${request.headers.get("x-user-id") ?? "anonymous"}`);
    if (!rate.ok) {
      return NextResponse.json({ error: "Hourly AI limit reached. Please try again later." }, { status: 429 });
    }

    const result = await generateImage(`${body.topic} ${body.subject} Grade ${body.grade}`);
    await logAiUsage({
      userId: request.headers.get("x-user-id"),
      route: "/api/ai/image",
      provider: "cloudflare",
      actionType: "image",
      estimatedCost: 0.01,
      metadata: { topic: body.topic, subject: body.subject, grade: body.grade },
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: formatError(error, "Could not generate image right now.") }, { status: 400 });
  }
}
