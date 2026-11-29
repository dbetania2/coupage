'use client';

import { useMemo, useState, useCallback } from 'react';
import {
  useOrders,
  Order,
  OrderStatus,
  toDate,
  formatMoney,
  getStatusMeta,
  StatusSemanticMeta,
} from '@/features/orders/useOrders';

export type PeriodFilter = 'all' | '30d' | '7d';
export type ProductSortMode = 'amount' | 'units';

export interface StatusDistributionItem {
  status: OrderStatus;
  label: string;
  count: number;
  percentage: number;
  amount: number;
  colorHex: string;
  toneClass: StatusSemanticMeta['toneKey'];
}

export interface ProductBatchBreakdown {
  orderNumber: string;
  quantity: number;
  subtotal: number;
}

export interface AggregatedProductReport {
  productId: number;
  productName: string;
  subtitle: string;
  totalUnits: number;
  totalRevenue: number;
  shareOfRevenuePct: number;
  ordersCount: number;
  batches: ProductBatchBreakdown[];
  accentTone: 'blue' | 'amber' | 'purple' | 'green';
}

export interface ReportsKpiMetrics {
  totalOrdersCount: number;
  activeOrdersCount: number;
  inProcessOrdersCount: number;
  activeRevenue: number;
  pendingRevenue: number;
  averageTicket: number;
  averageUnitsPerOrder: number;
  activeCycleLoadPct: number;
}

const STATUS_ORDER_LIST: OrderStatus[] = [
  'PENDIENTE',
  'CONFIRMADO',
  'PREPARADO',
  'ENTREGADO',
  'CANCELADO',
  'RECHAZADO',
];

