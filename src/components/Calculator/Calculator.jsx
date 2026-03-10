import { useState, useMemo, useCallback } from 'react';
import { calculateFromBrutto } from '../../utils/salary';
import { getPercentile } from '../../utils/percentiles';
import SalaryBreakdown from '../SalaryBreakdown/SalaryBreakdown';
import PercentileGauge from '../PercentileGauge/PercentileGauge';
import SalaryContext from '../SalaryContext/SalaryContext';
import { FEATURES } from '../../config/features';
import styles from './Calculator.module.css';

const SLIDER_MIN = 0;
const SLIDER_MAX = 3_000_000;
const SLIDER_STEP = 10_000;
const DEFAULT_BRUTTO = 700_000;

const DEFAULT_OPTIONS = {
  childCount: 0,
  isUnder25: false,
  isMotherUnder30: false,
  isMotherOf2Plus: false,
  isNETAK: false,
  taxYear: 2026,
};

function formatHuf(amount) {
  return new Intl.NumberFormat('hu-HU').format(amount) + ' Ft';
}

function MunkaaltatoPanel({ breakdown }) {
  return (
    <dl className={styles.munkaaltatoList}>
      <div className={styles.munkaaltatoItem}>
        <dt>Bruttó bér</dt>
        <dd>{formatHuf(breakdown.brutto)}</dd>
      </div>
      <div className={styles.munkaaltatoItem}>
        <dt>SZOCHO (13%)</dt>
        <dd>{formatHuf(breakdown.szocho)}</dd>
      </div>
      <div className={`${styles.munkaaltatoItem} ${styles.munkaaltatoTotal}`}>
        <dt>Összes munkáltatói költség</dt>
        <dd>{formatHuf(breakdown.munkaaltatoiKoltseg)}</dd>
      </div>
    </dl>
  );
}

