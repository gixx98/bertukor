import styles from './SalaryBreakdown.module.css';

function formatHuf(amount) {
  return new Intl.NumberFormat('hu-HU').format(amount) + ' Ft';
}

/**
 * @param {{
 *   label: string;
 *   amount: number;
 *   brutto: number;
 *   barClass: string;
 * }} props
 */
function BreakdownRow({ label, amount, brutto, barClass }) {
  const pct = brutto > 0 ? Math.min((amount / brutto) * 100, 100) : 0;
  return (
    <div className={styles.row}>
      <div className={styles.rowHeader}>
        <span className={styles.rowLabel}>{label}</span>
        <span className={styles.rowValue}>{formatHuf(amount)}</span>
      </div>
      <div className={styles.barTrack}>
        <div className={`${styles.barFill} ${barClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/**
 * @param {{
 *   breakdown: import('../../utils/salary').SalaryBreakdown
 * }} props
 */
export default function SalaryBreakdown({ breakdown }) {
  const { brutto, szja, tbJarulekek, netto } = breakdown;

  return (
    <section aria-live="polite" aria-label="Fizetési részletezés">
      <div className={styles.rows}>
        <BreakdownRow label="SZJA (15%)" amount={szja} brutto={brutto} barClass={styles.barSzja} />
        <BreakdownRow label="TB Járulék (18,5%)" amount={tbJarulekek} brutto={brutto} barClass={styles.barTb} />
        <BreakdownRow label="Nettó bér (66,5%)" amount={netto} brutto={brutto} barClass={styles.barNetto} />
      </div>

      <div className={styles.stackedBar}>
        <div className={styles.stackedSzja} style={{ flex: szja }} />
        <div className={styles.stackedTb} style={{ flex: tbJarulekek }} />
        <div className={styles.stackedNetto} style={{ flex: netto }} />
      </div>
      <div className={styles.stackedLabels}>
        <span className={styles.labelSzja}>SZJA</span>
        <span className={styles.labelTb}>TB Járulék</span>
        <span className={styles.labelNetto}>Nettó bér</span>
      </div>
    </section>
  );
}
