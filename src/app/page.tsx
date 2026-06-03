"use client"
import { useEffect, useMemo, useState } from 'react'
import Header from '../components/Header'
import TaskForm from '../components/TaskForm'
import TaskList from '../components/TaskList'
import EmptyState from '../components/EmptyState'
import { loadTasks, createTask, updateTask, deleteTask } from '../utils/storage'
import { formatDuration } from '../utils/time'
import type { Task } from '../types'

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [now, setNow] = useState<number>(0)
  const [message, setMessage] = useState<string | null>(null)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      const timerId = setTimeout(async () => {
        const serverTasks = await loadTasks()
        if (!mounted) return
        setTasks(serverTasks)
        setNow(Date.now())
        setIsMounted(true)
      }, 0)
      return () => {
        mounted = false
        clearTimeout(timerId)
      }
    })()
  }, [])

  const activeTaskId = useMemo(
    () => tasks.find((task) => task.status === 'inprogress')?.id ?? null,
    [tasks],
  )


  useEffect(() => {
    if (!activeTaskId) return

    const intervalId = window.setInterval(() => {
      setNow(Date.now())
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [activeTaskId])

  useEffect(() => {
    if (!message) return
    const timeoutId = window.setTimeout(() => setMessage(null), 3000)
    return () => window.clearTimeout(timeoutId)
  }, [message])

  const handleCreate = (title: string) => {
    const cleanTitle = title.trim()
    if (!cleanTitle) return
    ;(async () => {
      const created = await createTask(cleanTitle)
      if (!created) return
      setTasks((prev) => [created, ...prev])
    })()
  }

  const handleStart = (id: string) => {
    if (activeTaskId && activeTaskId !== id) {
      setMessage('Solo una tarea puede estar en progreso al mismo tiempo.')
      return
    }
    const startedAt = Date.now()
    ;(async () => {
      try {
        const updated = await updateTask(id, { status: 'inprogress', startedAt })
        setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
      } catch (err) {
        setMessage(String(err))
      }
    })()
  }

  const handleFinish = (id: string) => {
    const finishTime = Date.now()
    ;(async () => {
      const task = tasks.find((t) => t.id === id)
      if (!task) return
      const elapsed = task.startedAt ? finishTime - task.startedAt : 0
      const payload = {
        status: 'done' as const,
        timeMs: task.timeMs + elapsed,
        startedAt: null,
      }
      try {
        const updated = await updateTask(id, payload)
        setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
      } catch (err) {
        setMessage(String(err))
      }
    })()
  }

  const handleDelete = (id: string) => {
    ;(async () => {
      try {
        await deleteTask(id)
        setTasks((prev) => prev.filter((task) => task.id !== id))
      } catch (err) {
        setMessage(String(err))
      }
    })()
  }

  const handleEdit = (id: string, newTitle: string) => {
    const task = tasks.find((t) => t.id === id)
    if (!task) return
    if (task.status === 'inprogress') {
      setMessage('No se puede editar el título mientras la tarea está en progreso.')
      return
    }

    ;(async () => {
      try {
        const updated = await updateTask(id, { title: newTitle })
        setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
      } catch (err) {
        setMessage(String(err))
      }
    })()
  }

  const getTimeLabel = (task: Task) => {
    const elapsed =
      task.status === 'inprogress' && task.startedAt
        ? now - task.startedAt
        : 0

    return formatDuration(task.timeMs + elapsed)
  }

  if (!isMounted) {
    return null
  }

  return (
    <div className="app">
      <Header />
      <TaskForm onCreate={handleCreate} />
      {message ? (
        <div className="message" role="status" aria-live="polite">
          {message}
        </div>
      ) : null}
      {tasks.length ? (
          <TaskList
            tasks={tasks}
            getTimeLabel={getTimeLabel}
            onStart={handleStart}
            onFinish={handleFinish}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
      ) : (
        <EmptyState />
      )}
    </div>
  )
}



