"use client";

import { useState } from "react";
import { QuizQuestion } from "@/lib/types";

export function PracticeDeck({ questions }: { questions: QuizQuestion[] }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const question = questions[index];

  function nextQuestion() {
    setSelected(null);
    setIndex((current) => (current + 1) % questions.length);
  }

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-semibold text-[var(--primary-dark)]">Streak 6 days</p>
          <p className="text-sm text-stone-500">
            Question {index + 1}/5
          </p>
        </div>
        <h2 className="text-xl font-semibold">{question.question}</h2>
        <div className="mt-4 grid gap-3">
          {question.options.map((option, optionIndex) => {
            const isCorrect = selected !== null && optionIndex === question.correct_index;
            const isWrong = selected === optionIndex && optionIndex !== question.correct_index;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setSelected(optionIndex)}
                className={`rounded-2xl border px-4 py-3 text-left ${
                  isCorrect
                    ? "border-green-300 bg-green-50"
                    : isWrong
                      ? "border-red-300 bg-red-50"
                      : "border-stone-200 bg-white"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
        {selected !== null ? (
          <div className="mt-4 rounded-2xl bg-stone-50 p-4 text-sm text-stone-700">
            <p className="font-semibold">
              {selected === question.correct_index ? "+50 XP correct" : "+10 XP for trying"}
            </p>
            <p className="mt-1">{question.explanation}</p>
            <button type="button" onClick={nextQuestion} className="brand-button mt-4 rounded-2xl px-4 py-3 font-semibold">
              Next question
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
