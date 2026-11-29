'use client';

import React from 'react';
import styles from './CartDrawer.module.css';

export interface CreatedOrderResponse {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  customer: {
    name: string;
    email: string;
    phone: string;
    shippingAddress: string;
  };
}

interface CartConfirmationViewProps {
  createdOrder: CreatedOrderResponse | null;
  onCloseCart: () => void;
}

export default function CartConfirmationView({
  createdOrder,
  onCloseCart,
}: CartConfirmationViewProps) {
  return (
    <div className={styles.confirmationBox}>
      <span className={styles.eyebrow}>✓ Solicitud Registrada</span>
      <h3 className={`${styles.title} ${styles.confirmationTitle}`}>
        {createdOrder
          ? '¡Tu solicitud de pedido fue enviada con éxito!'
          : 'Aún no registraste una solicitud en esta sesión'}
      </h3>

      {createdOrder && (
        <div className={styles.orderCodeBadge}>
          {createdOrder.orderNumber}
        </div>
      )}

      <div className={`${styles.templateNotice} ${styles.templateNoticeLeft}`}>
        <span className={styles.templateNoticeStrong}>
          Estado Inicial: ● {createdOrder ? createdOrder.status : 'PENDIENTE'}
        </span>
        {createdOrder ? (
          <>
            • <strong>Cliente:</strong> {createdOrder.customer.name} ({createdOrder.customer.phone})
            <br />• <strong>Entrega / Notas:</strong> {createdOrder.customer.shippingAddress}
            <br />• <strong>Total:</strong> $
            {Number(createdOrder.totalAmount).toLocaleString('es-AR')}
            <br />• Nuestro equipo se comunicará con vos por <strong>WhatsApp</strong> al número informado para confirmar disponibilidad, pago y envío.
          </>
        ) : (
          <>
            • Al confirmar tu pedido, nuestro equipo se comunicará con vos por WhatsApp para coordinar el pago y la entrega.
          </>
        )}
      </div>

      <button
        type="button"
        onClick={onCloseCart}
        className={`${styles.ctaPrimary} ${styles.ctaSecondaryMargin}`}
      >
        Entendido, volver a la tienda
      </button>
    </div>
  );
}