export function useAdminReports() {
  const { orders, loading, error, reload } = useOrders();
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('30d');
  const [onlyActiveFilter, setOnlyActiveFilter] = useState<boolean>(false);
  const [productSortMode, setProductSortMode] = useState<ProductSortMode>('amount');

  const filteredOrders = useMemo<Order[]>(() => {
    const latestTimestamp = orders.reduce((maxTs, o) => {
      const d = toDate(o.createdAt);
      return d && d.getTime() > maxTs ? d.getTime() : maxTs;
    }, 0);

    return orders.filter((order) => {
      if (onlyActiveFilter && (order.status === 'CANCELADO' || order.status === 'RECHAZADO')) {
        return false;
      }
      if (periodFilter === 'all' || latestTimestamp === 0) return true;
      const created = toDate(order.createdAt);
      if (!created) return true;
      const daysDiff = (latestTimestamp - created.getTime()) / (1000 * 60 * 60 * 24);
      if (periodFilter === '7d') return daysDiff <= 7;
      return daysDiff <= 30;
    });
  }, [orders, periodFilter, onlyActiveFilter]);

  const kpis = useMemo<ReportsKpiMetrics>(() => {
    const totalOrdersCount = filteredOrders.length;
    const activeOrders = filteredOrders.filter(
      (o) => o.status !== 'CANCELADO' && o.status !== 'RECHAZADO'
    );
    const activeOrdersCount = activeOrders.length;

    const inProcessOrdersCount = filteredOrders.filter(
      (o) =>
        o.status === 'PENDIENTE' ||
        o.status === 'CONFIRMADO' ||
        o.status === 'PREPARADO' ||
        o.status === 'ENTREGADO'
    ).length;

    const activeRevenue = activeOrders.reduce(
      (acc, o) => acc + Number(o.totalAmount || 0),
      0
    );

    const pendingRevenue = filteredOrders
      .filter((o) => o.status === 'PENDIENTE')
      .reduce((acc, o) => acc + Number(o.totalAmount || 0), 0);

    const averageTicket = activeOrdersCount > 0 ? activeRevenue / activeOrdersCount : 0;

    const totalUnits = activeOrders.reduce(
      (acc, o) =>
        acc + (o.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0),
      0
    );

    const averageUnitsPerOrder =
      activeOrdersCount > 0 ? Number((totalUnits / activeOrdersCount).toFixed(1)) : 0;

    const activeCycleLoadPct =
      totalOrdersCount > 0 ? Math.round((activeOrdersCount / totalOrdersCount) * 100) : 0;

    return {
      totalOrdersCount,
      activeOrdersCount,
      inProcessOrdersCount,
      activeRevenue,
      pendingRevenue,
      averageTicket,
      averageUnitsPerOrder,
      activeCycleLoadPct,
    };
  }, [filteredOrders]);

  const statusDistribution = useMemo<StatusDistributionItem[]>(() => {
    const total = filteredOrders.length;
    return STATUS_ORDER_LIST.map((st) => {
      const meta = getStatusMeta(st);
      const matching = filteredOrders.filter((o) => o.status === st);
      const count = matching.length;
      const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
      const amount = matching.reduce((acc, o) => acc + Number(o.totalAmount || 0), 0);
      return {
        status: st,
        label: st,
        count,
        percentage,
        amount,
        colorHex: meta.solidColorVar,
        toneClass: meta.toneKey,
      };
    });
  }, [filteredOrders]);

  const productRanking = useMemo<AggregatedProductReport[]>(() => {
    const activeOrders = filteredOrders.filter(
      (o) => o.status !== 'CANCELADO' && o.status !== 'RECHAZADO'
    );
    const totalActiveRev = activeOrders.reduce(
      (acc, o) => acc + Number(o.totalAmount || 0),
      0
    );

    const map = new Map<
      string,
      {
        productId: number;
        productName: string;
        totalUnits: number;
        totalRevenue: number;
        ordersCount: number;
        batches: ProductBatchBreakdown[];
      }
    >();

    activeOrders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const key = item.productName.trim().toLowerCase();
        const subtotal = Number(item.subtotal ?? item.unitPrice * item.quantity);
        const qty = Number(item.quantity || 0);
        const existing = map.get(key);

        if (existing) {
          existing.totalUnits += qty;
          existing.totalRevenue += subtotal;
          existing.ordersCount += 1;
          existing.batches.push({
            orderNumber: order.orderNumber || order.id,
            quantity: qty,
            subtotal,
          });
        } else {
          map.set(key, {
            productId: item.productId,
            productName: item.productName,
            totalUnits: qty,
            totalRevenue: subtotal,
            ordersCount: 1,
            batches: [
              {
                orderNumber: order.orderNumber || order.id,
                quantity: qty,
                subtotal,
              },
            ],
          });
        }
      });
    });

    const tones: AggregatedProductReport['accentTone'][] = ['blue', 'amber', 'purple', 'green'];
    const list = Array.from(map.values());

    list.sort((a, b) =>
      productSortMode === 'amount'
        ? b.totalRevenue - a.totalRevenue
        : b.totalUnits - a.totalUnits
    );

    return list.map((entry, idx) => {
      const unitAveragePrice =
        entry.totalUnits > 0 ? Math.round(entry.totalRevenue / entry.totalUnits) : 0;
      const ordersLabel =
        entry.ordersCount === 1
          ? 'Presente en 1 solicitud'
          : `Presente en ${entry.ordersCount} solicitudes`;
      return {
        productId: entry.productId,
        productName: entry.productName,
        subtitle: `${ordersLabel} · Precio medio ${formatMoney(unitAveragePrice)}`,
        totalUnits: entry.totalUnits,
        totalRevenue: entry.totalRevenue,
        shareOfRevenuePct:
          totalActiveRev > 0
            ? Number(((entry.totalRevenue / totalActiveRev) * 100).toFixed(1))
            : 0,
        ordersCount: entry.ordersCount,
        batches: entry.batches,
        accentTone: tones[idx % tones.length],
      };
    });
  }, [filteredOrders, productSortMode]);

  const exportReportCsv = useCallback(() => {
    const escapeCsv = (val: string | number) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Codigo Pedido',
      'Estado',
      'Cliente',
      'Telefono',
      'Productos',
      'Unidades',
      'Monto Total ARS',
    ];
    const rows = filteredOrders.map((o) => {
      const units = (o.items || []).reduce((acc, i) => acc + Number(i.quantity || 0), 0);
      const productsSummary = (o.items || [])
        .map((i) => `${i.quantity}x ${i.productName}`)
        .join(' | ');
      return [
        o.orderNumber || o.id,
        o.status,
        o.customer?.name || '-',
        o.customer?.phone || '-',
        productsSummary,
        units,
        Number(o.totalAmount || 0).toFixed(2),
      ];
    });

    const csvContent =
      '\uFEFF' +
      [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join(
        '\r\n'
      );

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reporte-solicitudes-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [filteredOrders]);

  return {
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
    subtitleSummary: `Resumen operativo de las solicitudes registradas (${kpis.totalOrdersCount} solicitudes · ${formatMoney(kpis.activeRevenue)} monto activo en bodega).`,
  };
}
