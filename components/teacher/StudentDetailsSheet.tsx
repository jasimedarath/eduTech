"use client";

import { useState } from "react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { StudentSnapshot } from "@/lib/types";

export function StudentDetailsSheet({ students }: { students: StudentSnapshot[] }) {
  const [selected, setSelected] = useState<StudentSnapshot | null>(null);

  return (
    <>
      <div className="grid gap-3">
        {students.length === 0 ? (
          <div className="card p-4 text-sm text-stone-600">No students are available for this class yet.</div>
        ) : null}
        {students.map((student) => (
          <button
            key={student.id}
            type="button"
            onClick={() => setSelected(student)}
            className="card flex items-center justify-between p-4 text-left"
          >
            <div>
              <p className="font-semibold">{student.name}</p>
              <p className="text-sm text-stone-500">
                Score {student.score}% · {student.xp} XP
              </p>
            </div>
            <span className="rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--primary-dark)]">
              {student.badges[0] ?? "Learning"}
            </span>
          </button>
        ))}
      </div>
      <BottomSheet open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name ?? "Student details"}>
        {selected ? (
          <div className="space-y-3">
            <p className="text-sm text-stone-600">Understanding score: {selected.score}%</p>
            <p className="text-sm text-stone-600">Current streak: {selected.streak} days</p>
            <p className="text-sm text-stone-600">Badges: {selected.badges.join(", ")}</p>
            <p className="text-sm text-stone-600">
              Focus area: {selected.strugglingTopic ?? "Doing well across topics"}
            </p>
          </div>
        ) : null}
      </BottomSheet>
    </>
  );
}
