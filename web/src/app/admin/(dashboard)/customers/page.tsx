'use client';

import React from 'react';
import { getStatusMeta, formatMoney } from '@/features/orders/useOrders';
import {
  formatStoreWhatsappTemplate,
  StoreSettings,
  usePublicStoreSettings,
} from '@/shared/lib/storeSettings';
import { buildWhatsappUrl } from '@/shared/lib/whatsapp';
import { AdminPageHeader, AdminAlert } from '@/shared/ui/admin';
import { useAdminCustomers } from './useAdminCustomers';
import styles from './customers.module.css';

function WhatsappLink({
  phone,
  name,
  lastOrderNumber,
  storeSettings,
}: {
  phone: string;
  name: string;
  lastOrderNumber: string;
  storeSettings: StoreSettings;
}) {
  const message = formatStoreWhatsappTemplate(storeSettings, {
    cliente: name,
    pedido: lastOrderNumber,
  });
  const url = buildWhatsappUrl(phone, message);
  if (!url) return <span className={styles.noPhone}>Sin teléfono</span>;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={styles.whatsappBtn}>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.7-5.2A8.5 8.5 0 1 1 21 11.5z" />
      </svg>
      WhatsApp
    </a>
  );
}

export default function AdminCustomersPage() {
  const storeSettings = usePublicStoreSettings();
  const {
    loading,
    error,
    customers,
    topCustomers,
    filteredCustomers,
    searchTerm,
    setSearchTerm,
    totalSpentAll,
  } = useAdminCustomers();

  const repeatCustomers = customers.filter((c) => c.ordersCount > 1).length;

  return (
    <div className={styles.pageWrapper}>
      <AdminPageHeader
        eyebrow="Directorio de Solicitantes"
        title="Clientes y Datos de Contacto"
        subtitle="Compradores registrados en las solicitudes de pedido y su volumen de compra."
      />

      {error && <AdminAlert variant="danger">⚠️ {error}</AdminAlert>}

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Clientes únicos</span>
          <span className={styles.summaryValue}>{loading ? '…' : customers.length}</span>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Clientes recurrentes</span>
          <span className={styles.summaryValue}>{loading ? '…' : repeatCustomers}</span>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Monto total comprado</span>
          <span className={styles.summaryValue}>{loading ? '…' : formatMoney(totalSpentAll)}</span>
        </div>
      </div>

      <section className={styles.topCard} aria-labelledby="top-customers-title">
        <div>
          <h2 id="top-customers-title" className={styles.topTitle}>Top 5 clientes por volumen de compra</h2>
          <p className={styles.topSubtitle}>No se cuentan los pedidos cancelados ni rechazados.</p>
        </div>

        {topCustomers.length === 0 ? (
          <p className="text-muted text-sm">Todavía no hay clientes registrados.</p>
        ) : (
          <div className={styles.topList}>
            {topCustomers.map((c, idx) => (
              <div key={c.key} className={styles.topRow}>
                <div className={styles.topRowLeft}>
                  <span className={styles.rankBadge}>{idx + 1}</span>
                  <div>
                    <p className={styles.topName}>{c.name}</p>
                    <p className={styles.topMeta}>
                      {c.ordersCount} {c.ordersCount === 1 ? 'pedido' : 'pedidos'} · {c.phone || 'Sin teléfono'}
                    </p>
                  </div>
                </div>
                <div className={styles.topRowRight}>
                  <strong className={styles.topAmount}>{formatMoney(c.totalSpent)}</strong>
                  <WhatsappLink
                    phone={c.phone}
                    name={c.name}
                    lastOrderNumber={c.lastOrderNumber}
                    storeSettings={storeSettings}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className={styles.searchRow}>
        <input
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar por nombre, correo o teléfono..."
          className={styles.searchInput}
          aria-label="Buscar clientes"
        />
        <span className={styles.countText}>
          Mostrando {filteredCustomers.length} de {customers.length} clientes
        </span>
      </div>

      <div className="admin-table-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Comprador</th>
              <th>Contacto</th>
              <th>Dirección / Notas de Entrega</th>
              <th>Pedidos</th>
              <th>Monto Acumulado</th>
              <th>Última Solicitud</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="table-empty-cell">Cargando clientes...</td>
              </tr>
            ) : filteredCustomers.length === 0 ? (
              <tr>
                <td colSpan={6} className="table-empty-cell">No se encontraron clientes.</td>
              </tr>
            ) : (
              filteredCustomers.map((c) => {
                const meta = getStatusMeta(c.lastStatus);
                return (
                  <tr key={c.key}>
                    <td><strong>{c.name}</strong></td>
                    <td>
                      <div>{c.email}</div>
                      <div className="cell-subtitle">{c.phone || '-'}</div>
                      {c.phone && (
                        <WhatsappLink
                          phone={c.phone}
                          name={c.name}
                          lastOrderNumber={c.lastOrderNumber}
                          storeSettings={storeSettings}
                        />
                      )}
                    </td>
                    <td>{c.address}</td>
                    <td><strong>{c.ordersCount}</strong></td>
                    <td className="text-strong">{formatMoney(c.totalSpent)}</td>
                    <td>
                      <span className={`badge-status ${meta.className}`}>
                        {meta.icon} {c.lastOrderNumber} · {c.lastStatus}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
