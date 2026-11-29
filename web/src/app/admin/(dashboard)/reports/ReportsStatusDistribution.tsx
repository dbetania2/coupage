'use client';

import React from 'react';
import { StatusDistributionItem } from './useAdminReports';
import styles from './reports.module.css';

interface ReportsStatusDistributionProps {
  distribution: StatusDistributionItem[];
  totalOrdersCount: number;
  inProcessOrdersCount: number;
  loading: boolean;
}

function renderStatusSvgIcon(status: string) {
  switch (status) {
    case 'PENDIENTE':
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M5 22h14M5 2h14M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
        </svg>
      );
    case 'CONFIRMADO':
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    case 'PREPARADO':
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
      );
    case 'ENTREGADO':
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
          <rect x="1" y="3" width="15" height="13" />
          <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
          <circle cx="5.5" cy="18.5" r="2.5" />
          <circle cx="18.5" cy="18.5" r="2.5" />
        </svg>
      );
    case 'CANCELADO':
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
          <circle cx="12" cy="12" r="10" />
          <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
        </svg>
      );
    default:
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      );
  }
}

export default function ReportsStatusDistribution({
  distribution,
  totalOrdersCount,
  inProcessOrdersCount,
  loading,
}: ReportsStatusDistributionProps) {
  // Construcción pura de los segmentos del gráfico de anillo SVG
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const nonZeroItems = distribution.filter((d) => d.count > 0);

  const donutSegments = nonZeroItems.map((item, idx) => {
    const previousFraction = nonZeroItems
      .slice(0, idx)
      .reduce((acc, prev) => acc + (totalOrdersCount > 0 ? prev.count / totalOrdersCount : 0), 0);
    const fraction = totalOrdersCount > 0 ? item.count / totalOrdersCount : 0;
    const strokeDasharray = `${fraction * circumference} ${circumference}`;
    const strokeDashoffset = -previousFraction * circumference;
    return {
      status: item.status,
      colorHex: item.colorHex,
      strokeDasharray,
      strokeDashoffset,
    };
  });

  const activeShareText =
    totalOrdersCount > 0
      ? `Cada solicitud computa aproximadamente ${Math.round(100 / totalOrdersCount)}% del volumen actual.`
      : 'Sin solicitudes registradas en el período seleccionado.';

  return (
    <section className={styles.moduleCard} aria-labelledby="mod-distribution-title">
      <header className={styles.moduleHeader}>
        <div>
          <span className={styles.moduleEyebrow}>Módulo 1</span>
          <h2 id="mod-distribution-title" className={styles.moduleTitle}>
            Distribución por Estado
          </h2>
        </div>
        <span className={styles.countPill}>
          {totalOrdersCount} {totalOrdersCount === 1 ? 'solicitud' : 'solicitudes'}
        </span>
      </header>

      {/* Resumen superior con Gráfico de Anillo (Donut) + Flujo Activo */}
      <div className={styles.donutSummaryRow}>
        <div className={styles.donutContainer}>
          <svg viewBox="0 0 112 112" className={styles.donutSvg} aria-hidden="true">
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke="#e4e4e7"
              strokeWidth="15"
            />
            {donutSegments.map((seg) => (
              <circle
                key={seg.status}
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke={seg.colorHex}
                strokeWidth="15"
                strokeDasharray={seg.strokeDasharray}
                strokeDashoffset={seg.strokeDashoffset}
                transform="rotate(-90 56 56)"
              />
            ))}
          </svg>
          <div className={styles.donutCenterLabel}>
            <strong className={styles.donutTotalValue}>
              {loading ? '…' : totalOrdersCount}
            </strong>
            <span className={styles.donutTotalCaption}>TOTAL</span>
          </div>
        </div>

        <div className={styles.flowSummaryCol}>
          <div className={styles.flowSummaryHead}>
            <span className={styles.flowSummaryLabel}>Flujo Activo</span>
            <strong className={styles.flowSummaryStrong}>
              {inProcessOrdersCount} en proceso
            </strong>
          </div>

          <div className={styles.multiSegmentBar} aria-hidden="true">
            {nonZeroItems.map((item) => (
              <div
                key={`seg-${item.status}`}
                className={styles.multiSegmentPiece}
                style={{
                  width: `${Math.max(10, item.percentage)}%`,
                  backgroundColor: item.colorHex,
                }}
              />
            ))}
          </div>

          <p className={styles.flowSummaryDesc}>{activeShareText}</p>
        </div>
      </div>

      {/* Lista de Estados con Píldoras Semánticas */}
      <div className={styles.statusRowsStack}>
        {distribution.map((item) => (
          <div
            key={item.status}
            className={`${styles.statusDistRow} ${styles[`rowTone_${item.toneClass}`]}`}
          >
            <div className={styles.statusDistLeft}>
              <span className={`${styles.statusDistIcon} ${styles[`iconBadge_${item.toneClass}`]}`}>
                {renderStatusSvgIcon(item.status)}
              </span>
              <span className={styles.statusDistName}>{item.label}</span>
            </div>

            <div className={styles.statusDistRight}>
              <strong className={styles.statusDistCount}>
                {item.count} {item.count === 1 ? 'solicitud' : 'solicitudes'}
              </strong>
              <span className={`${styles.statusDistPct} ${styles[`pctBadge_${item.toneClass}`]}`}>
                {item.percentage}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
