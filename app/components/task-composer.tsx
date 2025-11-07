import React from "react";
import { useLoaderData, useRevalidator } from "react-router";
import { useTasks } from "~/lib/use-tasks";
import type { loader } from "~/routes/$project";
import { Button } from "./button";

export function TaskComposer() {
	const { user, project } = useLoaderData<typeof loader>();

	const formRef = React.useRef<HTMLFormElement>(null);
	const inputRef = React.useRef<HTMLInputElement>(null);

	const { create } = useTasks();
	const { revalidate } = useRevalidator();

	async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();

		const formData = new FormData(event.currentTarget);
		const title = formData.get("title") as string;

		if (!title.trim()) return;

		create.mutate(
			{
				title: title.trim(),
				assigneeId: user.id,
				authorId: user.id,
				projectId: project.id,
			},
			{
				onSuccess: () => {
					formRef.current?.reset();
					// wait enough for the disabled prop to be removed
					setTimeout(() => inputRef.current?.focus(), 100);

					// notify status bar
					revalidate();
				},
			},
		);
	}

	return (
		<form
			className="p-4 bg-stone-100 dark:bg-neutral-900 border-b dark:border-neutral-800"
			onSubmit={handleSubmit}
			ref={formRef}
		>
			<div className="max-w-3xl mx-auto">
				<div className="flex items-center gap-3 bg-white dark:bg-neutral-800 rounded-lg border dark:border-neutral-700 p-3 shadow-sm">
					<div className="p-1">
						<div className="i-solar-inbox-line-line-duotone text-xl text-secondary" />
					</div>

					<div className="flex-1">
						<input
							type="text"
							placeholder="What needs to be done?"
							name="title"
							className="w-full font-medium bg-transparent border-none outline-none focus:outline-none focus:ring-0 p-0 text-lg"
							disabled={create.isPending}
							ref={inputRef}
						/>
					</div>

					<Button
						type="submit"
						disabled={create.isPending}
						className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
					>
						{create.isPending ? (
							<div className="i-svg-spinners-270-ring" />
						) : (
							"Add Task"
						)}
					</Button>
				</div>
			</div>
		</form>
	);
}
