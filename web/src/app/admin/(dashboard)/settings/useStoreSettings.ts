'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_STORE_SETTINGS,
  formatStoreWhatsappTemplate,
  saveStoreSettingsToServer,
  StoreSettings,
  usePublicStoreSettings,
} from '@/shared/lib/storeSettings';

export type { StoreSettings };
export { DEFAULT_STORE_SETTINGS };

export function useStoreSettings() {
  const liveSettings = usePublicStoreSettings();
  const [settings, setSettings] = useState<StoreSettings>(liveSettings);
  const [saving, setSaving] = useState<boolean>(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  useEffect(() => {
    setSettings(liveSettings);
  }, [liveSettings]);

  const updateField = useCallback(
    <K extends keyof StoreSettings>(field: K, value: StoreSettings[K]) => {
      setSettings((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const save = useCallback(async () => {
    setSaving(true);
    try {
      const saved = await saveStoreSettingsToServer(settings);
      setSettings(saved);
      setSavedMessage('✅ Configuración guardada y aplicada en la tienda.');
    } catch (err) {
      setSavedMessage(
        err instanceof Error
          ? `⚠️ ${err.message}`
          : '⚠️ No se pudo sincronizar con el servidor.'
      );
    } finally {
      setSaving(false);
      setTimeout(() => setSavedMessage(null), 3200);
    }
  }, [settings]);

  const restoreDefaults = useCallback(() => {
    setSettings(DEFAULT_STORE_SETTINGS);
  }, []);

  const previewMessage = formatStoreWhatsappTemplate(settings, {
    cliente: 'Juan Pérez',
    pedido: 'ORD-2026-0001',
  });

  return {
    settings,
    saving,
    updateField,
    save,
    restoreDefaults,
    savedMessage,
    previewMessage,
  };
}
