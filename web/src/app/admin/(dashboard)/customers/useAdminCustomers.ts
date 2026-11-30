'use client';

import { useMemo, useState } from 'react';
import { useOrders } from '@/features/orders/useOrders';

export interface AggregatedCustomer {
  key: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  ordersCount: number;
  totalSpent: number;
  lastStatus: string;
  lastOrderNumber: string;
}

// Agrupa los pedidos por email, ignora cancelados y rechazados en el gasto acumulado
export function useAdminCustomers() {
  const { orders, loading, error } = useOrders();
  const [searchTerm, setSearchTerm] = useState('');

  const customers = useMemo<AggregatedCustomer[]>(() => {
    const map = new Map<string, AggregatedCustomer>();
    orders.forEach((order) => {
      const email = order.customer?.email || 'sin-email';
      const key = email.toLowerCase();
      const counts = order.status !== 'CANCELADO' && order.status !== 'RECHAZADO';
      const amount = counts ? Number(order.totalAmount || 0) : 0;
      const existing = map.get(key);
      if (existing) {
        existing.ordersCount += 1;
        existing.totalSpent += amount;
      } else {
        map.set(key, {
          key,
          name: order.customer?.name || 'Cliente',
          email: order.customer?.email || '-',
          phone: order.customer?.phone || '',
          address: order.customer?.shippingAddress || '-',
          ordersCount: 1,
          totalSpent: amount,
          lastStatus: order.status,
          lastOrderNumber: order.orderNumber || order.id,
        });
      }
    });
    return Array.from(map.values());
  }, [orders]);

  const topCustomers = useMemo(
    () => [...customers].sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 5),
    [customers]
  );

  const filteredCustomers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }, [customers, searchTerm]);

  const totalSpentAll = customers.reduce((acc, c) => acc + c.totalSpent, 0);

  return {
    loading,
    error,
    customers,
    topCustomers,
    filteredCustomers,
    searchTerm,
    setSearchTerm,
    totalSpentAll,
  };
}

