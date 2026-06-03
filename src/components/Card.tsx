import { PlayIcon, StopIcon, TrashIcon } from './icons'
import type { TaskStatus } from '../types'
import { useState } from 'react'

interface CardProps {
  title: string
  status: TaskStatus
  time: string
  onStart: () => void
  onFinish: () => void
  onDelete: () => void
  onEdit: (newTitle: string) => void
}

const statusLabels: Record<TaskStatus, string> = {
  pending: 'Pending',
  inprogress: 'In Progress',
  done: 'Done',
}

const Card = ({ title, status, time, onStart, onFinish, onDelete, onEdit }: CardProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(title)

  const startEdit = () => {
    if (status === 'inprogress') return
    setDraft(title)
    setIsEditing(true)
  }

  const saveEdit = () => {
    const newTitle = draft.trim()
    if (!newTitle) return
    onEdit(newTitle)
    setIsEditing(false)
  }

  return (
    <article className={`card card--${status}`}>
      <div className="card__header">
        <div>
          {isEditing ? (
            <input
              className="card__title"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          ) : (
            <h3 className="card__title">{title}</h3>
          )}
          <span className={`status status--${status}`}>{statusLabels[status]}</span>
        </div>
        <div className="card__time">{time}</div>
      </div>
      <div className="card__actions">
        {status === 'pending' ? (
          <button className="button" type="button" onClick={onStart}>
            <PlayIcon className="icon" />
            Iniciar
          </button>
        ) : null}
        {status === 'inprogress' ? (
          <button className="button" type="button" onClick={onFinish}>
            <StopIcon className="icon" />
            Finalizar
          </button>
        ) : null}

        {isEditing ? (
          <>
            <button className="button" type="button" onClick={saveEdit}>
              Guardar
            </button>
            <button className="button button--ghost" type="button" onClick={() => setIsEditing(false)}>
              Cancelar
            </button>
          </>
        ) : (
          <>
            <button
              className="button button--ghost"
              type="button"
              onClick={startEdit}
              disabled={status === 'inprogress'}
              title={status === 'inprogress' ? 'No se puede editar mientras está en progreso' : 'Editar título'}
            >
              Editar
            </button>
            <button
              className="button button--ghost"
              type="button"
              onClick={onDelete}
            >
              <TrashIcon className="icon" />
              Eliminar
            </button>
          </>
        )}
      </div>
    </article>
  )
}

export default Card

