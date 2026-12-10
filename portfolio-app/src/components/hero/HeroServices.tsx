"use client";

import { TextLiveEditor } from "@/components/utils/LiveEditor";
import styles from "./HeroSection.module.css";

interface HeroServicesProps {
  label: string;
  services: string[];
  reelMeta: string;
}

/**
 * Middle-left services roster with tight vertical rhythm and reel stamp beneath.
 */
export function HeroServices({ label, services, reelMeta }: HeroServicesProps) {
  return (
    <div className={styles.servicesWrap}>
      <span className={styles.metaLabel}>{label}</span>
      <ul className={styles.servicesList}>
        {services.map((service) => (
          <li key={service} className={styles.serviceRow}>
            <TextLiveEditor id="servicesList">{service}</TextLiveEditor>
          </li>
        ))}
      </ul>
      <span className={styles.reelMetaUnderServices}>{reelMeta}</span>
    </div>
  );
}
