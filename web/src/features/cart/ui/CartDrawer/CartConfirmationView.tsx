'use client';

import React from 'react';
import { usePublicStoreSettings } from '@/shared/lib/storeSettings';
import { buildWhatsappUrl } from '@/shared/lib/whatsapp';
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
  const storeSettings = usePublicStoreSettings();
  const storeWhatsappLink = createdOrder
    ? buildWhatsappUrl(
        storeSettings.whatsappPhone,
        `Hola ${storeSettings.businessName}, acabo de enviar la solicitud de pedido ${createdOrder.orderNumber} a nombre de ${createdOrder.customer.name}.`
      )
    : '';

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
            <br />• El equipo de <strong>{storeSettings.businessName}</strong> se comunicará con vos por <strong>WhatsApp</strong> dentro de nuestro horario ({storeSettings.openingHours}).
          </>
        ) : (
          <>
            • Al confirmar tu pedido, nuestro equipo se comunicará con vos por WhatsApp para coordinar el pago y la entrega.
          </>
        )}
      </div>

      {storeWhatsappLink && (
        <a
          href={storeWhatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.ctaPrimary} ${styles.ctaSecondaryMargin}`}
        >
          📲 Escribir por WhatsApp al local
        </a>
      )}

      <button
        type="button"
        onClick={onCloseCart}
        className={`${styles.ctaSecondary} ${styles.ctaSecondaryMargin}`}
      >
        Entendido, volver a la tienda
      </button>
    </div>
  );
}

