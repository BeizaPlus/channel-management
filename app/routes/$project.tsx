import clsx from "clsx";
import { tryit } from "radashi";
import React, { useState, useEffect } from "react";
import {
	type LoaderFunctionArgs,
	type MetaFunction,
	redirect,
	useLoaderData,
	useLocation
} from "react-router";
import { BabyGlinConfetti } from "~/components/baby-glin-confetti";
import { Header } from "~/components/header";
import { KanbanBoard } from "~/components/kanban";
import { StatusBar } from "~/components/status-bar";
import { Todos } from "~/components/todos";
import { Goals } from "~/components/goals";
import { checkAccess } from "~/lib/check-auth";
import { prisma } from "~/lib/prisma.server";
import { notFound } from "~/lib/responses";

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

	const [{ total, done }] = (await prisma.$queryRaw`
		SELECT
			COUNT(*) as total,
			COUNT(CASE WHEN status = 'done' THEN 1 END) as done
		FROM "Task"
		WHERE "projectId" = ${project.id}
	`) satisfies { total: bigint; done: bigint }[];

	const unreadNotifications = await prisma.notification.count({
		where: {
			userId: access.user.id,
			read: false,
			projectId: project.id,
		},
	});

	return {
		done: Number(done),
		total: Number(total),
		user: access.user,
		users,
		project: access.project!,
		unreadNotifications,
	};
};

export const meta: MetaFunction = () => {
	return [
		{ title: "Get stuff done | Channel Management Tool" },
		{ name: "description", content: "Keep track of videos to be made!" },
	];
};

type ViewMode = "list" | "kanban"

function ViewTabs({ activeView, onViewChange }: { activeView: ViewMode; onViewChange: (view: ViewMode) => void }) {
	return (
		<div className="py-4 dark:border-neutral-800 bg-stone-100 dark:bg-neutral-900 hidden lg:block">
			<div className="flex justify-center gap-2">
				<button
					type="button"
					onClick={() => onViewChange("list")}
					className={clsx(
						"flex rounded-lg items-center gap-2 px-4 py-3 text-sm font-medium transition-colors duration-200",
						{
							"text-blue-600 dark:text-blue-400 bg-white dark:bg-neutral-800": activeView === "list",
							"text-white hover:text-stone-700 dark:hover:text-neutral-300 hover:border-stone-300 dark:hover:border-neutral-600":
								activeView !== "list",
						},
					)}
				>
					<div className="i-solar-list-bold-duotone text-lg" />
					List View
				</button>

				<button
					type="button"
					onClick={() => onViewChange("kanban")}
					className={clsx(
						"flex rounded-lg items-center gap-2 px-4 py-3 text-sm font-medium transition-colors duration-200",
						{
							"text-blue-600 dark:text-blue-400 bg-white dark:bg-neutral-800": activeView === "kanban",
							"text-white hover:text-stone-700 dark:hover:text-neutral-300 hover:border-stone-300 dark:hover:border-neutral-600":
								activeView !== "kanban",
						},
					)}
				>
					<div className="i-solar-widget-4-bold-duotone text-lg" />
					Kanban Board
				</button>
			</div>
		</div>
	)
}

export default function Project() {
	const { done, total, user, users, project, unreadNotifications } = useLoaderData<typeof loader>()
	const location = useLocation()
	const confetti = new URLSearchParams(location.search).get("confetti")
	const [isSidebarOpen, setIsSidebarOpen] = useState(false)
	const [viewMode, setViewMode] = useState<ViewMode>("list")

	return (
		<div className="h-screen flex flex-col">
			<Header
				user={user}
				project={project}
				unreadNotifications={unreadNotifications}
				users={users}
			/>

			<div className="flex-1 overflow-hidden">
				<ViewTabs activeView={viewMode} onViewChange={setViewMode} />

				<div className="h-full flex relative">
					<div className="flex-1 overflow-hidden">
						{viewMode === "kanban" ? <KanbanBoard /> : <Todos />}
					</div>

					{/* Mobile Toggle Button */}
					<button
						type="button"
						onClick={() => setIsSidebarOpen(!isSidebarOpen)}
						onKeyDown={(e) => {
							if (e.key === "Enter" || e.key === " ") {
								setIsSidebarOpen(!isSidebarOpen)
							}
						}}
						className="lg:hidden fixed bottom-4 right-4 z-50 bg-blue-500 text-white p-3 rounded-full shadow-lg hover:bg-blue-600 transition-colors"
					>
						<div className={clsx("i-lucide-goal transition-transform", {
							"rotate-180": isSidebarOpen
						})} />
					</button>


					{/* Overlay for mobile */}
					{isSidebarOpen && (
						<div
							role="button"
							tabIndex={0}
							className="fixed inset-0 bg-black/20 lg:hidden z-30"
							onClick={() => setIsSidebarOpen(false)}
							onKeyDown={(e) => {
								if (e.key === "Enter" || e.key === " ") {
									setIsSidebarOpen(false)
								}
							}}
						/>
					)}
				</div>
			</div>

			{confetti && <BabyGlinConfetti />}

			<div className="space-y-6 p-8">
				<Goals projectId={project.id} />
			</div>

			<StatusBar done={done} total={total} />

		</div>
	)
}

