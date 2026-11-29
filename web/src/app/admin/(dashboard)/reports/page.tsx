'use client';

import React from 'react';
import { AdminAlert } from '@/shared/ui/admin';
import { useAdminReports, PeriodFilter } from './useAdminReports';
import ReportsKpiGrid from './ReportsKpiGrid';
import ReportsStatusDistribution from './ReportsStatusDistribution';
import ReportsProductRanking from './ReportsProductRanking';
import styles from './reports.module.css';

export default function AdminReportsPage() {
  const {
    loading,
    error,
    reload,
    periodFilter,
    setPeriodFilter,
    onlyActiveFilter,
    setOnlyActiveFilter,
    productSortMode,
    setProductSortMode,
    kpis,
    statusDistribution,
    productRanking,
    exportReportCsv,
    subtitleSummary,
  } = useAdminReports();

  return (
    <div className={styles.pageWrapper}>
      {/* Cabecera de Reportes y Estadísticas */}
      <header className={styles.headerCard}>
        <div>
          <div className={styles.headerTitleRow}>
            <h1 className={styles.headerTitle}>Reportes y Estadísticas</h1>
            <span className={styles.realtimeBadge}>
              <span className={styles.realtimeDot} aria-hidden="true" />
              Tiempo Real
            </span>
          </div>
          <p className={styles.headerSubtitle}>{subtitleSummary}</p>
        </div>

        <div className={styles.headerControlsCol}>
          <div className={styles.controlsTopRow}>
            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value as PeriodFilter)}
              className={styles.periodSelect}
              aria-label="Seleccionar período de análisis"
            >
              <option value="30d">📅 Últimos 30 días</option>
              <option value="7d">📅 Últimos 7 días</option>
              <option value="all">📅 Histórico completo</option>
            </select>

            <button
              type="button"
              onClick={() => setOnlyActiveFilter((prev) => !prev)}
              className={`${styles.filterBtn} ${onlyActiveFilter ? styles.filterBtnActive : ''}`}
              title="Alternar entre todas las solicitudes o únicamente las activas"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="4" y1="21" x2="4" y2="14" />
                <line x1="4" y1="10" x2="4" y2="3" />
                <line x1="12" y1="21" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12" y2="3" />
                <line x1="20" y1="21" x2="20" y2="16" />
                <line x1="20" y1="12" x2="20" y2="3" />
                <line x1="1" y1="14" x2="7" y2="14" />
                <line x1="9" y1="8" x2="15" y2="8" />
                <line x1="17" y1="16" x2="23" y2="16" />
              </svg>
              {onlyActiveFilter ? 'Solo Activas' : 'Filtrar'}
            </button>

            <button
              type="button"
              onClick={() => void reload()}
              className={styles.iconRefreshBtn}
              title="Actualizar métricas"
              aria-label="Actualizar métricas"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                <polyline points="23 4 23 10 17 10" />
                <polyline points="1 20 1 14 7 14" />
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
              </svg>
            </button>
          </div>

          <button
            type="button"
            onClick={exportReportCsv}
            className={styles.exportCsvBtn}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Exportar CSV
          </button>
        </div>
      </header>

      {error && <AdminAlert variant="danger">⚠️ {error}</AdminAlert>}

      {/* 4 Tarjetas KPI Superiores */}
      <ReportsKpiGrid kpis={kpis} loading={loading} />

      {/* Módulos 1 y 2 en Grilla */}
      <div className={styles.modulesGrid}>
        <ReportsStatusDistribution
          distribution={statusDistribution}
          totalOrdersCount={kpis.totalOrdersCount}
          inProcessOrdersCount={kpis.inProcessOrdersCount}
          loading={loading}
        />

        <ReportsProductRanking
          products={productRanking}
          sortMode={productSortMode}
          onSortModeChange={setProductSortMode}
          loading={loading}
        />
      </div>
    </div>
  );
}
