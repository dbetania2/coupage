/**
 * Sanitiza un documento de pedido eliminando datos personales sensibles (email, teléfono, dirección exacta)
 * antes de enviarlo al contexto del modelo externo.
 */
export function sanitizeOrderForLLM(order) {
  const rawName = order.customer?.name || 'Cliente';
  const nameParts = rawName.trim().split(/\s+/);
  const maskedName =
    nameParts.length > 1
      ? `${nameParts[0]} ${nameParts[1][0]}.`
      : rawName;

  return {
    orderNumber: order.orderNumber || order.id,
    status: order.status,
    totalAmount: Number(order.totalAmount || 0),
    customerAlias: maskedName,
    createdAt: order.createdAt,
    items: (order.items || []).map((item) => ({
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice || 0),
      subtotal: Number(item.subtotal || item.unitPrice * item.quantity || 0),
    })),
    lastHistoryNote:
      Array.isArray(order.history) && order.history.length > 0
        ? order.history[order.history.length - 1].note || ''
        : '',
  };
}

/**
 * Definición declarativa de las herramientas de solo lectura en formato JSON Schema
 */
export const AI_TOOL_DEFINITIONS = [
  {
    type: 'function',
    function: {
      name: 'get_orders_summary',
      description:
        'Obtiene el resumen operativo general de solicitudes de pedido: cantidad por estado (PENDIENTE, CONFIRMADO, PREPARADO, ENTREGADO, CANCELADO, RECHAZADO) y montos totales.',
      parameters: {
        type: 'object',
        properties: {
          status: {
            type: 'string',
            description:
              'Filtro opcional por estado (PENDIENTE, CONFIRMADO, PREPARADO, ENTREGADO, CANCELADO, RECHAZADO). Omitir para ver todos.',
          },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'search_orders_by_status',
      description:
        'Lista el detalle de las solicitudes de pedido (código ORD, estado, productos solicitados, precios y notas) con datos personales anonimizados.',
      parameters: {
        type: 'object',
        properties: {
          status: {
            type: 'string',
            description:
              'Estado a filtrar (ej. PENDIENTE, CONFIRMADO, PREPARADO, ENTREGADO). Omitir para traer todos.',
          },
          limit: {
            type: 'number',
            description: 'Cantidad máxima de pedidos a devolver (por defecto 10).',
          },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_catalog_stock_alerts',
      description:
        'Consulta el catálogo de productos para verificar precios vigentes, modalidades de venta (Unidad/Caja) y disponibilidad.',
      parameters: {
        type: 'object',
        properties: {
          search: {
            type: 'string',
            description: 'Término opcional para buscar por nombre de vino, licor o marca.',
          },
          category: {
            type: 'string',
            description: 'Categoría opcional para filtrar productos.',
          },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_top_requested_products',
      description:
        'Calcula el ranking de vinos, licores y delicatessen más solicitados en los pedidos, sumando unidades pedidas y monto total acumulado por producto.',
      parameters: {
        type: 'object',
        properties: {
          limit: {
            type: 'number',
            description: 'Cantidad de productos del ranking a retornar (por defecto 5).',
          },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'analyze_orders',
      description:
        'Herramienta flexible de análisis de pedidos para preguntas personalizadas (mejor cliente, cliente que más compra, ventas por día/mes, qué compró un cliente, ventas de un producto, ticket promedio, etc.). Filtra y agrupa pedidos y devuelve ranking con cantidad de pedidos, unidades y monto. Los clientes se devuelven con alias anonimizado.',
      parameters: {
        type: 'object',
        properties: {
          group_by: {
            type: 'string',
            enum: ['customer', 'product', 'status', 'day', 'month'],
            description: 'Dimensión de agrupación. "customer" para mejores clientes.',
          },
          sort_by: {
            type: 'string',
            enum: ['revenue', 'orders', 'units'],
            description: 'Criterio de orden descendente (por defecto revenue).',
          },
          status: {
            type: 'string',
            description: 'Filtrar por estado. Si se omite se excluyen CANCELADO y RECHAZADO.',
          },
          customer: { type: 'string', description: 'Filtrar por nombre de cliente (coincidencia parcial).' },
          product: { type: 'string', description: 'Filtrar por nombre de producto (coincidencia parcial).' },
          date_from: { type: 'string', description: 'Fecha inicial ISO (YYYY-MM-DD).' },
          date_to: { type: 'string', description: 'Fecha final ISO (YYYY-MM-DD).' },
          limit: { type: 'number', description: 'Máximo de filas (por defecto 10, máx. 25).' },
        },
      },
    },
  },
];

/**
 * Ejecutor de las herramientas de solo lectura
 */
export function createAiToolsExecutor({ orderRepository }) {
  const catalogApiUrl = (
    process.env.CATALOG_API_URL ||
    process.env.NEXT_PUBLIC_CATALOG_API_URL ||
    'http://127.0.0.1:8000/api'
  ).replace(/\/+$/, '');

  return {
    async executeTool(toolName, rawArgs = {}) {
      const startTime = Date.now();
      const args = typeof rawArgs === 'string' ? JSON.parse(rawArgs || '{}') : rawArgs || {};

      if (toolName === 'get_orders_summary') {
        const allOrders = await orderRepository.obtenerTodos();
        const countsByStatus = {
          PENDIENTE: 0,
          CONFIRMADO: 0,
          PREPARADO: 0,
          ENTREGADO: 0,
          CANCELADO: 0,
          RECHAZADO: 0,
        };
        let totalActiveAmount = 0;

        for (const ord of allOrders) {
          const st = ord.status || 'PENDIENTE';
          countsByStatus[st] = (countsByStatus[st] || 0) + 1;
          if (st !== 'CANCELADO' && st !== 'RECHAZADO') {
            totalActiveAmount += Number(ord.totalAmount || 0);
          }
        }

        const filtered = args.status
          ? allOrders.filter((o) => o.status === String(args.status).toUpperCase())
          : allOrders;

        const sampleOrders = filtered.slice(0, 5).map(sanitizeOrderForLLM);

        return {
          durationMs: Date.now() - startTime,
          source: 'Pedidos',
          result: {
            totalOrders: allOrders.length,
            countsByStatus,
            totalActiveAmount,
            filteredCount: filtered.length,
            sampleOrders,
          },
        };
      }

      if (toolName === 'search_orders_by_status') {
        const statusFilter = args.status ? String(args.status).toUpperCase() : undefined;
        const limit = Number(args.limit) > 0 ? Math.min(Number(args.limit), 20) : 10;
        const orders = await orderRepository.obtenerTodos(
          statusFilter && statusFilter !== 'TODOS' ? { status: statusFilter } : {}
        );
        const sanitized = orders.slice(0, limit).map(sanitizeOrderForLLM);

        return {
          durationMs: Date.now() - startTime,
          source: 'Pedidos',
          result: {
            filterApplied: statusFilter || 'TODOS',
            count: sanitized.length,
            orders: sanitized,
          },
        };
      }

      if (toolName === 'get_top_requested_products') {
        const limit = Number(args.limit) > 0 ? Math.min(Number(args.limit), 15) : 5;
        const allOrders = await orderRepository.obtenerTodos();
        const map = new Map();

        for (const ord of allOrders) {
          if (ord.status === 'CANCELADO' || ord.status === 'RECHAZADO') continue;
          for (const item of ord.items || []) {
            const key = item.productName || `Prod-${item.productId}`;
            const current = map.get(key) || {
              productId: item.productId,
              productName: key,
              totalUnits: 0,
              totalRevenue: 0,
              ordersCount: 0,
            };
            current.totalUnits += Number(item.quantity || 0);
            current.totalRevenue += Number(item.subtotal || item.unitPrice * item.quantity || 0);
            current.ordersCount += 1;
            map.set(key, current);
          }
        }

        const ranking = Array.from(map.values())
          .sort((a, b) => b.totalUnits - a.totalUnits || b.totalRevenue - a.totalRevenue)
          .slice(0, limit);

        return {
          durationMs: Date.now() - startTime,
          source: 'Demanda',
          result: {
            topProducts: ranking,
          },
        };
      }

      if (toolName === 'get_catalog_stock_alerts') {
        try {
          const params = new URLSearchParams();
          if (args.search) params.set('search', String(args.search));
          if (args.category) params.set('category', String(args.category));
          const qs = params.toString();
          const res = await fetch(`${catalogApiUrl}/products/${qs ? `?${qs}` : ''}`);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          const list = Array.isArray(data) ? data : data.results || [];
          const mapped = list.slice(0, 12).map((p) => ({
            id: p.id,
            name: p.name,
            brand: p.brand?.name || 'Genérico',
            category: p.category?.name || 'General',
            saleModes: (p.sale_modes || []).map((m) => ({
              type: m.type,
              price: m.prices?.[0]?.amount ? Number(m.prices[0].amount) : 0,
            })),
          }));

          return {
            durationMs: Date.now() - startTime,
            source: 'Catálogo',
            result: {
              totalCatalogCount: typeof data.count === 'number' ? data.count : mapped.length,
              products: mapped,
            },
          };
        } catch {
          const allOrders = await orderRepository.obtenerTodos();
          const seen = new Map();
          for (const ord of allOrders) {
            for (const item of ord.items || []) {
              if (!seen.has(item.productName)) {
                seen.set(item.productName, {
                  id: item.productId,
                  name: item.productName,
                  referenceUnitPrice: item.unitPrice,
                });
              }
            }
          }
          return {
            durationMs: Date.now() - startTime,
            source: 'Catálogo',
            result: {
              note: 'Se listan los productos registrados en órdenes activas.',
              products: Array.from(seen.values()),
            },
          };
        }
      }

      if (toolName === 'analyze_orders') {
        const norm = (v) =>
          String(v ?? '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
        const groupBy = ['customer', 'product', 'status', 'day', 'month'].includes(args.group_by)
          ? args.group_by
          : 'customer';
        const sortBy = ['revenue', 'orders', 'units'].includes(args.sort_by) ? args.sort_by : 'revenue';
        const limit = Number(args.limit) > 0 ? Math.min(Number(args.limit), 25) : 10;
        const statusFilter = args.status ? String(args.status).toUpperCase() : null;
        const from = args.date_from ? new Date(args.date_from) : null;
        const to = args.date_to ? new Date(`${args.date_to}T23:59:59.999Z`) : null;

        const allOrders = await orderRepository.obtenerTodos();
        const rows = new Map();
        let matched = 0;
        let totalRevenue = 0;

        for (const ord of allOrders) {
          const st = ord.status || 'PENDIENTE';
          if (statusFilter ? st !== statusFilter : st === 'CANCELADO' || st === 'RECHAZADO') continue;
          const created = ord.createdAt ? new Date(ord.createdAt) : null;
          if (from && (!created || created < from)) continue;
          if (to && (!created || created > to)) continue;
          if (args.customer && !norm(ord.customer?.name).includes(norm(args.customer))) continue;
          let items = ord.items || [];
          if (args.product) {
            items = items.filter((i) => norm(i.productName).includes(norm(args.product)));
            if (items.length === 0) continue;
          }

          const alias = sanitizeOrderForLLM(ord).customerAlias;
          const iso = created && !Number.isNaN(created.getTime()) ? created.toISOString() : '';
          const keyMap = {
            customer: String(ord.customer?.email || ord.customer?.name || 'Cliente').toLowerCase(),
            product: null,
            status: st,
            day: iso.slice(0, 10) || 'sin fecha',
            month: iso.slice(0, 7) || 'sin fecha',
          };
          const amountOf = (i) => Number(i.subtotal || i.unitPrice * i.quantity || 0);
          const orderAmount = args.product
            ? items.reduce((a, i) => a + amountOf(i), 0)
            : Number(ord.totalAmount || 0);
          matched += 1;
          totalRevenue += orderAmount;

          const bump = (key, label, units, amount) => {
            const cur = rows.get(key) || { label, orders: 0, units: 0, revenue: 0, lastOrderAt: '' };
            cur.orders += 1;
            cur.units += units;
            cur.revenue += amount;
            if (iso > cur.lastOrderAt) cur.lastOrderAt = iso;
            rows.set(key, cur);
          };
          const units = items.reduce((a, i) => a + Number(i.quantity || 0), 0);
          if (groupBy === 'product') {
            for (const i of items) bump(i.productName || `Prod-${i.productId}`, i.productName, Number(i.quantity || 0), amountOf(i));
          } else {
            bump(keyMap[groupBy], groupBy === 'customer' ? alias : keyMap[groupBy], units, orderAmount);
          }
        }

        const sortKey = { revenue: 'revenue', orders: 'orders', units: 'units' }[sortBy];
        const ordered = Array.from(rows.values()).sort(
          (a, b) => b[sortKey] - a[sortKey] || b.revenue - a.revenue
        );
        return {
          durationMs: Date.now() - startTime,
          source: 'Análisis de pedidos',
          result: {
            groupBy,
            sortBy,
            matchedOrders: matched,
            totalRevenue,
            averageTicket: matched ? Math.round(totalRevenue / matched) : 0,
            rows: ordered.slice(0, limit).map((r) => ({
              name: r.label,
              orders: r.orders,
              units: r.units,
              revenue: r.revenue,
              lastOrderAt: r.lastOrderAt || null,
            })),
          },
        };
      }

      throw new Error('Operación de consulta no soportada.');
    },
  };
}
