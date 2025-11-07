// app/routes/goals.tsx
import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router"
import { checkAuth } from "~/lib/check-auth"
import { prisma } from "~/lib/prisma.server"
import { badRequest, unauthorized } from "~/lib/responses"
import { startOfMonth, endOfMonth, parseISO } from "date-fns"

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await checkAuth(request)
  const url = new URL(request.url)
  const projectId = Number(url.searchParams.get("projectId"))
  const monthParam = url.searchParams.get("month")

  if (!projectId) {
    throw badRequest({ error: "projectId is required" })
  }

  let month: Date
  try {
    month = monthParam ? new Date(monthParam) : new Date()
    if (isNaN(month.getTime())) {
      throw new Error("Invalid date")
    }
  } catch (e) {
    throw badRequest({ error: "Invalid month parameter" })
  }

  const goals = await prisma.goal.findMany({
    where: {
      projectId,
      month: {
        gte: startOfMonth(month),
        lte: endOfMonth(month),
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  })
  return { goals }
}

export async function action({ request }: ActionFunctionArgs) {
  const user = await checkAuth(request)
  if (request.method === "POST") {
    const data = await request.json()
    const { title, target, projectId, month } = data
    if (!title || !target || !projectId || !month) {
      throw badRequest({ error: "Missing required fields" })
    }
    const goal = await prisma.goal.create({
      data: {
        title,
        target,
        projectId,
        month: new Date(month),
        authorId: user.id,
      },
    })
    return { goal }
  }
  throw unauthorized()
}