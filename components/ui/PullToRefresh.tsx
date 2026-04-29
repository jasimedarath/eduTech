"use client";

import { ReactNode, useState } from "react";

export function PullToRefresh({ children }: { children: ReactNode }) {
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    window.location.reload();
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleRefresh}
        className="mb-3 w-full rounded-2xl border border-dashed border-stone-300 bg-white px-4 py-3 text-sm font-medium text-stone-600"
      >
        {refreshing ? "Refreshing..." : "Pull to refresh"}
      </button>
      {children}
    </div>
  );
}
