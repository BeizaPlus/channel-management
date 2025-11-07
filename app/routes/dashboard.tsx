import DashboardMyTasks from "../components/dashboard-my-tasks";
import DashboardProjectsOverview from "../components/dashboard-projects-overview";
import DashboardProgressChart from "../components/dashboard-progress-chart";
import DashboardProjectsList from "../components/dashboard-projects-list";
import { prisma } from "~/lib/prisma.server";
import { tryit } from "radashi";
import {
	type LoaderFunctionArgs,
	redirect,
	useLoaderData,
} from "react-router";
import { DashboardHeader } from "~/components/header";
import { checkAccess } from "~/lib/check-auth";
import { notFound } from "~/lib/responses";
// import DashboardMostActiveUsers from "../components/dashboard-most-active-users";
import DashboardCommentActivity from "../components/dashboard-comment-activity";
import DashboardUnassignedTasks from "../components/dashboard-unassigned-tasks";
import DashboardUserCount from "../components/dashboard-user-count";


export const loader = async ({ request, params }: LoaderFunctionArgs) => {
	const project = await prisma.project.findFirst({
		where: { slug: params.project },
	});

	if (!project) {
		throw notFound("Project not found");
	}

	const [err, access] = await tryit(checkAccess)(request, params.project!);

	if (err) {
		if ("data" in err) throw err;

		return redirect("/auth");
	}

	const users = await prisma.user.findMany({
		where: {
			ProjectAccess: {
				some: {
					projectId: project.id,
				},
			},
		},
		omit: { password: true },
	});


	const unreadNotifications = await prisma.notification.count({
		where: {
			userId: access.user.id,
			read: false,
			projectId: project.id,
		},
	});

	// Fetch all tasks for the project
	const allTasks = await prisma.task.findMany({
		include: { assignee: true },
	});

	// Group tasks by assignee
	const groupedTasksByUser = users.map(user => {
		const userTasks = allTasks.filter(task => task.assigneeId === user.id);
    const uncompleted = userTasks.filter(task => task.status !== 'pending').length;
    const inProgress = userTasks.filter(task => task.status === 'inProgress').length;
		const completed = userTasks.filter(task => task.status === 'done').length;

		return {
			assignee: user,
			total: userTasks.length,
			completed,
      uncompleted,
      inProgress,
		};
	});

	// Compute status counts for donut chart
	const inProgress = allTasks.filter(task => task.status === 'inProgress').length;
	const completed = allTasks.filter(task => task.status === 'done').length;
	const notStarted = allTasks.filter(task => task.status === 'pending').length;

	// Fetch all goals for the project, grouped by month
	const goals = await prisma.goal.findMany({
		where: { projectId: project.id },
		orderBy: { month: 'asc' },
	});

	// For each month, compute the goal and completed tasks
	const progressByMonth = goals.map(goal => {
		const month = goal.month;
		const target = goal.target;
		const completed = allTasks.filter(task =>
			task.status === 'done' &&
			task.completedAt &&
			new Date(task.completedAt).getFullYear() === month.getFullYear() &&
			new Date(task.completedAt).getMonth() === month.getMonth()
		).length;
		return {
			month: month.toISOString().slice(0, 7), // 'YYYY-MM'
			target,
			completed,
		};
	});

	// Most active users (completed tasks this month)
	const now = new Date();
	const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
	const mostActiveUsers = users.map(user => {
		const completedThisMonth = allTasks.filter(task =>
			task.assigneeId === user.id &&
			task.status === 'done' &&
			task.completedAt && new Date(task.completedAt) >= startOfMonth
		).length;
		return { user, completedThisMonth };
	}).sort((a, b) => b.completedThisMonth - a.completedThisMonth);

	// Comment activity (comments per week for last 8 weeks)
	const eightWeeksAgo = new Date(now.getTime() - 8 * 7 * 24 * 60 * 60 * 1000);
	const projectTaskIds = allTasks.map(t => t.id);
	const comments = await prisma.comment.findMany({
		where: { createdAt: { gte: eightWeeksAgo }, taskId: { in: projectTaskIds } },
	});
	const commentActivity: { week: string, count: number }[] = [];
	for (let i = 0; i < 8; i++) {
		const weekStart = new Date(eightWeeksAgo.getTime() + i * 7 * 24 * 60 * 60 * 1000);
		const weekEnd = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);
		const count = comments.filter(c => new Date(c.createdAt) >= weekStart && new Date(c.createdAt) < weekEnd).length;
		commentActivity.push({ week: weekStart.toISOString().slice(0, 10), count });
	}

	// Unassigned tasks
	const unassignedTasks = allTasks.filter(task => !task.assigneeId);

	// User count (platform-wide)
	const userCount = await prisma.user.count();

	return {
		user: access.user,
		users,
		project: access.project!,
		unreadNotifications,
		groupedTasksByUser,
		projectsOverview: {
			inProgress,
			completed,
			notStarted,
		},
		progressByMonth,
		mostActiveUsers,
		commentActivity,
		unassignedTasks,
		userCount,
	};
};

export default function Dashboard() {
	const { user, users, project, unreadNotifications, groupedTasksByUser, projectsOverview, progressByMonth, mostActiveUsers, commentActivity, unassignedTasks, userCount } = useLoaderData<typeof loader>()

  return (
    <div className="p-4 flex flex-col gap-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-2">Project Dashboard</h1>
      <DashboardHeader
				user={user}
				project={project}
				unreadNotifications={unreadNotifications}
				users={users}
			/>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 flex flex-col gap-6">
          <DashboardProjectsList />
          <DashboardMyTasks usersWithTaskStats={groupedTasksByUser} />
        </div>
        <div className="md:col-span-2 flex flex-col gap-6">
          <DashboardProjectsOverview {...projectsOverview} />
          <DashboardProgressChart progressByMonth={progressByMonth} />
          <DashboardCommentActivity activity={commentActivity} />
          <DashboardUnassignedTasks tasks={unassignedTasks} />
          <DashboardUserCount count={userCount} />
        </div>
      </div>
    </div>
  );
} 
