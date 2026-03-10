import { useState, useMemo } from 'react';
import { CITIES_2026 } from '../../data/city-costs-2026';
import styles from './SalaryContext.module.css';

function formatHuf(amount) {
  return new Intl.NumberFormat('hu-HU').format(amount) + ' Ft';
}

const BUDGET_CATEGORIES = [
  { key: 'housing',   label: 'Lakhatás',    color: 'var(--color-bar-szja)' },
  { key: 'utilities', label: 'Rezsi',       color: 'var(--color-bar-tb)' },
  { key: 'groceries', label: 'Élelmiszer',  color: 'var(--color-bar-netto)' },
  { key: 'transport', label: 'Közlekedés',  color: 'var(--color-bar-transport)' },
  { key: 'leisure',   label: 'Szabadidő',   color: 'var(--color-bar-leisure)' },
];

export default function SalaryContext({ breakdown, percentile }) {
  const [cityId, setCityId] = useState('budapest');
  const [householdType, setHouseholdType] = useState('single');
  const [compareCityId, setCompareCityId] = useState('debrecen');

  const { city, compareCity, costs, totalCosts, savings, savingsPositive, equivalentNetto, powerDiffPct } = useMemo(() => {
    const city = CITIES_2026.find(c => c.id === cityId);
    const compareCity = CITIES_2026.find(c => c.id === compareCityId);
    const costs = city[householdType];
    const totalCosts = costs.housing + costs.utilities + costs.groceries + costs.transport + costs.leisure;
    const savings = breakdown.netto - totalCosts;
    const savingsPositive = savings >= 0;
    const equivalentNetto = Math.round(breakdown.netto * (compareCity.costIndex / city.costIndex));
    const rawDiff = ((equivalentNetto - breakdown.netto) / breakdown.netto) * 100;
    const powerDiffPct = Math.abs(Math.round(rawDiff));
    return { city, compareCity, costs, totalCosts, savings, savingsPositive, equivalentNetto, powerDiffPct };
  }, [cityId, householdType, compareCityId, breakdown.netto]);

  const housingRatio = (compareCity.single.housing / city.single.housing);

  const compareCities = CITIES_2026.filter(c => c.id !== cityId);

  const percentileLabel = Math.round(100 - percentile);

  return (
    <div className={styles.root}>

      {/* Story card */}
      <div className={`${styles.storyCard} ${savingsPositive ? styles.storyCardPositive : styles.storyCardNegative}`}>
        {savingsPositive ? (
          <p className={styles.storyText}>
            Nettó <strong className={styles.storyMono}>{formatHuf(breakdown.netto)}</strong> fizetésedből{' '}
            {city.name}en az alapvető kiadások után havi{' '}
            <strong className={styles.storyMono}>{formatHuf(savings)}</strong> marad.
            A fizetések felső <strong>{percentileLabel}%-ába</strong> tartozol.
          </p>
        ) : (
          <p className={styles.storyText}>
            Nettó <strong className={styles.storyMono}>{formatHuf(breakdown.netto)}</strong> fizetésed{' '}
            {city.name}en nem fedezi a becsült alapvető kiadásokat{' '}
            (<strong className={styles.storyMonoNeg}>{formatHuf(savings)}</strong> hiány).
            Más városban kedvezőbb az egyensúly.
          </p>
        )}
      </div>

      {/* Section 1: Lifestyle affordability */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Mire elég a fizetésed?</h2>

        <div className={styles.controls}>
          <select
            className={styles.citySelect}
            value={cityId}
            onChange={(e) => {
              const newCityId = e.target.value;
              setCityId(newCityId);
              if (compareCityId === newCityId) {
                const fallback = CITIES_2026.find(c => c.id !== newCityId);
                if (fallback) setCompareCityId(fallback.id);
              }
            }}
            aria-label="Város kiválasztása"
          >
            {CITIES_2026.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <div className={styles.householdToggle} role="group" aria-label="Háztartás típusa">
            <button
              type="button"
              className={householdType === 'single' ? `${styles.toggleBtn} ${styles.toggleBtnActive}` : styles.toggleBtn}
              onClick={() => setHouseholdType('single')}
            >
              Egyedülálló
            </button>
            <button
              type="button"
              className={householdType === 'family' ? `${styles.toggleBtn} ${styles.toggleBtnActive}` : styles.toggleBtn}
              onClick={() => setHouseholdType('family')}
            >
              Család
            </button>
          </div>
        </div>

        <div className={styles.budgetRows}>
          {BUDGET_CATEGORIES.map(({ key, label, color }) => {
            const amount = costs[key];
            const widthPct = Math.min((amount / breakdown.netto) * 100, 100);
            return (
              <div key={key} className={styles.budgetRow}>
                <div className={styles.budgetRowHeader}>
                  <span className={styles.budgetLabel}>{label}</span>
                  <span className={styles.budgetAmount}>{formatHuf(amount)}</span>
                </div>
                <div className={styles.barTrack}>
                  <div
                    className={styles.barFill}
                    style={{ width: `${widthPct}%`, backgroundColor: color }}
                  />
                </div>
              </div>
            );
          })}

          {/* Savings row */}
          <div className={`${styles.budgetRow} ${styles.savingsRow}`}>
            <div className={styles.budgetRowHeader}>
              <span className={styles.budgetLabel}>
                {savingsPositive ? 'Megtakarítás' : 'Hiány'}
              </span>
              <span
                className={`${styles.budgetAmount} ${styles.savingsAmount}`}
                style={{ color: savingsPositive ? 'var(--color-success)' : 'var(--color-danger)' }}
              >
                {savingsPositive ? '+' : ''}{formatHuf(savings)}
              </span>
            </div>
            {savingsPositive && (
              <div className={styles.barTrack}>
                <div
                  className={styles.barFill}
                  style={{
                    width: `${Math.min((savings / breakdown.netto) * 100, 100)}%`,
                    backgroundColor: 'var(--color-success)',
                  }}
                />
              </div>
            )}
          </div>
        </div>

        <p className={styles.sourceNote}>Forrás: becsült piaci adatok, 2026</p>
      </section>

      {/* Section 2: City comparison */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Városok összehasonlítása</h2>

        <div className={styles.compareCityControl}>
          <label className={styles.compareLabel} htmlFor="compare-city">
            Összehasonlítás:
          </label>
          <select
            id="compare-city"
            className={styles.citySelect}
            value={compareCityId}
            onChange={(e) => setCompareCityId(e.target.value)}
          >
            {compareCities.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className={styles.comparisonCards}>
          <div className={styles.compCard}>
            <span className={styles.compCityName}>{city.name}</span>
            <span className={styles.compCardLabel}>Nettó bér</span>
            <span className={styles.compCardValue}>{formatHuf(breakdown.netto)}</span>
          </div>
          <div className={`${styles.compCard} ${styles.compCardHighlight}`}>
            <span className={styles.compCityName}>{compareCity.name}</span>
            <span className={styles.compCardLabel}>Egyenértékű</span>
            <span className={styles.compCardValue}>{formatHuf(equivalentNetto)}</span>
            <span className={styles.compCardNote}>
              {equivalentNetto > breakdown.netto
                ? `${powerDiffPct}%-kal több vásárlóerő vidéken`
                : equivalentNetto < breakdown.netto
                  ? `${powerDiffPct}%-kal kevesebb vásárlóerő`
                  : 'Azonos vásárlóerő'}
            </span>
          </div>
        </div>

        <p className={styles.housingCallout}>
          A lakhatás {city.name}en{' '}
          <strong>{housingRatio.toFixed(1)}×</strong>{' '}
          {housingRatio > 1 ? 'drágább' : 'olcsóbb'}, mint {compareCity.name}en.
        </p>
      </section>
    </div>
  );
}
