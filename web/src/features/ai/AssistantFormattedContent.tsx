'use client';

import React from 'react';
import { getStatusMeta, ORDER_STATUSES, OrderStatus } from '@/features/orders/useOrders';
import { MarkdownBlock } from './useAiAssistant';
import styles from './AssistantFormattedContent.module.css';

const STATUS_SET = new Set<string>(ORDER_STATUSES);

function renderStatusBadgeIfMatch(rawText: string): React.ReactNode | null {
  const clean = rawText.replace(/\*\*/g, '').replace(/`/g, '').trim().toUpperCase();
  if (!STATUS_SET.has(clean)) return null;
  const meta = getStatusMeta(clean as OrderStatus);
  return (
    <span className={`badge-status ${meta.className}`}>
      {meta.icon} {clean}
    </span>
  );
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens
    .filter((part) => part.length > 0)
    .map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        const inner = part.slice(2, -2);
        const badge = renderStatusBadgeIfMatch(inner);
        if (badge) return <React.Fragment key={idx}>{badge}</React.Fragment>;
        return <strong key={idx}>{inner}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        const inner = part.slice(1, -1);
        const badge = renderStatusBadgeIfMatch(inner);
        if (badge) return <React.Fragment key={idx}>{badge}</React.Fragment>;
        return (
          <code key={idx} className={styles.inlineCode}>
            {inner}
          </code>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
}

function renderBulletLine(rawLine: string, key: string) {
  const cleanLine = rawLine.replace(/^[-*•]\s+/, '').trim();
  const kvMatch = cleanLine.match(/^\*\*([^*]+):\*\*\s*(.+)$/);
  if (kvMatch) {
    const label = kvMatch[1].trim();
    const value = kvMatch[2].trim();
    const statusBadge = renderStatusBadgeIfMatch(value);
    return (
      <li key={key} className={styles.bulletItem}>
        <span className={styles.bulletDot} aria-hidden="true">•</span>
        <strong>{label}:</strong>
        {statusBadge || <span>{renderInlineFormatting(value)}</span>}
      </li>
    );
  }

  return (
    <li key={key} className={styles.bulletItem}>
      <span className={styles.bulletDot} aria-hidden="true">•</span>
      <span>{renderInlineFormatting(cleanLine)}</span>
    </li>
  );
}

function renderTextSegment(text: string, blockKey: string) {
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  let pendingBullets: string[] = [];

  const flushBullets = (suffix: number) => {
    if (pendingBullets.length === 0) return;
    elements.push(
      <ul key={`${blockKey}-ul-${suffix}`} className={styles.bulletCard}>
        {pendingBullets.map((b, bIdx) => renderBulletLine(b, `${blockKey}-li-${suffix}-${bIdx}`))}
      </ul>
    );
    pendingBullets = [];
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushBullets(idx);
      return;
    }

    if (/^#{1,4}\s+/.test(trimmed)) {
      flushBullets(idx);
      const headingText = trimmed.replace(/^#{1,4}\s+/, '').replace(/\*\*/g, '').trim();
      elements.push(
        <h4 key={`${blockKey}-h-${idx}`} className={styles.heading}>
          {headingText}
        </h4>
      );
      return;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      pendingBullets.push(trimmed);
      return;
    }

    flushBullets(idx);
    elements.push(
      <p key={`${blockKey}-p-${idx}`} className={styles.paragraph}>
        {renderInlineFormatting(trimmed)}
      </p>
    );
  });

  flushBullets(lines.length);
  return elements;
}

interface AssistantFormattedContentProps {
  blocks: MarkdownBlock[];
}

export default function AssistantFormattedContent({ blocks }: AssistantFormattedContentProps) {
  return (
    <div className={styles.contentStack}>
      {blocks.map((block, bIdx) => {
        if (block.type === 'table') {
          return (
            <div key={`blk-${bIdx}`} className="admin-table-card">
              <div className="admin-table-scroll">
                <table className="admin-table">
                  <thead>
                    <tr>
                      {block.headers.map((h, hIdx) => (
                        <th key={`th-${hIdx}`}>{h.replace(/\*\*/g, '')}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rIdx) => (
                      <tr key={`tr-${rIdx}`}>
                        {row.map((cell, cIdx) => {
                          const badge = renderStatusBadgeIfMatch(cell);
                          return (
                            <td key={`td-${cIdx}`}>
                              {badge || renderInlineFormatting(cell)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }

        return (
          <React.Fragment key={`blk-${bIdx}`}>
            {renderTextSegment(block.text, `txt-${bIdx}`)}
          </React.Fragment>
        );
      })}
    </div>
  );
}

