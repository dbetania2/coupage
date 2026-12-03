'use client';

import { useSyncExternalStore } from 'react';
import { fetchConTokenAdmin } from '@/lib/authFetch';

export interface StoreSettings {
  businessName: string;
  whatsappPhone: string;
  pickupAddress: string;
  openingHours: string;
  whatsappTemplate: string;
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  businessName: 'Tu Gusto Gourmet',
  whatsappPhone: '+54 9 362 400-0000',
  pickupAddress: 'Julio A. Roca esq. Echeverría, Resistencia, Chaco',
  openingHours: 'Lunes a Sábados de 9:00 a 20:00 hs',
  whatsappTemplate:
    'Hola {cliente}, te escribimos de {negocio} por tu solicitud de pedido {pedido}. ¿Confirmamos disponibilidad y entrega?',
};

const STORAGE_KEY = 'coupage_store_settings';
const ORDERS_BASE_URL = (
  process.env.NEXT_PUBLIC_ORDERS_API_URL || 'http://localhost:3000/api'
).replace(/\/+$/, '');

let currentSettings: StoreSettings = DEFAULT_STORE_SETTINGS;
let initialFetchStarted = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function normalizeSettings(raw: Partial<StoreSettings> | null | undefined): StoreSettings {
  return {
    businessName: raw?.businessName?.trim() || DEFAULT_STORE_SETTINGS.businessName,
    whatsappPhone:
      typeof raw?.whatsappPhone === 'string'
        ? raw.whatsappPhone.trim()
        : DEFAULT_STORE_SETTINGS.whatsappPhone,
    pickupAddress: raw?.pickupAddress?.trim() || DEFAULT_STORE_SETTINGS.pickupAddress,
    openingHours: raw?.openingHours?.trim() || DEFAULT_STORE_SETTINGS.openingHours,
    whatsappTemplate: raw?.whatsappTemplate?.trim() || DEFAULT_STORE_SETTINGS.whatsappTemplate,
  };
}

async function ensureFetchedOnce() {
  if (initialFetchStarted || typeof window === 'undefined') return;
  initialFetchStarted = true;

  try {
    const localSaved = window.localStorage.getItem(STORAGE_KEY);
    if (localSaved) {
      currentSettings = normalizeSettings(JSON.parse(localSaved));
      notifyListeners();
    }
  } catch {
    // Ignorar caché local inválida
  }

  try {
    const res = await fetch(`${ORDERS_BASE_URL}/settings`);
    if (res.ok) {
      const remoteData = await res.json();
      currentSettings = normalizeSettings(remoteData);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentSettings));
      } catch {
        // Ignorar si el almacenamiento local está bloqueado
      }
      notifyListeners();
    }
  } catch {
    // Mantiene los valores vigentes o predeterminados si el servidor aún está despertando
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  void ensureFetchedOnce();
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): StoreSettings {
  return currentSettings;
}

function getServerSnapshot(): StoreSettings {
  return DEFAULT_STORE_SETTINGS;
}

export function usePublicStoreSettings(): StoreSettings {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export async function saveStoreSettingsToServer(next: StoreSettings): Promise<StoreSettings> {
  const normalized = normalizeSettings(next);
  const urlSettings = `${ORDERS_BASE_URL}/settings`;
  const cabecerasJson = { 'Content-Type': 'application/json' };
  const cuerpoJson = JSON.stringify(normalized);
  const opcionesPatch: RequestInit = {
    method: 'PATCH',
    headers: cabecerasJson,
    body: cuerpoJson,
  };

  const res = await fetchConTokenAdmin(urlSettings, opcionesPatch);

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.detail || data?.message || 'No se pudo guardar en el servidor.');
  }

  const saved = normalizeSettings(data?.settings || normalized);
  currentSettings = saved;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Ignorar errores de almacenamiento local
    }
  }
  notifyListeners();
  return saved;
}

export function formatStoreWhatsappTemplate(
  settings: StoreSettings,
  vars: { cliente: string; pedido?: string }
): string {
  return settings.whatsappTemplate
    .replace(/\{cliente\}/g, vars.cliente || 'Cliente')
    .replace(/\{negocio\}/g, settings.businessName || DEFAULT_STORE_SETTINGS.businessName)
    .replace(/\{pedido\}/g, vars.pedido || 'pendiente');
}

