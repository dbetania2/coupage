'use client';

import React from 'react';
import { formatMoney } from '@/features/orders/useOrders';
import { ReportsKpiMetrics } from './useAdminReports';
import styles from './reports.module.css';

interface ReportsKpiGridProps {
  kpis: ReportsKpiMetrics;
  loading: boolean;
}

export default function ReportsKpiGrid({ kpis, loading }: ReportsKpiGridProps) {
  return (
    <div className={styles.kpiGrid}>
      {/* KPI 1: Monto Activo */}
      <article className={styles.kpiCard}>
        <div className={styles.kpiHeader}>
          <span className={styles.kpiLabel}>Monto Activo</span>
          <span className={`${styles.kpiIconBox} ${styles.iconToneAmber}`} aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="6" width="20" height="12" rx="2" />
              <circle cx="12" cy="12" r="2" />
              <path d="M6 12h.01M18 12h.01" />
            </svg>
          </span>
        </div>

        <div className={styles.kpiValue}>
          {loading ? '…' : formatMoney(kpis.activeRevenue)}
        </div>

        <div className={styles.kpiFooterRow}>
          <span className={`${styles.trendPill} ${styles.trendUp}`}>
            ↑ Activo
          </span>
          <span className={styles.kpiSubtext}>
            {kpis.pendingRevenue > 0
              ? `${formatMoney(kpis.pendingRevenue)} por confirmar`
              : 'Sin saldo pendiente'}
          </span>
        </div>
      </article>

      {/* KPI 2: Solicitudes Totales */}
      <article className={styles.kpiCard}>
        <div className={styles.kpiHeader}>
          <span className={styles.kpiLabel}>Solicitudes Totales</span>
          <span className={`${styles.kpiIconBox} ${styles.iconToneBlue}`} aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="8" y1="13" x2="16" y2="13" />
              <line x1="8" y1="17" x2="16" y2="17" />
            </svg>
          </span>
        </div>

        <div className={styles.kpiValue}>
          {loading ? '…' : `${kpis.activeOrdersCount} activas`}
        </div>

        <div className={styles.kpiProgressWrap}>
          <div className={styles.kpiProgressBar}>
            <div
              className={styles.kpiProgressFill}
              style={{ width: `${Math.max(8, kpis.activeCycleLoadPct)}%` }}
            />
          </div>
          <span className={styles.kpiSubtext}>
            {kpis.activeCycleLoadPct}% de la carga del ciclo ({kpis.totalOrdersCount} registradas)
          </span>
        </div>
      </article>

      {/* KPI 3: Ticket Promedio */}
      <article className={styles.kpiCard}>
        <div className={styles.kpiHeader}>
          <span className={styles.kpiLabel}>Ticket Promedio</span>
          <span className={`${styles.kpiIconBox} ${styles.iconTonePurple}`} aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
              <polyline points="17 6 23 6 23 12" />
            </svg>
          </span>
        </div>

        <div className={styles.kpiValue}>
          {loading ? '…' : formatMoney(kpis.averageTicket)}
        </div>

        <div className={styles.kpiFooterRow}>
          <span className={`${styles.trendPill} ${styles.trendInfo}`}>
            ↗ Promedio
          </span>
          <span className={styles.kpiSubtext}>
            Media de {kpis.averageUnitsPerOrder} u. / pedido
          </span>
        </div>
      </article>
    </div>
  );
}

