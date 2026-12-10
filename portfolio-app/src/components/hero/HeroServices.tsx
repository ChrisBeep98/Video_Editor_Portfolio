import type { CSSProperties } from "react";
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
      <span className={styles.metaLabel}>
        <span className={styles.textBirthTrack}>
          <span
            className={styles.textBirthClean}
            style={{ "--enter-delay": "1720ms" } as CSSProperties}
          >
            {label}
          </span>
        </span>
      </span>
      <ul className={styles.servicesList}>
        {services.map((service, index) => (
          <li key={service} className={styles.serviceRow}>
            <span
              className={styles.serviceRowBirth}
              style={
                {
                  "--enter-delay": `${1820 + index * 105}ms`,
                } as CSSProperties
              }
            >
              <span className={styles.serviceRowInner}>{service}</span>
            </span>
          </li>
        ))}
      </ul>
      <span className={styles.reelMetaUnderServices}>
        <span className={styles.textBirthTrack}>
          <span
            className={styles.textBirthClean}
            style={{ "--enter-delay": "2370ms" } as CSSProperties}
          >
            {reelMeta}
          </span>
        </span>
      </span>
    </div>
  );
}
