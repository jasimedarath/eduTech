import { timeoutSignal } from "@/lib/utils";

export async function generateVideo(topic: string, grade: number) {
  const apiKey = process.env.ZSKY_API_KEY;

  if (!apiKey) {
    return {
      videoUrl: `https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4`,
      promptUsed: `Educational animation explaining ${topic} for Grade ${grade} students, simple 2D animation, colorful, text labels, school textbook aesthetic, 10 seconds`,
    };
  }

  const createResponse = await fetch("https://api.zsky.ai/v1/videos", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt: `Educational animation explaining ${topic} for Grade ${grade} students, simple 2D animation, colorful, text labels, school textbook aesthetic, 10 seconds`,
    }),
    signal: timeoutSignal(30000),
  });

  if (!createResponse.ok) {
    throw new Error("Video generation could not be started.");
  }

  const job = (await createResponse.json()) as { id: string };

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const pollResponse = await fetch(`https://api.zsky.ai/v1/videos/${job.id}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: timeoutSignal(30000),
    });
    const poll = (await pollResponse.json()) as { status: string; videoUrl?: string };
    if (poll.status === "completed" && poll.videoUrl) {
      return { videoUrl: poll.videoUrl };
    }
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }

  throw new Error("Video generation timed out.");
}
