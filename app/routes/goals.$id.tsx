// app/routes/goals.$id.tsx
import type { ActionFunctionArgs } from "react-router"
import { checkAuth } from "~/lib/check-auth"
import { prisma } from "~/lib/prisma.server"
import { badRequest, notFound, unauthorized } from "~/lib/responses"

export async function action({ request, params }: ActionFunctionArgs) {
  const user = await checkAuth(request)
  const { id } = params
  if (!id) {
    throw badRequest({ error: "Goal ID is required" })
  }

  const goal = await prisma.goal.findUnique({
    where: { id: Number(id) },
  })
  if (!goal) {
    throw notFound()
  }

  if (request.method === "PATCH") {
    const data = await request.json()
    const { current, target, title } = data
    
    if (typeof current !== 'number' && typeof target !== 'number' && !title) {
      throw badRequest({ error: "Must provide current, target, or title to update" })
    }

    const updateData: { current?: number; target?: number; title?: string } = {}
    if (typeof current === 'number') updateData.current = current
    if (typeof target === 'number') updateData.target = target
    if (title) updateData.title = title

    const updated = await prisma.goal.update({
      where: { id: Number(id) },
      data: updateData,
    })
    return { goal: updated }
  }

  throw unauthorized()
}