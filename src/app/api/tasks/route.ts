import { NextResponse } from 'next/server'
import { connectToDatabase } from '../../../lib/mongoose'
import Task from '../../../models/Task'

export async function GET() {
  await connectToDatabase()
  const tasks = await Task.find().sort({ createdAt: -1 }).lean()
  const mapped = tasks.map((t: any) => ({
    id: String(t._id),
    title: t.title,
    status: t.status,
    timeMs: t.timeMs,
    startedAt: t.startedAt ?? null,
  }))
  return NextResponse.json(mapped)
}

export async function POST(req: Request) {
  try {
    await connectToDatabase()
    const body = await req.json()
    const { title } = body
    if (!title || typeof title !== 'string') {
      return new NextResponse('Invalid title', { status: 400 })
    }

    const created = await Task.create({ title: title.trim() })
    return NextResponse.json({
      id: String(created._id),
      title: created.title,
      status: created.status,
      timeMs: created.timeMs,
      startedAt: created.startedAt ?? null,
    })
  } catch (err) {
    return new NextResponse(String(err), { status: 500 })
  }
}


