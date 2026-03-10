import styles from './PercentileGauge.module.css';

/**
 * @param {{
 *   percentile: number;
 *   grossSalary: number;
 * }} props
 */
export default function PercentileGauge({ percentile, grossSalary }) {
  const clampedPercentile = Math.min(99, Math.max(0, percentile));
  // Progress bar fill: percentile maps to 0–100% width
  const fillPercent = clampedPercentile;

  return (
    <section className={styles.root} aria-label="Bérarány a magyar munkavállalókhoz képest">
      <p className={styles.label}>
        A munkavállalók{' '}
        <strong className={styles.value}>{clampedPercentile}%</strong>
        -ánál magasabb a fizetésed
      </p>
      <div
        className={styles.track}
        role="img"
        aria-label={`A munkavállalók ${clampedPercentile}%-ánál magasabb`}
      >
        <div
          className={styles.fill}
          style={{ width: `${fillPercent}%` }}
        />
        <div
          className={styles.thumb}
          style={{ left: `${fillPercent}%` }}
          aria-hidden="true"
        />
      </div>
      <div className={styles.scale}>
        <span>Legalacsonyabb</span>
        <span>Átlag</span>
        <span>Legmagasabb</span>
      </div>
    </section>
  );
}
