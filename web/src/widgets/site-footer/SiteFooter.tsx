'use client';

import React from 'react';
import Link from 'next/link';
import Container from '@/shared/ui/Container';
import NewsletterForm from '@/features/newsletter/ui/NewsletterForm';
import { usePublicStoreSettings } from '@/shared/lib/storeSettings';
import { buildWhatsappUrl } from '@/shared/lib/whatsapp';
import styles from './SiteFooter.module.css';

export default function SiteFooter() {
  const storeSettings = usePublicStoreSettings();
  const storeWhatsappUrl = buildWhatsappUrl(
    storeSettings.whatsappPhone,
    `Hola ${storeSettings.businessName}, quería hacer una consulta sobre el catálogo.`
  );

  return (
    <footer className={styles.footer}>
      <Container size="default">
        {/* Fila principal: Suscripción a la izquierda, Links a la derecha */}
        <div className={styles.topSection}>
          <div className={styles.newsletterBlock}>
            <h3 className={styles.newsletterTitle}>Suscríbase al Club Privado</h3>
            <p className={styles.newsletterDesc}>
              ACCESO PRIORITARIO A EDICIONES LIMITADAS, CATAS PRIVADAS Y ASIGNACIONES DE BODEGAS EMBLEMÁTICAS.
            </p>
            <NewsletterForm />
          </div>

          <div className={styles.linksNav}>
            <div className={styles.linkColumn}>
              <h4 className={styles.columnTitle}>BODEGA</h4>
              <ul className={styles.linkList}>
                <li><Link href="#bodega">Grandes Reservas</Link></li>
                <li><Link href="#bodega">Vinos de Terruño</Link></li>
                <li><Link href="#bodega">Blancos de Guarda</Link></li>
                <li><Link href="#bodega">Champagnes de Autor</Link></li>
              </ul>
            </div>

            <div className={styles.linkColumn}>
              <h4 className={styles.columnTitle}>ATELIER</h4>
              <ul className={styles.linkList}>
                <li><Link href="#atelier">Afinado de Quesos</Link></li>
                <li><Link href="#atelier">Ibéricos de Bellota</Link></li>
                <li><Link href="#atelier">Cofres Gourmet</Link></li>
                <li><Link href="#atelier">Club Selección</Link></li>
              </ul>
            </div>

            <div className={styles.linkColumn}>
              <h4 className={styles.columnTitle}>CONTACTO &amp; RETIRO</h4>
              <ul className={styles.linkList}>
                <li><span>{storeSettings.pickupAddress}</span></li>
                <li><span>{storeSettings.openingHours}</span></li>
                {storeWhatsappUrl && (
                  <li>
                    <a href={storeWhatsappUrl} target="_blank" rel="noopener noreferrer">
                      WhatsApp: {storeSettings.whatsappPhone}
                    </a>
                  </li>
                )}
                <li><Link href="/catalogo">Catálogo Completo</Link></li>
                <li><Link href="/admin/login">Acceso Personal / Admin</Link></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Sello / Emblema central y marca de agua tipográfica */}
        <div className={styles.emblemDivider}>
          <span className={styles.dividerLine} />
          <Link href="/" className={styles.footerLogoLink} aria-label="Volver al inicio">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/brand/tgg.png"
              alt="Sello Tu Gusto Gourmet"
              className={styles.footerLogo}
            />
          </Link>
          <span className={styles.dividerLine} />
        </div>

        <div className={styles.watermarkWrapper}>
          <span className={styles.watermark}>TU GUSTO</span>
        </div>

        {/* Barra legal final */}
        <div className={styles.bottomBar}>
          <p className={styles.copyright}>
            © {new Date().getFullYear()} {storeSettings.businessName}. Todos los derechos reservados.
          </p>
          <div className={styles.legalLinks}>
            <Link href="/aviso-legal">Aviso Legal</Link>
            <Link href="/privacidad">Política de Privacidad</Link>
            <Link href="/cookies">Gestión de Cookies</Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}

