'use client';

import React from 'react';
import { AdminPageHeader } from '@/shared/ui/admin';
import { useStoreSettings } from './useStoreSettings';

export default function AdminSettingsPage() {
  const { settings, saving, updateField, save, restoreDefaults, savedMessage, previewMessage } =
    useStoreSettings();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void save();
  };

  return (
    <div>
      {savedMessage && (
        <div className="admin-toast" role="status">
          {savedMessage}
        </div>
      )}

      <AdminPageHeader
        eyebrow="Parámetros de la Tienda"
        title="Configuración Comercial"
        subtitle="Datos del negocio y canal de WhatsApp que se usan para atender las solicitudes de pedido."
      />

      <form onSubmit={handleSubmit} className="admin-form">
        <div className="admin-grid-2">
          <section className="admin-card admin-card-stack">
            <h2 className="admin-card-title">Datos del negocio</h2>

            <div>
              <label htmlFor="store-name" className="admin-label">Nombre comercial</label>
              <input
                id="store-name"
                type="text"
                className="admin-input"
                value={settings.businessName}
                onChange={(e) => updateField('businessName', e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="store-pickup" className="admin-label">Dirección del local / punto de retiro</label>
              <input
                id="store-pickup"
                type="text"
                className="admin-input"
                value={settings.pickupAddress}
                onChange={(e) => updateField('pickupAddress', e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="store-hours" className="admin-label">Horarios de atención</label>
              <input
                id="store-hours"
                type="text"
                className="admin-input"
                value={settings.openingHours}
                onChange={(e) => updateField('openingHours', e.target.value)}
              />
            </div>
          </section>

          <section className="admin-card admin-card-stack">
            <h2 className="admin-card-title">Canal de WhatsApp</h2>

            <div>
              <label htmlFor="store-phone" className="admin-label">WhatsApp oficial de pedidos</label>
              <input
                id="store-phone"
                type="tel"
                className="admin-input"
                placeholder="Ej: +54 9 362 400-0000"
                value={settings.whatsappPhone}
                onChange={(e) => updateField('whatsappPhone', e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="store-template" className="admin-label">Mensaje plantilla para clientes</label>
              <textarea
                id="store-template"
                rows={4}
                className="admin-textarea"
                value={settings.whatsappTemplate}
                onChange={(e) => updateField('whatsappTemplate', e.target.value)}
              />
              <p className="cell-subtitle">
                Podés usar <code>{'{cliente}'}</code>, <code>{'{negocio}'}</code> y <code>{'{pedido}'}</code>.
              </p>
            </div>

            <div className="admin-info-box">
              <strong className="text-strong d-block mb-xs">Vista previa:</strong>
              {previewMessage}
            </div>
          </section>
        </div>

        <div className="admin-form-actions">
          <button
            type="button"
            disabled={saving}
            onClick={restoreDefaults}
            className="btn-admin btn-admin-secondary"
          >
            Restaurar valores
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-admin btn-admin-primary btn-admin-wide"
          >
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </div>
  );
}
