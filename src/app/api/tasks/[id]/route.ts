import { NextResponse } from 'next/server'
import { connectToDatabase } from '../../../../lib/mongoose'
import Task from '../../../../models/Task'

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  try {
    await connectToDatabase()
    const { id } = (await params) as { id: string }
    const body = await req.json()

    if (body.status === 'inprogress') {
      const other = await Task.findOne({ status: 'inprogress' })
      if (other && String(other._id) !== id) {
        return new NextResponse('Another task is already in progress', { status: 400 })
      }
    }

    const updated = (await Task.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true },
    ).lean()) as unknown as Record<string, unknown>

    if (!updated) return new NextResponse('Not found', { status: 404 })

    return NextResponse.json({
      id: String(updated['_id']),
      title: String(updated['title']),
      status: String(updated['status']),
      timeMs: Number(updated['timeMs']),
      startedAt: updated['startedAt'] ?? null,
    })
  } catch (err) {
    return new NextResponse(String(err), { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> | { id: string } }) {
  try {
    await connectToDatabase()
    const { id } = (await params) as { id: string }
    await Task.findByIdAndDelete(id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return new NextResponse(String(err), { status: 500 })
  }
}




