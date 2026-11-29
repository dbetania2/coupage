'use client';

import React from 'react';
import Link from 'next/link';
import { formatMoney } from '@/features/orders/useOrders';
import { AggregatedProductReport, ProductSortMode } from './useAdminReports';
import styles from './reports.module.css';

interface ReportsProductRankingProps {
  products: AggregatedProductReport[];
  sortMode: ProductSortMode;
  onSortModeChange: (mode: ProductSortMode) => void;
  loading: boolean;
}

function renderCategoryIcon(productName: string) {
  const lower = productName.toLowerCase();
  if (lower.includes('queso') || lower.includes('brie') || lower.includes('manchego')) {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M3 14h18v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z" />
        <path d="M3 14l9-9 9 9" />
      </svg>
    );
  }
  if (lower.includes('caja')) {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    );
  }
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
      <path d="M8 22h8M12 15v7M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5z" />
    </svg>
  );
}

export default function ReportsProductRanking({
  products,
  sortMode,
  onSortModeChange,
  loading,
}: ReportsProductRankingProps) {
  return (
    <section className={styles.moduleCard} aria-labelledby="mod-products-title">
      <header className={styles.moduleHeader}>
        <div>
          <span className={styles.moduleEyebrow}>Módulo 2</span>
          <h2 id="mod-products-title" className={styles.moduleTitle}>
            Productos Solicitados en Pedidos Activos
          </h2>
          <p className={styles.moduleSubtitle}>
            Ranking detallado por volumen y facturación acumulada
          </p>
        </div>

        <div className={styles.segmentedToggle} role="tablist" aria-label="Ordenar productos por">
          <button
            type="button"
            role="tab"
            aria-selected={sortMode === 'amount'}
            onClick={() => onSortModeChange('amount')}
            className={`${styles.segmentedBtn} ${
              sortMode === 'amount' ? styles.segmentedBtnActive : ''
            }`}
          >
            Por Monto
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={sortMode === 'units'}
            onClick={() => onSortModeChange('units')}
            className={`${styles.segmentedBtn} ${
              sortMode === 'units' ? styles.segmentedBtnActive : ''
            }`}
          >
            Por Unidades
          </button>
        </div>
      </header>

      {loading ? (
        <p className="text-muted text-sm">Calculando ranking de productos...</p>
      ) : products.length === 0 ? (
        <p className="text-muted text-sm">
          No hay productos solicitados en pedidos activos para el filtro seleccionado.
        </p>
      ) : (
        <div className={styles.productCardsStack}>
          {products.map((prod) => {
            const hasMultipleBatches = prod.batches.length > 1;
            const unitLabel =
              prod.totalUnits === 1
                ? '1 u. solicitada'
                : `${prod.totalUnits} u. acumuladas`;

            return (
              <article key={`${prod.productId}-${prod.productName}`} className={styles.productRankCard}>
                <div className={styles.productRankTop}>
                  <div className={styles.productRankInfo}>
                    <span
                      className={`${styles.productIconBox} ${
                        styles[`prodTone_${prod.accentTone}`]
                      }`}
                      aria-hidden="true"
                    >
                      {renderCategoryIcon(prod.productName)}
                    </span>
                    <div>
                      <h3 className={styles.productRankTitle}>{prod.productName}</h3>
                      <p className={styles.productRankSub}>{prod.subtitle}</p>
                    </div>
                  </div>

                  <div className={styles.productRankMetrics}>
                    <strong className={styles.productRankAmount}>
                      {formatMoney(prod.totalRevenue)}
                    </strong>
                    <span className={styles.productRankUnits}>{unitLabel}</span>
                  </div>
                </div>

                {/* Desglose de partidas si el producto fue pedido en varias órdenes */}
                {hasMultipleBatches && (
                  <div className={styles.batchesBreakdownBox}>
                    {prod.batches.slice(0, 2).map((b, bIdx) => (
                      <div key={`${b.orderNumber}-${bIdx}`} className={styles.batchItem}>
                        <span>
                          Pedido {b.orderNumber} ({b.quantity} u.):
                        </span>
                        <strong>{formatMoney(b.subtotal)}</strong>
                      </div>
                    ))}
                  </div>
                )}

                {/* Barra de participación sobre el monto activo */}
                <div className={styles.productShareTrack}>
                  <div
                    className={`${styles.productShareFill} ${
                      styles[`barTone_${prod.accentTone}`]
                    }`}
                    style={{ width: `${Math.max(4, prod.shareOfRevenuePct)}%` }}
                  />
                </div>

                <div className={styles.productShareCaptionRow}>
                  <span>Representa el {prod.shareOfRevenuePct}% del monto activo</span>
                  <span>
                    {prod.ordersCount} {prod.ordersCount === 1 ? 'pedido' : 'pedidos'}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <footer className={styles.moduleFooter}>
        <Link href="/admin/products" className={styles.catalogFooterLink}>
          Ver catálogo completo →
        </Link>
      </footer>
    </section>
  );
}

