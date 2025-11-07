import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

interface ProjectsOverviewProps {
  inProgress: number;
  completed: number;
  notStarted: number;
}

export default function DashboardProjectsOverview({ 
  inProgress, 
  completed, 
  notStarted 
}: ProjectsOverviewProps) {
  const total = inProgress + completed + notStarted;
  
  const data = [
    { 
      name: "Completed", 
      value: completed, 
      color: "#10b981", 
      percentage: total ? Math.round((completed / total) * 100) : 0 
    },
    { 
      name: "In Progress", 
      value: inProgress, 
      color: "#f59e0b", 
      percentage: total ? Math.round((inProgress / total) * 100) : 0 
    },
    { 
      name: "Not Started", 
      value: notStarted, 
      color: "#6b7280", 
      percentage: total ? Math.round((notStarted / total) * 100) : 0 
    },
  ].filter(item => item.value > 0); // Only show segments with data

  const allDone = completed === total && total > 0;
  const completionRate = total ? Math.round((completed / total) * 100) : 0;

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-700 rounded-lg shadow-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: data.payload.color }}
            />
            <span className="font-medium text-sm">{data.payload.name}</span>
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <div>{data.payload.value} projects</div>
            <div>{data.payload.percentage}% of total</div>
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomLegend = ({ payload }) => {
    return (
      <div className="flex flex-col gap-3 ml-4">
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center justify-between min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <div 
                className="w-3 h-3 rounded-full flex-shrink-0" 
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-sm font-medium truncate">{entry.value}</span>
            </div>
            <div className="flex items-center gap-2 ml-3 flex-shrink-0">
              <span className="text-lg font-bold text-gray-900 dark:text-white">
                {data.find(d => d.name === entry.value)?.value || 0}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400 min-w-0">
                ({data.find(d => d.name === entry.value)?.percentage || 0}%)
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (total === 0) {
    return (
      <div className="bg-white dark:bg-neutral-800 rounded-xl border border-gray-200 dark:border-neutral-700 p-6 shadow-sm">
        <h2 className="font-semibold text-xl mb-4 text-gray-900 dark:text-white">Projects Overview</h2>
        <div className="flex items-center justify-center h-48 text-gray-500 dark:text-gray-400">
          <div className="text-center">
            <div className="text-4xl mb-2">📋</div>
            <div className="text-lg font-medium">No projects yet</div>
            <div className="text-sm">Start by creating your first project</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-neutral-800 rounded-xl border border-gray-200 dark:border-neutral-700 p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-semibold text-xl text-gray-900 dark:text-white">Projects Overview</h2>
        {allDone && (
          <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-3 py-1 rounded-full text-sm font-medium">
            <span className="text-lg">✨</span>
            All Complete!
          </div>
        )}
      </div>
      
      <div className="flex items-center gap-8">
        <div className="relative">
          <ResponsiveContainer width={200} height={200}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={2}
                dataKey="value"
                animationBegin={0}
                animationDuration={800}
              >
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color}
                    className="hover:opacity-80 transition-opacity duration-200 cursor-pointer"
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          
          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-3xl font-bold text-gray-900 dark:text-white">
              {completionRate}%
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              Complete
            </div>
            <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              {completed}/{total} tasks
            </div>
          </div>
        </div>
        
        <div className="flex-1">
          <CustomLegend payload={data.map(item => ({ value: item.name, color: item.color }))} />
          
          {/* Progress indicator */}
          <div className="mt-6 p-4 bg-gray-50 dark:bg-neutral-900/50 rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Overall Progress
              </span>
              <span className="text-sm font-bold text-gray-900 dark:text-white">
                {completionRate}%
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-neutral-700 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}