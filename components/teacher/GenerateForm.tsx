"use client";

import { useState } from "react";

const generationOptions = ["Explanation", "Image", "Use Case", "Quiz", "Video"];

export function GenerateForm() {
  const [selected, setSelected] = useState<string[]>(["Explanation", "Quiz"]);
  const [generating, setGenerating] = useState(false);
  const [steps, setSteps] = useState<string[]>([]);

  async function handleSubmit(formData: FormData) {
    setGenerating(true);
    const topic = String(formData.get("topic") || "Fractions");
    const tasks = selected.map((item) => `Generating ${item.toLowerCase()} for ${topic}...`);
    setSteps([]);
    for (const task of tasks) {
      setSteps((current) => [...current, `${task} OK`]);
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    setGenerating(false);
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <input name="topic" type="search" placeholder="Topic e.g. Photosynthesis" className="w-full rounded-2xl border border-stone-200 px-4 py-3" />
      <div className="grid gap-3 md:grid-cols-2">
        <select name="subject" className="rounded-2xl border border-stone-200 px-4 py-3">
          <option>Science</option>
          <option>Maths</option>
          <option>Social Science</option>
          <option>English</option>
        </select>
        <select name="grade" className="rounded-2xl border border-stone-200 px-4 py-3">
          <option value="6">Grade 6</option>
          <option value="7">Grade 7</option>
          <option value="8">Grade 8</option>
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {generationOptions.map((item) => {
          const active = selected.includes(item);
          return (
            <button
              key={item}
              type="button"
              onClick={() =>
                setSelected((current) => (active ? current.filter((value) => value !== item) : [...current, item]))
              }
              className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium ${
                active
                  ? "border-[var(--primary-dark)] bg-[var(--primary-soft)] text-[var(--primary-dark)]"
                  : "border-stone-200 bg-white"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
      <button type="submit" className="brand-button w-full rounded-2xl px-4 py-3 font-semibold">
        {generating ? "Generating..." : "Generate Content"}
      </button>
      <div className="card p-4">
        <p className="font-semibold">Generation progress</p>
        <div className="mt-3 space-y-2 text-sm text-stone-600">
          {(steps.length ? steps : ["Generating explanation... OK", "Creating image... OK", "Building quiz... OK"]).map((step) => (
            <p key={step}>{step}</p>
          ))}
        </div>
      </div>
    </form>
  );
}
