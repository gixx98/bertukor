import styles from './SalaryBreakdown.module.css';

const MONTHLY_HOURS = 174;  // HU standard: 8h × ~21.75 working days

function formatHuf(amount) {
  return new Intl.NumberFormat('hu-HU').format(amount) + ' Ft';
}

/**
 * @param {{
 *   label: string;
 *   amount: number;
 *   brutto: number;
 *   barClass: string;
 *   description?: string;
 * }} props
 */
function BreakdownRow({ label, amount, brutto, barClass, description }) {
  const pct = brutto > 0 ? Math.min((amount / brutto) * 100, 100) : 0;
  const rowHourly = Math.round(amount / MONTHLY_HOURS);
  const rowDaily  = Math.round(amount / (MONTHLY_HOURS / 8));
  const rowYearly = amount * 12;
  return (
    <div className={styles.row}>
      <div className={styles.rowHeader}>
        <span className={styles.rowLabel}>{label}</span>
        <span className={styles.rowValue}>{formatHuf(amount)}</span>
      </div>
      <div className={styles.barTrack}>
        <div className={`${styles.barFill} ${barClass}`} style={{ width: `${pct}%` }} />
      </div>
      {description && (
        <>
          <p className={styles.rowDescription}>{description}</p>
          <div className={styles.rowTimeStats}>
            <div className={styles.rowTimeStat}>
              <span className={styles.rowTimeLabel}>Óránként</span>
              <span className={styles.rowTimeValue}>{formatHuf(rowHourly)}</span>
            </div>
            <div className={styles.rowTimeStat}>
              <span className={styles.rowTimeLabel}>Naponta</span>
              <span className={styles.rowTimeValue}>{formatHuf(rowDaily)}</span>
            </div>
            <div className={styles.rowTimeStat}>
              <span className={styles.rowTimeLabel}>Évente</span>
              <span className={styles.rowTimeValue}>{formatHuf(rowYearly)}</span>
            </div>
          </div>
        </>
      )}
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

  const hourly = Math.round(netto / MONTHLY_HOURS);
  const daily  = Math.round(netto / (MONTHLY_HOURS / 8));
  const yearly = netto * 12;

  return (
    <section aria-live="polite" aria-label="Fizetési részletezés">
      <div className={styles.timeBreakdown}>
        <div className={styles.timeCard}>
          <span className={styles.timeLabel}>Óránként</span>
          <span className={styles.timeValue}>{formatHuf(hourly)}</span>
        </div>
        <div className={styles.timeCard}>
          <span className={styles.timeLabel}>Naponta</span>
          <span className={styles.timeValue}>{formatHuf(daily)}</span>
        </div>
        <div className={styles.timeCard}>
          <span className={styles.timeLabel}>Évente</span>
          <span className={styles.timeValue}>{formatHuf(yearly)}</span>
        </div>
      </div>
      <div className={styles.rows}>
        <BreakdownRow
          label="SZJA (15%)"
          amount={szja}
          brutto={brutto}
          barClass={styles.barSzja}
          description="Személyi jövedelemadó — az állam ebből finanszírozza az oktatást, az egészségügyet és az infrastruktúrát."
        />
        <BreakdownRow
          label="TB Járulék (18,5%)"
          amount={tbJarulekek}
          brutto={brutto}
          barClass={styles.barTb}
          description="Társadalombiztosítási járulék — nyugdíjra, egészségbiztosításra és táppénzre fordítják."
        />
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
