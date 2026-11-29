'use client';

import {
  AiChatMessage,
  MarkdownTableBlock,
  parseMarkdownBlocks,
} from '@/features/ai/useAiAssistant';
import React from 'react';
import { PromptCategory, QuickActionPrompt } from './AssistantQuickPrompts';
import styles from './assistant.module.css';

function exportTableToCsv(table: MarkdownTableBlock, filename = 'reporte-asistente.csv') {
  const escapeCsvCell = (cell: string) => `"${String(cell || '').replace(/"/g, '""')}"`;
  const lines = [
    table.headers.map(escapeCsvCell).join(','),
    ...table.rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

interface AssistantChatMessagesProps {
  messages: AiChatMessage[];
  loading: boolean;
  copiedIndex: number | null;
  onCopyText: (text: string, idx: number) => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  activeCategory: PromptCategory;
  onSelectCategory: (cat: PromptCategory) => void;
  visibleActions: QuickActionPrompt[];
  onSendMessage: (prompt: string) => void;
}

export default function AssistantChatMessages({
  messages,
  loading,
  copiedIndex,
  onCopyText,
  messagesEndRef,
  activeCategory,
  onSelectCategory,
  visibleActions,
  onSendMessage,
}: AssistantChatMessagesProps) {
  return (
    <div className={styles.messagesViewport}>
      {messages.length === 0 ? (
        <div className={styles.welcomeCenterState}>
          <strong className={styles.welcomeTitle}>Asistente listo para tu turno operativo</strong>
          <p className={styles.welcomeDesc}>
            Seleccioná cualquiera de los reportes frecuentes de abajo, hacé clic en un pedido de la
            columna derecha para analizarlo, o escribí tu consulta abajo.
          </p>

          <div className={styles.welcomeTabsRow} role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'preparacion'}
              onClick={() => onSelectCategory('preparacion')}
              className={`${styles.welcomeTabPill} ${
                activeCategory === 'preparacion' ? styles.welcomeTabPillActive : ''
              }`}
            >
              📦 Armado en Cava
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'estados'}
              onClick={() => onSelectCategory('estados')}
              className={`${styles.welcomeTabPill} ${
                activeCategory === 'estados' ? styles.welcomeTabPillActive : ''
              }`}
            >
              ⏳ Control de Estados
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'catalogo'}
              onClick={() => onSelectCategory('catalogo')}
              className={`${styles.welcomeTabPill} ${
                activeCategory === 'catalogo' ? styles.welcomeTabPillActive : ''
              }`}
            >
              🍷 Demanda y Catálogo
            </button>
          </div>

          <div className={styles.welcomeChipsRow}>
            {visibleActions.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={loading}
                onClick={() => onSendMessage(item.promptText)}
                className={styles.welcomePromptChip}
              >
                <span>{item.title}</span>
                <span className={styles.chipArrow}>→</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        messages.map((msg, idx) => {
          if (msg.role === 'user') {
            return (
              <article key={`msg-${idx}`} className={styles.userBubble}>
                {msg.content}
              </article>
            );
          }

          const blocks = parseMarkdownBlocks(msg.content);
          const traces = msg.toolTraces && msg.toolTraces.length > 0 ? msg.toolTraces : [];
          const firstTable = blocks.find((b): b is MarkdownTableBlock => b.type === 'table');

          return (
            <article key={`msg-${idx}`} className={styles.assistantBubble}>
              <div className={styles.bubbleHeader}>
                <div className={styles.inlineRow}>
                  <strong className={styles.bubbleAuthor}>Asistente Operativo</strong>
                  {traces.length > 0 && (
                    <span className={`${styles.statusPill} ${styles.statusInfo}`}>
                      ✓ Datos en vivo verificados
                    </span>
                  )}
                </div>

                <div className={styles.bubbleActions}>
                  <button
                    type="button"
                    className={styles.actionMiniBtn}
                    onClick={() => onCopyText(msg.content, idx)}
                  >
                    {copiedIndex === idx ? '✓ Copiado' : '📋 Copiar'}
                  </button>
                  {firstTable && (
                    <button
                      type="button"
                      className={styles.actionMiniBtn}
                      onClick={() =>
                        exportTableToCsv(
                          firstTable,
                          `reporte-cava-${new Date().toISOString().slice(0, 10)}.csv`
                        )
                      }
                    >
                      📥 Descargar CSV
                    </button>
                  )}
                </div>
              </div>

              {blocks.map((block, bIdx) => {
                if (block.type === 'table') {
                  return (
                    <div key={`blk-${bIdx}`} className="admin-table-card">
                      <div className="admin-table-scroll">
                        <table className="admin-table">
                          <thead>
                            <tr>
                              {block.headers.map((h, hIdx) => (
                                <th key={`th-${hIdx}`}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {block.rows.map((row, rIdx) => (
                              <tr key={`tr-${rIdx}`}>
                                {row.map((cell, cIdx) => (
                                  <td key={`td-${cIdx}`}>{cell}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={`blk-${bIdx}`} className={styles.textBlock}>
                    {block.text}
                  </div>
                );
              })}
            </article>
          );
        })
      )}

      {loading && (
        <div className={styles.placeholderBanner}>
          ⏳ <strong>Elaborando respuesta...</strong> Consultando datos actualizados del sistema.
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}

