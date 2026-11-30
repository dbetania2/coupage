'use client';

import React from 'react';
import { usePublicStoreSettings } from '@/shared/lib/storeSettings';
import styles from './CartDrawer.module.css';

interface CartCheckoutFormProps {
  customerName: string;
  setCustomerName: (v: string) => void;
  customerEmail: string;
  setCustomerEmail: (v: string) => void;
  customerPhone: string;
  setCustomerPhone: (v: string) => void;
  shippingAddress: string;
  setShippingAddress: (v: string) => void;
  submitError: string | null;
  onSubmit: (e: React.FormEvent) => void;
}

export default function CartCheckoutForm({
  customerName,
  setCustomerName,
  customerEmail,
  setCustomerEmail,
  customerPhone,
  setCustomerPhone,
  shippingAddress,
  setShippingAddress,
  submitError,
  onSubmit,
}: CartCheckoutFormProps) {
  const storeSettings = usePublicStoreSettings();

  return (
    <>
      <div className={styles.templateNotice}>
        <span className={styles.templateNoticeStrong}>
          📌 Solicitud de Reserva sin pago inmediato
        </span>
        Completá tus datos para que nuestro equipo confirme stock y coordine pago y entrega por WhatsApp.
        <br />• <strong>Retiro en local:</strong> {storeSettings.pickupAddress} ({storeSettings.openingHours}).
      </div>

      {submitError && (
        <div role="alert" className={styles.checkoutAlert}>
          ⚠️ {submitError}
        </div>
      )}

      <form
        id="checkout-order-form"
        onSubmit={onSubmit}
        className={styles.formStack}
      >
        <div className={styles.formGroup}>
          <label htmlFor="req-name" className={styles.label}>
            Nombre y Apellido Completo *
          </label>
          <input
            id="req-name"
            type="text"
            required
            minLength={3}
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className={styles.input}
            placeholder="Ej: Juan Pérez"
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="req-email" className={styles.label}>
            Correo Electrónico *
          </label>
          <input
            id="req-email"
            type="email"
            required
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            className={styles.input}
            placeholder="Ej: cliente@correo.com"
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="req-phone" className={styles.label}>
            Teléfono / WhatsApp de Contacto *
          </label>
          <input
            id="req-phone"
            type="tel"
            required
            minLength={6}
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className={styles.input}
            placeholder="Ej: +54 9 362 400-0000"
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="req-notes" className={styles.label}>
            Dirección de Entrega o Notas de Retiro *
          </label>
          <textarea
            id="req-notes"
            rows={3}
            required
            minLength={5}
            value={shippingAddress}
            onChange={(e) => setShippingAddress(e.target.value)}
            className={styles.textarea}
            placeholder={`Ej: Retiro en ${storeSettings.pickupAddress} o dirección de envío...`}
          />
        </div>
      </form>
    </>
  );
}

