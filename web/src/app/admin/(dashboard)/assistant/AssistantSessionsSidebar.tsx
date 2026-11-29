'use client';

import { AiEngineStatus, AiSessionSummary } from '@/features/ai/useAiAssistant';
import styles from './assistant.module.css';

interface AssistantSessionsSidebarProps {
  sessions: AiSessionSummary[];
  filteredSessions: AiSessionSummary[];
  activeSessionId: string | null;
  sessionSearch: string;
  onSessionSearchChange: (val: string) => void;
  messagesCount: number;
  isMounted: boolean;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onStartNewSession: () => void;
  engineStatus: AiEngineStatus | null;
}

export default function AssistantSessionsSidebar({
  filteredSessions,
  activeSessionId,
  sessionSearch,
  onSessionSearchChange,
  messagesCount,
  isMounted,
  onSelectSession,
  onDeleteSession,
  onStartNewSession,
  engineStatus,
}: AssistantSessionsSidebarProps) {
  return (
    <aside className={styles.colSessions} aria-label="Historial de conversaciones">
      <section className={`${styles.card} ${styles.sessionsMainCard}`}>
        <button
          type="button"
          onClick={onStartNewSession}
          className={`${styles.btnSecondary} ${styles.fullWidth}`}
        >
          + Nueva Conversación
        </button>

        <input
          type="search"
          value={sessionSearch}
          onChange={(e) => onSessionSearchChange(e.target.value)}
          placeholder="Buscar conversación anterior..."
          className={styles.searchBox}
          aria-label="Buscar conversación por título"
        />

        {messagesCount >= 12 && (
          <div role="status" className="admin-alert admin-alert-warning admin-alert-compact">
            💡 Esta sesión tiene {messagesCount} mensajes. Si cambiás de turno o tarea, te sugerimos
            abrir una <strong>Nueva Conversación</strong> para mantener respuestas ágiles.
          </div>
        )}

        <div className={styles.sessionList}>
          {filteredSessions.length === 0 ? (
            <div className={styles.emptySessionsState}>
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={styles.emptySessionsIcon}
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <p className={styles.emptyText}>
                {sessionSearch
                  ? 'No se encontraron conversaciones'
                  : 'No hay conversaciones guardadas'}
              </p>
            </div>
          ) : (
            filteredSessions.map((sess) => (
              <div
                key={sess.id}
                className={`${styles.sessionCard} ${
                  activeSessionId === sess.id ? styles.sessionCardActive : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectSession(sess.id)}
                  className={styles.sessionSelectBtn}
                >
                  <span className={styles.sessionTitle}>{sess.title}</span>
                  <span className={styles.sessionMeta}>
                    {sess.messagesCount} mensajes ·{' '}
                    {isMounted && sess.updatedAt
                      ? new Date(sess.updatedAt).toLocaleTimeString('es-AR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Reciente'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(sess.id);
                  }}
                  title="Eliminar conversación"
                  aria-label={`Eliminar ${sess.title}`}
                  className={styles.sessionDeleteBtn}
                >
                  ✕
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Capacidad y Estado del Servicio */}
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Capacidad Operativa</h2>

        <div className={styles.capacityList}>
          <div className={styles.capacityRow}>
            <span>Consultas disponibles / min:</span>
            <strong>
              {engineStatus?.rateLimit
                ? `${engineStatus.rateLimit.remainingInWindow} de ${engineStatus.rateLimit.maxPerMinute}`
                : '12 de 12'}
            </strong>
          </div>
          <div className={styles.capacityRow}>
            <span>Capacidad del turno:</span>
            <strong>{100 - (engineStatus?.quota.percentage || 0)}% libre</strong>
          </div>
          <div className={styles.quotaMeter}>
            <div
              className={styles.quotaFill}
              style={{ width: `${Math.max(3, engineStatus?.quota.percentage || 2)}%` }}
            />
          </div>
        </div>
      </section>
    </aside>
  );
}

