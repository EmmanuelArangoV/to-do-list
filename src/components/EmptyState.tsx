import { Chip } from "@heroui/react";

const EmptyState = () => (
  <div className="empty-state">
    <div style={{ marginBottom: '16px' }}>
      <Chip color="default" variant="soft">HeroUI</Chip>
    </div>
    <h2>No hay tareas</h2>
    <p>No hay tareas. Crea una para empezar.</p>
  </div>
)

export default EmptyState

