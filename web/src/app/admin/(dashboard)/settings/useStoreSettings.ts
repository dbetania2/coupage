'use client';

import { useCallback, useState } from 'react';

export interface StoreSettings {
  businessName: string;
  whatsappPhone: string;
  pickupAddress: string;
  openingHours: string;
  whatsappTemplate: string;
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  businessName: 'Tu Gusto Gourmet',
  whatsappPhone: '',
  pickupAddress: 'Julio A. Roca esq. Echeverría, Resistencia, Chaco',
  openingHours: 'Lunes a Sábados de 9:00 a 20:00 hs',
  whatsappTemplate:
    'Hola {cliente}, te escribimos de {negocio} por tu solicitud de pedido {pedido}. ¿Confirmamos disponibilidad y entrega?',
};

const STORAGE_KEY = 'coupage_store_settings';

// La pantalla de admin solo se renderiza en el cliente (después de validar la sesión), por eso se puede leer localStorage directo
function loadSettings(): StoreSettings {
  if (typeof window === 'undefined') return DEFAULT_STORE_SETTINGS;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return { ...DEFAULT_STORE_SETTINGS, ...JSON.parse(saved) };
  } catch {
    // Si el dato guardado está dañado se usan los valores por defecto
  }
  return DEFAULT_STORE_SETTINGS;
}

export function useStoreSettings() {
  const [settings, setSettings] = useState<StoreSettings>(loadSettings);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const updateField = useCallback(<K extends keyof StoreSettings>(field: K, value: StoreSettings[K]) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  }, []);

  const save = useCallback(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setSavedMessage('✅ Datos comerciales guardados.');
    } catch {
      setSavedMessage('⚠️ No se pudieron guardar los datos en este navegador.');
    }
    setTimeout(() => setSavedMessage(null), 3000);
  }, [settings]);

  const restoreDefaults = useCallback(() => {
    setSettings(DEFAULT_STORE_SETTINGS);
  }, []);

  const previewMessage = settings.whatsappTemplate
    .replace('{cliente}', 'Juan Pérez')
    .replace('{negocio}', settings.businessName || 'Tu Gusto Gourmet')
    .replace('{pedido}', 'ORD-2026-0001');

  return { settings, updateField, save, restoreDefaults, savedMessage, previewMessage };
}

