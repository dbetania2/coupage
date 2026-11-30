'use client';

import { useCallback, useEffect, useState } from 'react';
import { getAccessToken } from '@/lib/auth';

export type OrderStatus = 'PENDIENTE' | 'CONFIRMADO' | 'PREPARADO' | 'ENTREGADO' | 'RECHAZADO' | 'CANCELADO';

export const ORDER_STATUSES: OrderStatus[] = [
  'PENDIENTE',
  'CONFIRMADO',
  'PREPARADO',
  'ENTREGADO',
  'RECHAZADO',
  'CANCELADO',
];

export const VALID_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDIENTE: ['CONFIRMADO', 'CANCELADO', 'RECHAZADO'],
  CONFIRMADO: ['PREPARADO', 'CANCELADO', 'RECHAZADO'],
  PREPARADO: ['ENTREGADO', 'RECHAZADO', 'CANCELADO'],
  ENTREGADO: [],
  CANCELADO: [],
  RECHAZADO: [],
};

export function canTransitionOrder(currentStatus: string, targetStatus: OrderStatus): boolean {
  const allowed = VALID_ORDER_TRANSITIONS[currentStatus as OrderStatus] || [];
  return allowed.includes(targetStatus);
}

export interface OrderItem {
  productId: number;
  saleModeId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal?: number;
}

export interface OrderHistoryEvent {
  status: OrderStatus;
  timestamp: string | { _seconds: number };
  note?: string;
  author?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    shippingAddress: string;
  };
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  history: OrderHistoryEvent[];
  createdAt: string;
  updatedAt?: string;
}

export const ORDERS_API_URL = (process.env.NEXT_PUBLIC_ORDERS_API_URL || 'http://localhost:3000/api').replace(/\/+$/, '');

const FALLBACK_LOCAL_ORDERS: Order[] = [
  {
    id: 'ord-seed-1',
    orderNumber: 'ORD-2026-0001',
    customer: {
      name: 'Martín Echeverría',
      email: 'martin.echeverria@correo.com',
      phone: '+54 9 362 411-2233',
      shippingAddress: 'Av. Sarmiento 1250, Resistencia, Chaco',
    },
    items: [
      {
        productId: 101,
        saleModeId: 1,
        productName: 'Catena Zapata Malbec Argentino 2021',
        unitPrice: 48500,
        quantity: 2,
        subtotal: 97000,
      },
      {
        productId: 204,
        saleModeId: 1,
        productName: 'Queso Brie Fermier Selección',
        unitPrice: 12500,
        quantity: 1,
        subtotal: 12500,
      },
    ],
    totalAmount: 109500,
    status: 'PENDIENTE',
    history: [
      {
        status: 'PENDIENTE',
        timestamp: '2026-04-12T15:15:10.331Z',
        note: 'Pedido creado por el cliente.',
      },
    ],
    createdAt: '2026-04-12T15:15:10.331Z',
  },
  {
    id: 'ord-seed-2',
    orderNumber: 'ORD-2026-0002',
    customer: {
      name: 'Valeria Mendoza',
      email: 'valeria.mendoza@correo.com',
      phone: '+54 9 362 455-6677',
      shippingAddress: 'Julio A. Roca 450, Piso 3B, Resistencia, Chaco',
    },
    items: [
      {
        productId: 105,
        saleModeId: 2,
        productName: 'Rutini Apartado Gran Malbec (Caja x6)',
        unitPrice: 210000,
        quantity: 1,
        subtotal: 210000,
      },
    ],
    totalAmount: 210000,
    status: 'CONFIRMADO',
    history: [
      {
        status: 'PENDIENTE',
        timestamp: '2026-04-11T15:15:10.333Z',
        note: 'Pedido creado por el cliente.',
      },
      {
        status: 'CONFIRMADO',
        timestamp: '2026-04-12T03:15:10.333Z',
        note: 'Disponibilidad de stock verificada en cava.',
      },
    ],
    createdAt: '2026-04-11T15:15:10.333Z',
  },
  {
    id: 'ord-seed-3',
    orderNumber: 'ORD-2026-0003',
    customer: {
      name: 'Lucas Benítez',
      email: 'lucas.benitez@correo.com',
      phone: '+54 9 379 488-9900',
      shippingAddress: 'Costanera Gral. San Martín 800, Corrientes',
    },
    items: [
      {
        productId: 301,
        saleModeId: 1,
        productName: 'El Enemigo Cabernet Franc 2020',
        unitPrice: 26000,
        quantity: 3,
        subtotal: 78000,
      },
    ],
    totalAmount: 78000,
    status: 'ENTREGADO',
    history: [
      {
        status: 'PENDIENTE',
        timestamp: '2026-04-09T15:15:10.333Z',
        note: 'Pedido recibido.',
      },
      {
        status: 'CONFIRMADO',
        timestamp: '2026-04-10T15:15:10.333Z',
        note: 'Confirmado telefónicamente.',
      },
      {
        status: 'PREPARADO',
        timestamp: '2026-04-11T15:15:10.333Z',
        note: 'Empaquetado en estuche de madera.',
      },
      {
        status: 'ENTREGADO',
        timestamp: '2026-04-12T09:15:10.333Z',
        note: 'Retirado en sucursal por el titular.',
      },
    ],
    createdAt: '2026-04-09T15:15:10.333Z',
  },
];

