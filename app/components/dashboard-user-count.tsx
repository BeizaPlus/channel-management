import React from "react";

export default function DashboardUserCount({ count }: { count: number }) {
  return (
    <div className="bg-white dark:bg-neutral-800 rounded-lg border border-neutral-300 dark:border-neutral-800 p-4 shadow-sm flex flex-col items-center justify-center">
      <h2 className="font-semibold text-lg mb-2">Total Users</h2>
      <div className="text-4xl font-mono text-blue-600 dark:text-blue-400">{count}</div>
    </div>
  );
} 