export function HeatmapStrip({ items }: { items: Array<{ topic: string; studentsBelow40: number; trend: string }> }) {
  return (
    <div className="hide-scrollbar flex gap-3 overflow-x-auto pb-1">
      {items.map((item) => (
        <div key={item.topic} className="min-w-[180px] rounded-2xl border border-stone-200 bg-white p-4">
          <p className="text-sm text-stone-500">{item.topic}</p>
          <p className="mt-2 text-2xl font-semibold">{item.studentsBelow40}</p>
          <p className="text-sm text-amber-600">{item.trend}</p>
        </div>
      ))}
    </div>
  );
}
