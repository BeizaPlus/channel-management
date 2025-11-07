import React from "react";
import { useProjects } from "../lib/use-projects";
import { Link } from "react-router-dom";

export default function DashboardProjectsList() {
  const { query } = useProjects();
  const projects = query.data ?? [];

  return (
    <div className="bg-white dark:bg-neutral-800 rounded-lg border border-neutral-300 dark:border-neutral-800 shadow-sm p-4">
      <h2 className="font-semibold text-lg mb-2">My Projects</h2>
      <div className="flex flex-col gap-1">
        {projects.length === 0 ? (
          <div className="text-secondary text-sm">No projects found.</div>
        ) : (
          projects.map((project) => (
            <Link
              key={project.id}
              to={`/${project.slug}`}
              className="group flex items-center justify-between gap-2 py-2 px-3 rounded-lg hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50 border border-transparent hover:border-neutral-300 dark:hover:border-neutral-700 transition"
            >
              <div className="flex items-center gap-2 flex-1">
                <div className="i-solar-layers-minimalistic-line-duotone text-xl opacity-50" />
                <span className="font-mono">{project.name}</span>
              </div>
              {project._count?.Task !== undefined && (
                <span className="text-xs text-secondary font-mono bg-stone-300/50 dark:bg-neutral-800 px-2 py-0.5 rounded-full">
                  {project._count.Task}
                </span>
              )}
            </Link>
          ))
        )}
      </div>
    </div>
  );
} 