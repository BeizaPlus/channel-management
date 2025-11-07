import React from "react";

interface UserWithTaskStats {
  assignee: {
    id: number;
    username: string;
    superUser: boolean;
  };
  total: number;
  completed: number;
  uncompleted: number;
  inProgress: number;
}

export default function DashboardMyTasks({ usersWithTaskStats }: { usersWithTaskStats: UserWithTaskStats[] }) {
  return (
    <div className="bg-white dark:bg-neutral-800 rounded-lg border border-neutral-300 dark:border-neutral-800 p-4 shadow-sm">
      <h2 className="font-semibold text-lg mb-2">Tasks by User</h2>
      <div className="space-y-3">
        {usersWithTaskStats.length === 0 && <div className="text-secondary text-sm">No tasks assigned.</div>}
        {usersWithTaskStats.map(({ assignee, total, completed, uncompleted, inProgress }) => {
          const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
          return (
            <div key={assignee.id} className="gap-4 p-4 rounded-[15px] border border-neutral-300 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-700 transition-colors">
              <div className="flex items-center">
              <img
                src={`https://api.dicebear.com/9.x/dylan/svg?seed=${assignee.username}`}
                className="rounded-full size-8 bg-blue-500"
                alt={assignee.username}
              />
              <span className="font-mono flex-1 text-orange-500">@{assignee.username}</span>
              <div className="flex items-center gap-2">
                <svg width="36" height="36" viewBox="0 0 36 36">
                  <title>Task completion for @{assignee.username}</title>
                  <circle cx="18" cy="18" r="16" fill="none" stroke="#e5e7eb" strokeWidth="4" />
                  <circle
                    cx="18"
                    cy="18"
                    r="16"
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="4"
                    strokeDasharray={`${percent} ${100 - percent}`}
                    strokeDashoffset="0"
                  />
                  <text x="18" y="22" textAnchor="middle" fontSize="12" fill="white">{completed}/{total}</text>
                </svg>
              </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-secondary">Uncompleted: {uncompleted} </span>
                <span className="text-sm text-secondary">In Progress: {inProgress}</span>
              </div> 
            </div>
          );
        })}
      </div>
    </div>
  );
} 