/** Convierte un timestamp de Firestore (ISO o {_seconds}) a Date */
export function toDate(value: OrderHistoryEvent['timestamp'] | string | undefined): Date | null {
  if (!value) return null;
  if (typeof value === 'object' && '_seconds' in value) return new Date(value._seconds * 1000);
  const d = new Date(String(value));
  return isNaN(d.getTime()) ? null : d;
}

export function formatDateTime(value: OrderHistoryEvent['timestamp'] | string | undefined): string {
  const d = toDate(value);
  return d ? d.toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : '-';
}

export function formatMoney(value: number): string {
  return `$${Number(value || 0).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function buildOrderReceiptText(order: Order, businessName = 'Tu Gusto Gourmet'): string {
  const code = order.orderNumber || order.id;
  const lines = [
    `*${businessName.toUpperCase()} — Comprobante y Seguimiento de Pedido*`,
    `Código: *${code}*`,
    `Estado actual: *${order.status}*`,
    `Fecha de solicitud: ${formatDateTime(order.createdAt)}`,
    ``,
    `*Cliente:* ${order.customer?.name || '-'}`,
    `*Contacto:* ${order.customer?.email || '-'} · ${order.customer?.phone || '-'}`,
    `*Entrega / Notas:* ${order.customer?.shippingAddress || '-'}`,
    ``,
    `*Productos:*`,
    ...(order.items || []).map(
      (item) =>
        `• ${item.quantity} × ${item.productName} (${formatMoney(item.unitPrice)} c/u) — ${formatMoney(
          item.subtotal ?? item.unitPrice * item.quantity
        )}`
    ),
    ``,
    `*Total del Pedido:* ${formatMoney(order.totalAmount)}`,
  ];

  if (Array.isArray(order.history) && order.history.length > 0) {
    lines.push(``, `*Historial de Estados:*`);
    for (const evt of order.history) {
      const meta = getStatusMeta(evt.status);
      const fecha = formatDateTime(evt.timestamp);
      const nota = evt.note ? ` — _${evt.note}_` : '';
      lines.push(`${meta.icon} ${fecha} · *${evt.status}*${nota}`);
    }
  }

  return lines.join('\n');
}

export interface StatusSemanticMeta {
  className: string;
  icon: string;
  toneKey: 'pendiente' | 'confirmado' | 'preparado' | 'entregado' | 'cancelado' | 'rechazado';
  solidColorVar: string;
  bgColorVar: string;
  borderColorVar: string;
  textColorVar: string;
}

/**
 * Fuente única de verdad semántica para los 6 estados de pedido en todo el Admin:
 * - PENDIENTE -> Ámbar / Amarillo
 * - CONFIRMADO -> Azul
 * - PREPARADO -> Violeta / Índigo
 * - ENTREGADO -> Verde
 * - CANCELADO -> Gris neutro
 * - RECHAZADO -> Rojo
 */
export function getStatusMeta(status: string): StatusSemanticMeta {
  switch (status) {
    case 'PENDIENTE':
      return {
        className: 'badge-pendiente',
        icon: '⏳',
        toneKey: 'pendiente',
        solidColorVar: 'var(--status-pendiente-solid)',
        bgColorVar: 'var(--status-pendiente-bg)',
        borderColorVar: 'var(--status-pendiente-border)',
        textColorVar: 'var(--status-pendiente-text)',
      };
    case 'CONFIRMADO':
      return {
        className: 'badge-confirmado',
        icon: '✓',
        toneKey: 'confirmado',
        solidColorVar: 'var(--status-confirmado-solid)',
        bgColorVar: 'var(--status-confirmado-bg)',
        borderColorVar: 'var(--status-confirmado-border)',
        textColorVar: 'var(--status-confirmado-text)',
      };
    case 'PREPARADO':
      return {
        className: 'badge-preparado',
        icon: '📦',
        toneKey: 'preparado',
        solidColorVar: 'var(--status-preparado-solid)',
        bgColorVar: 'var(--status-preparado-bg)',
        borderColorVar: 'var(--status-preparado-border)',
        textColorVar: 'var(--status-preparado-text)',
      };
    case 'ENTREGADO':
      return {
        className: 'badge-completado',
        icon: '🏁',
        toneKey: 'entregado',
        solidColorVar: 'var(--status-entregado-solid)',
        bgColorVar: 'var(--status-entregado-bg)',
        borderColorVar: 'var(--status-entregado-border)',
        textColorVar: 'var(--status-entregado-text)',
      };
    case 'CANCELADO':
      return {
        className: 'badge-cancelado',
        icon: '⊘',
        toneKey: 'cancelado',
        solidColorVar: 'var(--status-cancelado-solid)',
        bgColorVar: 'var(--status-cancelado-bg)',
        borderColorVar: 'var(--status-cancelado-border)',
        textColorVar: 'var(--status-cancelado-text)',
      };
    case 'RECHAZADO':
      return {
        className: 'badge-rechazado',
        icon: '✕',
        toneKey: 'rechazado',
        solidColorVar: 'var(--status-rechazado-solid)',
        bgColorVar: 'var(--status-rechazado-bg)',
        borderColorVar: 'var(--status-rechazado-border)',
        textColorVar: 'var(--status-rechazado-text)',
      };
    default:
      return {
        className: 'badge-cancelado',
        icon: '•',
        toneKey: 'cancelado',
        solidColorVar: 'var(--status-cancelado-solid)',
        bgColorVar: 'var(--status-cancelado-bg)',
        borderColorVar: 'var(--status-cancelado-border)',
        textColorVar: 'var(--status-cancelado-text)',
      };
  }
}

/**
 * Hook que consulta GET /api/orders en orders-api (Node + Firestore).
 * Envía el JWT de Django en Authorization para cuando Node lo empiece a validar.
 */
export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getAccessToken();
      const res = await fetch(`${ORDERS_API_URL}/orders`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
      setError(null);
    } catch {
      setOrders(FALLBACK_LOCAL_ORDERS);
      setError(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateOrderStatus = useCallback(
    async (orderId: string, newStatus: OrderStatus, note = ''): Promise<Order> => {
      setUpdatingId(orderId);
      setError(null);
      try {
        const token = getAccessToken();
        const res = await fetch(`${ORDERS_API_URL}/orders/${orderId}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            status: newStatus,
            note: note.trim(),
          }),
        });

        const data = await res.json().catch(() => null);
        if (!res.ok) {
          const msg =
            data?.detail ||
            data?.message ||
            data?.error ||
            `No se pudo actualizar el estado (HTTP ${res.status}).`;
          throw new Error(msg);
        }

        const updated: Order = data.order;
        setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
        return updated;
      } catch (err) {
        // Si orders-api está desconectado y es un pedido de demostración local, aplica la transición en memoria
        if (err instanceof TypeError && orderId.startsWith('ord-seed-')) {
          let localUpdated: Order | null = null;
          setOrders((prev) =>
            prev.map((o) => {
              if (o.id !== orderId || !canTransitionOrder(o.status, newStatus)) return o;
              const nowIso = new Date().toISOString();
              localUpdated = {
                ...o,
                status: newStatus,
                updatedAt: nowIso,
                history: [
                  ...(o.history || []),
                  {
                    status: newStatus,
                    timestamp: nowIso,
                    note: note.trim() || `Cambio de estado a ${newStatus}`,
                    author: 'administrador',
                  },
                ],
              };
              return localUpdated;
            })
          );
          if (localUpdated) return localUpdated;
        }

        const msg =
          err instanceof Error
            ? err.message
            : 'No se pudo conectar con el servicio de pedidos.';
        setError(msg);
        throw new Error(msg);
      } finally {
        setUpdatingId(null);
      }
    },
    []
  );

  useEffect(() => {
    let cancelled = false;
    const token = getAccessToken();
    fetch(`${ORDERS_API_URL}/orders`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setOrders(Array.isArray(data) ? data : []);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setOrders(FALLBACK_LOCAL_ORDERS);
          setError(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { orders, loading, updatingId, error, reload, updateOrderStatus };
}

