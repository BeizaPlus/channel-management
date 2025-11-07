import type React from "react";
import { useState } from "react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  ReferenceLine,
  Area,
  ComposedChart,
  Bar
} from "recharts";

interface ProgressByMonth {
  month: string; // 'YYYY-MM'
  target: number;
  completed: number;
}

export default function DashboardProgressChart({ 
  progressByMonth 
}: { 
  progressByMonth: ProgressByMonth[] 
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Transform data for Recharts
  const chartData = progressByMonth.map((item, index) => ({
    ...item,
    monthLabel: formatMonth(item.month),
    completionRate: item.target > 0 ? Math.round((item.completed / item.target) * 100) : 0,
    difference: item.completed - item.target,
    quotaMet: item.completed >= item.target,
    index
  }));

  function formatMonth(monthStr: string): string {
    const [year, month] = monthStr.split('-');
    const date = new Date(Number.parseInt(year), Number.parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  }

  interface CustomTooltipProps {
    active?: boolean;
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    payload?: Array<{ payload: any }>;
    label?: string;
  }

  const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-700 rounded-lg shadow-xl p-4 min-w-48">
          <div className="font-semibold text-gray-900 dark:text-white mb-3 text-center">
            {label}
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Goal</span>
              </div>
              <span className="font-bold text-gray-900 dark:text-white">
                {data.target}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Completed</span>
              </div>
              <span className="font-bold text-gray-900 dark:text-white">
                {data.completed}
              </span>
            </div>
            
            <div className="border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Progress</span>
                <span className={`font-bold ${data.quotaMet ? 'text-green-600' : 'text-orange-600'}`}>
                  {data.completionRate}%
                </span>
              </div>
              
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
                <div 
                  className={`h-2 rounded-full transition-all duration-300 ${
                    data.quotaMet 
                      ? 'bg-gradient-to-r from-green-500 to-green-600' 
                      : 'bg-gradient-to-r from-orange-500 to-amber-600'
                  }`}
                  style={{ width: `${Math.min(data.completionRate, 100)}%` }}
                />
              </div>
              
              {data.quotaMet && (
                <div className="flex items-center justify-center gap-1 mt-2 text-green-600 dark:text-green-400">
                  <span className="text-lg">🎉</span>
                  <span className="text-sm font-medium">Quota Met!</span>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  const CustomDot = (props: { cx: any; cy: any; payload: any; dataKey: any; }) => {
    const { cx, cy, payload, dataKey } = props;
    const isCompleted = dataKey === 'completed';
    const quotaMet = payload.quotaMet && isCompleted;
    
    return (
      <g>
        <circle
          cx={cx}
          cy={cy}
          r={quotaMet ? 8 : 6}
          fill={isCompleted ? '#3b82f6' : '#f59e0b'}
          stroke="#fff"
          strokeWidth={2}
          className="drop-shadow-sm"
        />
        {quotaMet && (
          <text
            x={cx}
            y={cy - 15}
            textAnchor="middle"
            fontSize="16"
            fill="#22c55e"
            className="font-bold drop-shadow-sm"
          >
            ✓
          </text>
        )}
      </g>
    );
  };

  const totalCompleted = chartData.reduce((sum, item) => sum + item.completed, 0);
  const totalTarget = chartData.reduce((sum, item) => sum + item.target, 0);
  const overallProgress = totalTarget > 0 ? Math.round((totalCompleted / totalTarget) * 100) : 0;
  const quotasMetCount = chartData.filter(item => item.quotaMet).length;

  if (chartData.length === 0) {
    return (
      <div className="bg-white dark:bg-neutral-800 rounded-xl border border-gray-200 dark:border-neutral-700 p-6 shadow-sm">
        <h2 className="font-semibold text-xl mb-4 text-gray-900 dark:text-white">Progress vs Goal</h2>
        <div className="flex items-center justify-center h-48 text-gray-500 dark:text-gray-400">
          <div className="text-center">
            <div className="text-4xl mb-2">📊</div>
            <div className="text-lg font-medium">No progress data</div>
            <div className="text-sm">Track your monthly goals to see progress</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-neutral-800 rounded-xl border border-gray-200 dark:border-neutral-700 p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-semibold text-xl text-gray-900 dark:text-white">
          Progress vs Goal
        </h2>
        <div className="flex items-center gap-4 text-sm">
          <div className={`px-3 py-1 rounded-full font-medium ${
            overallProgress >= 100 
              ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400'
              : overallProgress >= 75
              ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
              : 'bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400'
          }`}>
            {overallProgress}% Overall
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {totalCompleted}
          </div>
          <div className="text-sm text-blue-700 dark:text-blue-300 font-medium">
            Total Completed
          </div>
        </div>
        <div className="text-center p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
            {totalTarget}
          </div>
          <div className="text-sm text-amber-700 dark:text-amber-300 font-medium">
            Total Goals
          </div>
        </div>
        <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {quotasMetCount}
          </div>
          <div className="text-sm text-green-700 dark:text-green-300 font-medium">
            Quotas Met
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="#e5e7eb" 
              opacity={0.5}
            />
            <XAxis 
              dataKey="monthLabel" 
              stroke="#6b7280"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="#6b7280"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              label={{ 
                value: 'Tasks', 
                angle: -90, 
                position: 'insideLeft',
                style: { textAnchor: 'middle', fill: '#6b7280', fontSize: '12px' }
              }}
            />
            <Tooltip content={<CustomTooltip active={undefined} payload={undefined} label={undefined} />} />
            
            {/* Goal line */}
            <Line
              type="monotone"
              dataKey="target"
              stroke="#f59e0b"
              strokeWidth={3}
              dot={<CustomDot cx={undefined} cy={undefined} payload={undefined} dataKey={undefined} />}
              activeDot={{ r: 8, stroke: '#f59e0b', strokeWidth: 2, fill: '#fff' }}
              name="Goal"
            />
            
            {/* Completed line */}
            <Line
              type="monotone"
              dataKey="completed"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={<CustomDot cx={undefined} cy={undefined} payload={undefined} dataKey={undefined} />}
              activeDot={{ r: 8, stroke: '#3b82f6', strokeWidth: 2, fill: '#fff' }}
              name="Completed"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-amber-500 rounded-full" />
          <span className="text-gray-600 dark:text-gray-400">Goal</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-blue-500 rounded-full" />
          <span className="text-gray-600 dark:text-gray-400">Completed</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-green-500 text-lg">✓</span>
          <span className="text-gray-600 dark:text-gray-400">Quota Met</span>
        </div>
      </div>
    </div>
  );
}