function formatThousands(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export default function Calculator() {
  const [salary, setSalary] = useState(DEFAULT_BRUTTO);
  const [rawInput, setRawInput] = useState(formatThousands(DEFAULT_BRUTTO));
  const [options, setOptions] = useState(DEFAULT_OPTIONS);
  const [activeTab, setActiveTab] = useState('bontas');
  const [showCredits, setShowCredits] = useState(false);

  const breakdown = useMemo(() => {
    return calculateFromBrutto(salary, options);
  }, [salary, options]);

  const percentile = useMemo(() => {
    return getPercentile(breakdown.brutto);
  }, [breakdown.brutto]);

  const handleSliderChange = useCallback((e) => {
    const val = e.target.valueAsNumber;
    setSalary(val);
    setRawInput(formatThousands(val));
  }, []);

  const handleInputChange = useCallback((e) => {
    const digits = e.target.value.replace(/\D/g, '');
    const num = parseInt(digits, 10);
    if (!isNaN(num)) {
      setSalary(Math.min(num, SLIDER_MAX));
      setRawInput(formatThousands(num));
    } else {
      setRawInput('');
    }
  }, []);

  const handleInputBlur = useCallback(() => {
    const num = parseInt(rawInput.replace(/\D/g, ''), 10);
    if (isNaN(num) || num < 0) {
      setSalary(0);
      setRawInput('0');
    } else {
      const clamped = Math.min(num, SLIDER_MAX);
      setSalary(clamped);
      setRawInput(formatThousands(clamped));
    }
  }, [rawInput]);

  const handleOptionChange = useCallback((key, value) => {
    setOptions((prev) => ({ ...prev, [key]: value }));
  }, []);

  return (
    <div className={styles.root}>

      {/* 1. Dark header section */}
      <div className={styles.header}>
        <h1 className={styles.appTitle}>
          <img src="/logo.svg" alt="BérTükör" />
        </h1>
        <label htmlFor="salary-input" className={styles.salaryLabel}>
          Havi bruttó bér
        </label>

        <div className={styles.salaryDisplay}>
          <input
            id="salary-input"
            type="text"
            inputMode="numeric"
            className={styles.salaryInput}
            value={rawInput}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            onFocus={(e) => e.target.select()}
            aria-label="Bruttó fizetés forintban"
          />
          <span className={styles.currency}>Ft</span>
        </div>

        <hr className={styles.rule} />
        <div>
          <input
            type="range"
            className={styles.sliderRoot}
            min={SLIDER_MIN}
            max={SLIDER_MAX}
            step={SLIDER_STEP}
            value={Math.min(salary, SLIDER_MAX)}
            onChange={handleSliderChange}
            aria-label="Bruttó fizetés csúszka"
          />
          <div className={styles.sliderLabels}>
            <span>0</span>
            <span>3M</span>
          </div>
        </div>

        <button className={styles.creditsBtn} onClick={() => setShowCredits(true)}>
          Kedvezmények beállítása
          <span className={styles.creditsBtnChevron}>›</span>
        </button>
      </div>

      {/* 2. Result cards */}
      <div className={styles.resultCards} aria-live="polite">
        <div className={styles.cardNetto}>
          <span className={styles.cardLabel}>Nettó</span>
          <span className={styles.cardValue}>{formatHuf(breakdown.netto)}</span>
        </div>
        <div className={styles.cardLevonasok}>
          <span className={styles.cardLabel}>Levonások</span>
          <span className={styles.cardValue}>{formatHuf(breakdown.szja + breakdown.tbJarulekek)}</span>
        </div>
      </div>

      {/* 3. Tab bar */}
      <div className={styles.tabs} role="tablist">
        <button
          role="tab"
          aria-selected={activeTab === 'bontas'}
          className={activeTab === 'bontas' ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          onClick={() => setActiveTab('bontas')}
        >
          Bontás
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'rangsor'}
          className={activeTab === 'rangsor' ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          onClick={() => setActiveTab('rangsor')}
        >
          Rangsor
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'munkaltato'}
          className={activeTab === 'munkaltato' ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          onClick={() => setActiveTab('munkaltato')}
        >
          Munkáltató
        </button>
        {FEATURES.salaryContext && (
          <button
            role="tab"
            aria-selected={activeTab === 'kontextus'}
            className={activeTab === 'kontextus' ? `${styles.tab} ${styles.tabActive}` : styles.tab}
            onClick={() => setActiveTab('kontextus')}
          >
            Kontextus
          </button>
        )}
      </div>

      {/* 4. Tab panels */}
      <div className={styles.tabContent}>
        {activeTab === 'bontas' && <SalaryBreakdown breakdown={breakdown} />}
        {activeTab === 'rangsor' && <PercentileGauge percentile={percentile} grossSalary={breakdown.brutto} />}
        {activeTab === 'munkaltato' && <MunkaaltatoPanel breakdown={breakdown} />}
        {activeTab === 'kontextus' && FEATURES.salaryContext && (
          <SalaryContext breakdown={breakdown} percentile={percentile} />
        )}
      </div>

      {/* 5. Credits overlay */}
      <div
        className={`${styles.creditsOverlay}${showCredits ? ` ${styles.creditsOverlayVisible}` : ''}`}
        onClick={(e) => { if (e.target === e.currentTarget) setShowCredits(false); }}
        aria-hidden={!showCredits}
      >
          <div className={styles.creditsPanel}>
            <div className={styles.creditsPanelHeader}>
              <h2 className={styles.creditsPanelTitle}>Kedvezmények</h2>
              <button
                className={styles.creditsPanelClose}
                onClick={() => setShowCredits(false)}
                aria-label="Bezárás"
              >
                ✕
              </button>
            </div>

            <div className={styles.creditsContent}>
              <div className={styles.creditRow}>
                <span className={styles.creditLabel}>
                  Eltartott gyermekek száma
                </span>
                <div className={styles.childStepper}>
                  <button
                    type="button"
                    className={styles.stepperBtn}
                    aria-label="Csökkentés"
                    disabled={options.childCount === 0}
                    onClick={() => handleOptionChange('childCount', options.childCount - 1)}
                  >−</button>
                  <span className={styles.stepperValue} aria-live="polite">
                    {options.childCount}
                  </span>
                  <button
                    type="button"
                    className={styles.stepperBtn}
                    aria-label="Növelés"
                    disabled={options.childCount === 10}
                    onClick={() => handleOptionChange('childCount', options.childCount + 1)}
                  >+</button>
                </div>
              </div>

              <div className={styles.creditRow}>
                <label className={styles.creditLabel} htmlFor="under25">
                  <input
                    id="under25"
                    type="checkbox"
                    className={styles.checkbox}
                    checked={options.isUnder25}
                    onChange={(e) => handleOptionChange('isUnder25', e.target.checked)}
                  />
                  25 év alatti (SZJA-mentesség)
                </label>
              </div>

              <div className={styles.creditRow}>
                <label className={styles.creditLabel} htmlFor="mother-under30">
                  <input
                    id="mother-under30"
                    type="checkbox"
                    className={styles.checkbox}
                    checked={options.isMotherUnder30}
                    onChange={(e) => handleOptionChange('isMotherUnder30', e.target.checked)}
                  />
                  30 év alatti anyák kedvezménye
                </label>
              </div>

              <div className={styles.creditRow}>
                <label className={styles.creditLabel} htmlFor="mother-of-2-plus">
                  <input
                    id="mother-of-2-plus"
                    type="checkbox"
                    className={styles.checkbox}
                    checked={options.isMotherOf2Plus}
                    onChange={(e) => handleOptionChange('isMotherOf2Plus', e.target.checked)}
                  />
                  Kétgyermekes anyák kedvezménye (40 év alatt)
                </label>
              </div>

              <div className={styles.creditRow}>
                <label className={styles.creditLabel} htmlFor="netak">
                  <input
                    id="netak"
                    type="checkbox"
                    className={styles.checkbox}
                    checked={options.isNETAK}
                    onChange={(e) => handleOptionChange('isNETAK', e.target.checked)}
                  />
                  NÉTAK (3+ gyermekes anyák)
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}
