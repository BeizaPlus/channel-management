import { useIsFetching } from "@tanstack/react-query";
import clsx from "clsx";
import { useAtom } from "jotai";
import React from "react";
import { assigneeAtom, searchAtom } from "~/lib/store";
import { FilterButton } from "./filter-button";
import { Input } from "./input";
import { NotificationsButton } from "./notification-button";
import { Select } from "./select";
import { UserButton } from "./user-button";
import { ProjectButton } from "./project-button";
import { Link } from "react-router-dom";

interface HeaderProps {
	user: {
		id: number;
		username: string;
		superUser: boolean;
	};
	project: {
		id: number;
		name: string;
		slug: string;
	};
	unreadNotifications: number;
	users: Array<{
		id: number;
		username: string;
	}>;
}

export function Header({ user, project, unreadNotifications, users }: HeaderProps) {
	const [assignee, setAssignee] = useAtom(assigneeAtom);
	const [, setSearch] = useAtom(searchAtom);
	const [input, setInput] = React.useState("");

	const isFetching = useIsFetching({ queryKey: ["tasks"] });

	React.useEffect(() => {
		const timeout = setTimeout(() => {
			setSearch(input || undefined);
		}, 300);

		return () => clearTimeout(timeout);
	}, [input, setSearch]);

	return (
		<div className="flex flex-col lg:flex-row justify-between items-start lg:items-center p-2 border-b dark:border-neutral-800 gap-2 lg:gap-4">
			{/* Left section */}
			<div className="flex flex-col lg:flex-row gap-2 lg:gap-4 w-full lg:w-auto">
				<div className="flex items-center gap-2">
					<div>
					<Link to="/dashboard"><div className="i-solar-archive-minimalistic-bold-duotone text-rose-500 text-2xl" /></Link>
					</div>
					<ProjectButton />
				</div>

				<div className="flex flex-col lg:flex-row gap-2 lg:gap-4 w-full lg:w-auto">
					<div className="flex rounded-full divide-x divide-stone-300/50 dark:divide-neutral-700/50 border dark:border-neutral-700/50 overflow-hidden w-full lg:w-auto">
						<FilterButton />

						<div className="flex-1">
							<Input
								placeholder="Search for task"
								className="!w-full lg:!w-20rem !rounded-0 !border-0 px-4"
								value={input}
								onChange={(e) => setInput(e.target.value)}
							/>
						</div>

						<div className="hidden lg:block">
							<Select
								className="!w-12rem !rounded-0 !border-0 bg-transparent"
								value={assignee ?? ""}
								onChange={(e) => setAssignee(e.target.value)}
							>
								<option value="">Everyone</option>
								{users.map((user) => (
									<option key={user.id} value={user.id}>
										{user.username}
									</option>
								))}
							</Select>
						</div>
					</div>

					<div className="lg:hidden">
						<Select
							className="!w-full !rounded-lg !border dark:border-neutral-700/50"
							value={assignee ?? ""}
							onChange={(e) => setAssignee(e.target.value)}
						>
							<option value="">Everyone</option>
							{users.map((user) => (
								<option key={user.id} value={user.id}>
									{user.username}
								</option>
							))}
						</Select>
					</div>
				</div>

				<div>
					<div
						className={clsx(
							"i-svg-spinners-270-ring opacity-0 transition-opacity duration-300",
							{
								"opacity-100": isFetching,
							},
						)}
					/>
				</div>
			</div>

			{/* Right section */}
			<div className="flex items-center gap-2 w-full lg:w-auto justify-between lg:justify-end">
				<NotificationsButton />
				<div className="flex rounded-full text-secondary divide-x divide-stone-300/50 dark:divide-neutral-700/50 border dark:border-neutral-700/50 overflow-hidden">
					<UserButton />
				</div>
			</div>
		</div>
	);
}

// New DashboardHeader component as requested
interface DashboardHeaderProps {
	user: {
		id: number;
		username: string;
		superUser: boolean;
	};
	project: {
		id: number;
		name: string;
		slug: string;
	};
	unreadNotifications: number;
	users: Array<{
		id: number;
		username: string;
	}>;
}

export function DashboardHeader({ user, project, unreadNotifications, users }: DashboardHeaderProps) {
	return (
		<div className="flex flex-col lg:flex-row justify-between items-start lg:items-center p-2 border-b dark:border-neutral-800 gap-2 lg:gap-4">
			{/* Projects section (left) */}
			<div className="flex items-center gap-2">
				<div>
					<div className="i-solar-archive-minimalistic-bold-duotone text-rose-500 text-2xl" />
				</div>
				<ProjectButton />
			</div>
			{/* User and notifications section (right) */}
			<div className="flex items-center gap-2 w-full lg:w-auto justify-between lg:justify-end">
				<NotificationsButton />
				<div className="flex rounded-full text-secondary divide-x divide-stone-300/50 dark:divide-neutral-700/50 border dark:border-neutral-700/50 overflow-hidden">
					<UserButton />
				</div>
			</div>
		</div>
	);
}
