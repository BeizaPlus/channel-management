import React from "react";
import type { Task } from "../lib/types";

export default function DashboardInactiveTasks({ tasks }: { tasks: Task[] }) {
  const inactiveTasks = tasks ?? [];
  return (
    <div className="bg-white dark:bg-neutral-800 rounded-lg border border-neutral-300 dark:border-neutral-800 p-4 shadow-sm">
      <h2 className="font-semibold text-lg mb-2">Inactive Tasks</h2>
      <div className="space-y-2">
        {inactiveTasks.length === 0 ? (
          <div className="text-secondary text-sm">No inactive tasks 🎉</div>
        ) : (
          inactiveTasks.map((task) => (
            <div
              key={task.id}
              className="rounded-[15px] border border-stone-800 flex items-center px-4 py-2 gap-4 hover:bg-stone-200/50 dark:hover:bg-neutral-800/50 cursor-pointer"
            >
              <span className="font-mono flex-1">{task.title}</span>
              <span className="text-xs text-secondary">{task.assignee?.username ?? "Unassigned"}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
} 