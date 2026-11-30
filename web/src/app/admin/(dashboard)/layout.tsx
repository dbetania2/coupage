'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminAssistantWidget from '@/components/admin/AdminAssistantWidget';
import { AiAssistantProvider } from '@/features/ai/useAiAssistant';
import '../admin.css';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    // Verificación de autenticación (Criterio de Aceptación T12)
    const token = typeof window !== 'undefined'
      ? localStorage.getItem('coupage_access_token') || localStorage.getItem('token') || localStorage.getItem('access_token')
      : null;
    
    // Si no hay token, redirigir inmediatamente a la pantalla de login limpia
    if (!token) {
      router.replace('/admin/login');
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsAuthorized(true);
    }
  }, [router]);

  // Si no está autorizado aún, no renderizar el panel ni el sidebar para evitar flash visual
  if (!isAuthorized) {
    return (
      <div className="admin-auth-loader">
        <p>Verificando credenciales...</p>
      </div>
    );
  }

  return (
    <AiAssistantProvider>
      <div className="admin-layout-container">
        {/* Sidebar fijo a la izquierda */}
        <AdminSidebar />

        {/* Área derecha: barra superior dedicada para el Asistente + contenido sin superposiciones */}
        <div className="admin-workspace">
          <AdminAssistantWidget />
          <main className="admin-main">
            {children}
          </main>
        </div>
      </div>
    </AiAssistantProvider>
  );
}
