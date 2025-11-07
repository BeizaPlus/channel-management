import React from "react";

interface CommentActivityPoint {
  week: string;
  count: number;
}

export default function DashboardCommentActivity({ activity }: { activity: CommentActivityPoint[] }) {
  const width = 240;
  const height = 60;
  const padding = 24;
  const maxCount = Math.max(...activity.map(a => a.count), 1);
  const xStep = (width - 2 * padding) / Math.max(activity.length - 1, 1);
  const yScale = (val: number) => height - padding - (val / maxCount) * (height - 2 * padding);
  const points = activity.map((a, i) => `${padding + i * xStep},${yScale(a.count)}`).join(" ");
  return (
    <div className="bg-white dark:bg-neutral-800 rounded-lg border border-neutral-300 dark:border-neutral-800 p-4 shadow-sm">
      <h2 className="font-semibold text-lg mb-2">Comment Activity (8 weeks)</h2>
      <svg width={width} height={height} className="mb-2">
        <polyline fill="none" stroke="#6366f1" strokeWidth="2.5" points={points} />
        {activity.map((a, i) => (
          <circle key={a.week} cx={padding + i * xStep} cy={yScale(a.count)} r={4} fill="#6366f1" />
        ))}
        {activity.map((a, i) => (
          <text key={a.week + "lbl"} x={padding + i * xStep} y={height - 2} fontSize="10" textAnchor="middle" fill="#6b7280">{a.week.slice(5)}</text>
        ))}
      </svg>
      <div className="text-xs text-secondary">Total: {activity.reduce((a, b) => a + b.count, 0)} comments</div>
    </div>
  );
} 