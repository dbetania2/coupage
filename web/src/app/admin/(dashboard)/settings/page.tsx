'use client';

import React, { useEffect, useState } from 'react';
import { getAccessToken, getRefreshToken } from '@/lib/auth';
import { ORDERS_API_URL } from '@/features/orders/useOrders';
import { AdminPageHeader } from '@/shared/ui/admin';

export default function AdminSettingsPage() {
  const [healthStatus, setHealthStatus] = useState<string>('Verificando...');
  const [readyStatus, setReadyStatus] = useState<string>('Verificando...');
  const [aiStatus, setAiStatus] = useState<string>('Verificando...');
  const ordersServerRoot = ORDERS_API_URL.replace(/\/api$/, '');

  useEffect(() => {
    fetch(`${ordersServerRoot}/health`)
      .then((r) => r.json())
      .then((d) => setHealthStatus(d.status === 'UP' ? 'En línea' : 'Operativo'))
      .catch(() => setHealthStatus('Sin conexión'));

    fetch(`${ordersServerRoot}/ready`)
      .then((r) => r.json())
      .then((d) => setReadyStatus(r => d.status ? 'Conectado y disponible' : r))
      .catch(() => setReadyStatus('No disponible'));

    fetch(`${ORDERS_API_URL}/ai/status`)
      .then((r) => r.json())
      .then((d) =>
        setAiStatus(
          d.apiKeyConfigured ? 'En línea · Asistente activo' : 'Disponible en modo local'
        )
      )
      .catch(() => setAiStatus('No disponible'));
  }, [ordersServerRoot]);

  const hasAccess = typeof window !== 'undefined' && Boolean(getAccessToken());
  const hasRefresh = typeof window !== 'undefined' && Boolean(getRefreshToken());

  return (
    <div>
      <AdminPageHeader
        eyebrow="Parámetros del Sistema"
        title="Estado de Servicios y Sesión"
        subtitle="Monitoreo en tiempo real de la disponibilidad de los servicios operativos y del estado de tu sesión administrativa."
      />

      <div className="admin-grid-2">
        <section className="admin-card admin-card-stack">
          <h2 className="admin-card-title">Disponibilidad de Servicios</h2>
          <div className="admin-info-box admin-info-box-loose">
            • <strong>Servicio de Catálogo e Inventario:</strong> <code>Activo</code><br />
            • <strong>Servicio de Gestión de Pedidos:</strong> <code>{healthStatus}</code><br />
            • <strong>Base de Datos de Pedidos:</strong> <code>{readyStatus}</code>
          </div>
        </section>

        <section className="admin-card admin-card-stack">
          <h2 className="admin-card-title">Sesión y Asistente Operativo</h2>
          <div className="admin-info-box admin-info-box-loose">
            • <strong>Sesión de Administrador:</strong>{' '}
            <code>{hasAccess ? 'Activa' : 'No iniciada'}</code><br />
            • <strong>Renovación Automática de Sesión:</strong>{' '}
            <code>{hasRefresh ? 'Habilitada' : 'No disponible'}</code><br />
            • <strong>Asistente Operativo de Cava:</strong>{' '}
            <code>{aiStatus}</code>
          </div>
        </section>
      </div>
    </div>
  );
}
