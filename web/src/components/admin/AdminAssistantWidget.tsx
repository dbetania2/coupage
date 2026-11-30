'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAiAssistant, parseMarkdownBlocks } from '@/features/ai/useAiAssistant';
import { QUICK_ACTIONS } from '@/app/admin/(dashboard)/assistant/AssistantQuickPrompts';
import styles from './AdminAssistantWidget.module.css';

const WIDGET_QUICK_ACTIONS = QUICK_ACTIONS.slice(0, 4);

export default function AdminAssistantWidget() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [inputQuery, setInputQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const drawerEndRef = useRef<HTMLDivElement | null>(null);

  const {
    sessions,
    activeSessionId,
    messages,
    loading,
    error,
    sendMessage,
    startNewSession,
  } = useAiAssistant();

  const activeTitle = useMemo(() => {
    if (!activeSessionId) return 'Nueva consulta';
    const found = sessions.find((s) => s.id === activeSessionId);
    return found ? found.title : 'Conversación activa';
  }, [activeSessionId, sessions]);

  useEffect(() => {
    if (!isOpen) return;
    drawerEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [isOpen, messages.length, loading]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (pathname === '/admin/assistant') {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim() || loading) return;
    const q = inputQuery;
    setInputQuery('');
    void sendMessage(q);
  };

  return (
    <>
      <div className={styles.topUtilityBar}>
        <span className={styles.topUtilityLabel}>
          Tu Gusto Gourmet · Operaciones en vivo
        </span>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Abrir Asistente Operativo de IA"
          className={styles.fabButton}
        >
          <span className={styles.statusDot} aria-hidden="true" />
          <span>✨ Asistente IA</span>
        </button>
      </div>

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-drawer-title"
          className={styles.backdrop}
        >
          <aside onClick={(e) => e.stopPropagation()} className={styles.drawer}>
            <header className={styles.header}>
              <div>
                <span className={styles.eyebrow}>
                  Asistente Operativo
                </span>
                <h2 id="ai-drawer-title" className={styles.title}>
                  Asistente Operativo de Cava
                </h2>
              </div>

              <div className={styles.headerActions}>
                <Link
                  href="/admin/assistant"
                  onClick={() => setIsOpen(false)}
                  className={styles.headerBtn}
                >
                  Vista Completa ↗
                </Link>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Cerrar asistente IA"
                  className={styles.headerBtn}
                >
                  ✕
                </button>
              </div>
            </header>

            <div className={styles.metaBar}>
              <span className={styles.activeSessionName} title={activeTitle}>
                {activeTitle}
              </span>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    startNewSession();
                    inputRef.current?.focus();
                  }}
                  className={styles.sessionNewBtn}
                >
                  + Nueva consulta
                </button>
              )}
            </div>

            <div className={styles.body}>
              {error && (
                <div role="alert" className="admin-alert admin-alert-danger">
                  ⚠️ {error}
                </div>
              )}

              {messages.length === 0 ? (
                <div className={styles.emptyWelcomeStack}>
                  <div className={styles.assistantCard}>
                    <strong className={styles.assistantTitle}>
                      🤖 Asistente Operativo Listo
                    </strong>
                    <p className={styles.assistantDesc}>
                      Elegí una consulta frecuente o escribí tu pregunta abajo para consultar en vivo los pedidos y el catálogo.
                    </p>
                  </div>

                  <div>
                    <p className={styles.sectionLabel}>
                      Consultas rápidas:
                    </p>
                    <div className={styles.promptList}>
                      {WIDGET_QUICK_ACTIONS.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          disabled={loading}
                          onClick={() => void sendMessage(item.promptText)}
                          className={styles.promptChip}
                        >
                          <span>{item.title}</span>
                          <span className={styles.promptArrow}>→</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg, idx) => {
                  if (msg.role === 'user') {
                    return (
                      <div key={`w-msg-${idx}`} className={styles.userBubble}>
                        <strong>👤 Consulta:</strong>
                        <div className={styles.userContent}>{msg.content}</div>
                      </div>
                    );
                  }

                  const blocks = parseMarkdownBlocks(msg.content);
                  return (
                    <React.Fragment key={`w-msg-${idx}`}>
                      <div className={styles.assistantCard}>
                        <strong className={styles.assistantTitle}>
                          🤖 Respuesta del Asistente:
                        </strong>
                        {blocks.map((b, bIdx) =>
                          b.type === 'table' ? (
                            <div key={`wb-${bIdx}`} className="admin-table-card">
                              <div className="admin-table-scroll">
                                <table className="admin-table">
                                  <thead>
                                    <tr>
                                      {b.headers.map((h, hIdx) => (
                                        <th key={hIdx}>{h}</th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {b.rows.map((r, rIdx) => (
                                      <tr key={rIdx}>
                                        {r.map((c, cIdx) => (
                                          <td key={cIdx}>{c}</td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          ) : (
                            <div key={`wb-${bIdx}`} className={styles.msgText}>
                              {b.text}
                            </div>
                          )
                        )}
                      </div>
                    </React.Fragment>
                  );
                })
              )}

              {loading && (
                <div className={styles.toolTraceBox}>
                  ⏳ Procesando consulta...
                </div>
              )}
              <div ref={drawerEndRef} />
            </div>

            <footer className={styles.footer}>
              <form onSubmit={handleSubmit} className={styles.inputForm}>
                <input
                  ref={inputRef}
                  type="text"
                  value={inputQuery}
                  onChange={(e) => setInputQuery(e.target.value)}
                  disabled={loading}
                  placeholder="Escribí tu pregunta operativa..."
                  className={styles.inputField}
                  aria-label="Escribir consulta rápida para el asistente IA"
                />
                <button type="submit" disabled={loading || !inputQuery.trim()} className={styles.sendBtn}>
                  {loading ? '...' : 'Enviar'}
                </button>
              </form>

              <div className={styles.footerBottomRow}>
                <span>
                  El historial de sesiones se administra desde Vista Completa
                </span>
              </div>
            </footer>
          </aside>
        </div>
      )}
    </>
  );
}
