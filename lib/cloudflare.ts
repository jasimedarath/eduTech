import { timeoutSignal } from "@/lib/utils";

export async function generateImage(topic: string) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;

  if (!accountId || !token) {
    return { imageUrl: `https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80&topic=${encodeURIComponent(topic)}` };
  }

  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/stabilityai/stable-diffusion-xl-base-1.0`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: `Educational diagram showing ${topic} for middle school students, clean infographic style, labeled, colorful, white background, simple and clear`,
      }),
      signal: timeoutSignal(30000),
    },
  );

  if (!response.ok) {
    throw new Error("Image generation failed.");
  }

  const arrayBuffer = await response.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString("base64");
  return { imageUrl: `data:image/png;base64,${base64}` };
}
