import React, { useState, useEffect, useCallback, useMemo } from 'react';

// Google Fonts
const FONTS_STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600&family=Syne:wght@600;700&display=swap');
`;

const WORKDAYS = 250;
const PROJECTION_YEARS = 3;

const SECTION_CONFIG = [
  { id: 'support', title: 'Customer Support' },
  { id: 'coaching', title: 'Sales Coaching' },
  { id: 'development', title: 'Sales Development' },
];

const DEFAULT_SECTION = {
  employees: '10',
  annualCostPerEmployee: '45000',
  conversationsPerDay: '30',
  percentShifted: 25,
  automatedCostPerConversation: '1',
};

const TOOLTIPS = {
  employees: 'Número de empleados en este departamento',
  annualCostPerEmployee: 'Coste anual total por empleado (salario + beneficios)',
  conversationsPerDay: 'Promedio de conversaciones que maneja cada empleado al día',
  percentShifted: 'Porcentaje de conversaciones que se automatizarían',
  automatedCostPerConversation: 'Coste estimado por conversación automatizada (ej. chatbot, IA)',
};

function formatCurrency(value) {
  if (value == null || isNaN(value)) return '$0';
  return '$' + Math.round(value).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function formatPercent(value) {
  if (value == null || isNaN(value)) return '0%';
  return value.toFixed(1) + '%';
}

function Tooltip({ text }) {
  const [show, setShow] = useState(false);
  return (
    <span
      className="tooltip-wrapper"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      <span className="tooltip-icon">?</span>
      {show && <span className="tooltip-content">{text}</span>}
    </span>
  );
}

function AnimatedNumber({ value, className = '' }) {
  const [key, setKey] = useState(0);
  useEffect(() => {
    setKey((k) => k + 1);
  }, [value]);
  return (
    <span key={key} className={`animated-number ${className}`}>
      {formatCurrency(value)}
    </span>
  );
}

function SectionCard({ id, title, active, onToggle, expanded, onExpand, children }) {
  return (
    <div className={`section-card ${active ? 'active' : ''} ${expanded ? 'expanded' : ''}`}>
        <div className="section-header" onClick={() => onExpand(!expanded)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onExpand(!expanded)}>
        <div className="section-header-left">
          <button
            type="button"
            className={`toggle-pill ${active ? 'on' : ''}`}
            onClick={(e) => { e.stopPropagation(); onToggle(!active); }}
            aria-pressed={active}
          >
            <span className="toggle-track">
              <span className="toggle-thumb" />
            </span>
          </button>
          <h2 className="section-title">{title}</h2>
        </div>
        <button
          type="button"
          className="collapse-btn"
          onClick={(e) => { e.stopPropagation(); onExpand(!expanded); }}
          aria-expanded={expanded}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d={expanded ? 'M18 15l-6-6-6 6' : 'M6 9l6 6 6-6'} />
          </svg>
        </button>
      </div>
      {active && (
        <div className="section-content">
          {children}
        </div>
      )}
    </div>
  );
}

function NumberInput({ value, onChange, min = 0, placeholder, label, tooltip, invalid }) {
  const handleChange = (e) => {
    const v = e.target.value;
    if (v === '' || v === '-') {
      onChange(v);
      return;
    }
    const num = parseFloat(v);
    if (!isNaN(num) && num >= min) {
      onChange(v);
    } else if (num < min) {
      onChange(String(min));
    }
  };

  return (
    <div className="input-group">
      <label>
        {label}
        <Tooltip text={tooltip} />
      </label>
      <input
        type="number"
        value={value}
        onChange={handleChange}
        onBlur={(e) => {
          const v = parseFloat(e.target.value);
          if (e.target.value !== '' && !isNaN(v) && v < min) onChange(String(min));
        }}
        min={min}
        placeholder={placeholder}
        className={invalid ? 'invalid' : ''}
      />
    </div>
  );
}

function SliderInput({ value, onChange, label, tooltip }) {
  return (
    <div className="input-group slider-group">
      <label>
        {label}
        <Tooltip text={tooltip} />
      </label>
      <div className="slider-container">
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="slider"
        />
        <span className="slider-value">{value}%</span>
      </div>
    </div>
  );
}

export default function App() {
  const [sections, setSections] = useState(() =>
    SECTION_CONFIG.reduce((acc, { id }) => {
      acc[id] = {
        ...DEFAULT_SECTION,
        active: true,
        expanded: true,
      };
      return acc;
    }, {})
  );

  const updateSection = useCallback((id, updates) => {
    setSections((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...updates },
    }));
  }, []);

  const calcSection = useCallback((data) => {
    const emp = Math.max(0, Number(data.employees) || 0);
    const annCost = Math.max(0, Number(data.annualCostPerEmployee) || 0);
    const conv = Math.max(0, Number(data.conversationsPerDay) || 0);
    const pct = Math.max(0, Math.min(100, Number(data.percentShifted) || 0));
    const autoCost = Math.max(0, Number(data.automatedCostPerConversation) || 0);

    const totalAnnualConversations = emp * conv * WORKDAYS;
    const shiftedConversations = totalAnnualConversations * (pct / 100);
    const currentCost = emp * annCost * (pct / 100);
    const automatedCost = shiftedConversations * autoCost;
    const annualSavings = currentCost - automatedCost;
    const threeYearSavings = annualSavings * PROJECTION_YEARS;
    const roi = currentCost > 0 ? (annualSavings / currentCost) * 100 : null;

    return {
      totalAnnualConversations,
      shiftedConversations,
      currentCost,
      automatedCost,
      annualSavings,
      threeYearSavings,
      roi,
    };
  }, []);

  const threeYearTotal = useMemo(() => {
    return SECTION_CONFIG.reduce((sum, { id }) => {
      const s = sections[id];
      if (!s?.active) return sum;
      const calc = calcSection(s);
      return sum + calc.threeYearSavings;
    }, 0);
  }, [sections, calcSection]);

  const handleReset = useCallback(() => {
    if (window.confirm('¿Restablecer todos los valores? Se perderán los datos actuales.')) {
      setSections((prev) =>
        SECTION_CONFIG.reduce((acc, { id }) => {
          acc[id] = {
            ...DEFAULT_SECTION,
            active: prev[id]?.active ?? true,
            expanded: prev[id]?.expanded ?? true,
          };
          return acc;
        }, {})
      );
    }
  }, []);

  const handleDownload = useCallback(() => {
    const lines = [
      'ROI Calculator - Report',
      `Generated: ${new Date().toLocaleString()}`,
      '',
      '--- Summary ---',
      `3-Year Total Net Savings: ${formatCurrency(threeYearTotal)}`,
      '',
    ];

    SECTION_CONFIG.forEach(({ id, title }) => {
      const s = sections[id];
      if (!s?.active) return;
      const c = calcSection(s);
      lines.push(`--- ${title} ---`);
      lines.push(`Employees: ${s.employees}`);
      lines.push(`Annual cost per employee: ${formatCurrency(s.annualCostPerEmployee)}`);
      lines.push(`Conversations per day: ${s.conversationsPerDay}`);
      lines.push(`% shifted to automation: ${s.percentShifted}%`);
      lines.push(`Automated cost per conversation: ${formatCurrency(s.automatedCostPerConversation)}`);
      lines.push(`Total Annual Conversations: ${c.totalAnnualConversations.toLocaleString()}`);
      lines.push(`Shifted Conversations: ${c.shiftedConversations.toLocaleString()}`);
      lines.push(`Current Cost: ${formatCurrency(c.currentCost)}`);
      lines.push(`Automated Cost: ${formatCurrency(c.automatedCost)}`);
      lines.push(`Annual Savings: ${formatCurrency(c.annualSavings)}`);
      lines.push(`3-Year Savings: ${formatCurrency(c.threeYearSavings)}`);
      lines.push(`ROI: ${c.roi != null ? formatPercent(c.roi) : 'N/A'}`);
      lines.push('');
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `roi-report-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [sections, threeYearTotal, calcSection]);

  return (
    <>
      <style>{FONTS_STYLE}</style>
      <style>{`
        :root {
          --bg: #0A0F1E;
          --card: #111827;
          --border: rgba(0, 212, 255, 0.2);
          --accent: #00D4FF;
          --accent-glow: rgba(0, 212, 255, 0.4);
          --success: #10B981;
          --error: #EF4444;
          --text: #E5E7EB;
          --text-muted: #9CA3AF;
        }

        * { box-sizing: border-box; }
        body { margin: 0; background: var(--bg); color: var(--text); font-family: 'DM Sans', sans-serif; min-height: 100vh; }
        #root { min-height: 100vh; }

        .app {
          max-width: 1100px;
          margin: 0 auto;
          padding: 0 20px 80px;
        }

        .header-sticky {
          position: sticky;
          top: 0;
          z-index: 100;
          background: rgba(10, 15, 30, 0.85);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border);
          padding: 20px 0;
          margin: 0 -20px 32px;
          padding-left: 20px;
          padding-right: 20px;
        }

        .header-inner {
          max-width: 1100px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
        }

        .header-title {
          font-family: 'Syne', sans-serif;
          font-size: 1.5rem;
          font-weight: 700;
          margin: 0;
        }

        .header-total-wrapper {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
        }

        .header-label {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .header-total {
          font-family: 'DM Mono', monospace;
          font-size: clamp(1.5rem, 4vw, 2.25rem);
          color: var(--accent);
          text-shadow: 0 0 20px var(--accent-glow);
        }

        .header-total.negative { color: var(--error); }

        .animated-number {
          animation: numberPop 0.35s ease;
        }

        @keyframes numberPop {
          0% { transform: scale(1.15); opacity: 0.7; }
          100% { transform: scale(1); opacity: 1; }
        }

        .header-actions {
          display: flex;
          gap: 12px;
        }

        .btn {
          font-family: 'DM Sans', sans-serif;
          padding: 10px 20px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
          font-size: 0.9rem;
        }

        .btn-primary {
          background: linear-gradient(135deg, var(--accent), #0099cc);
          color: var(--bg);
        }
        .btn-primary:hover { opacity: 0.9; transform: translateY(-1px); }

        .btn-secondary {
          background: transparent;
          color: var(--accent);
          border: 1px solid var(--border);
        }
        .btn-secondary:hover { background: rgba(0, 212, 255, 0.1); }

        .hero {
          text-align: center;
          margin-bottom: 40px;
        }

        .hero h1 {
          font-family: 'Syne', sans-serif;
          font-size: clamp(2rem, 5vw, 3rem);
          font-weight: 700;
          margin: 0 0 12px;
          background: linear-gradient(135deg, var(--text), var(--accent));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero p {
          color: var(--text-muted);
          font-size: 1.1rem;
          margin: 0;
        }

        .section-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 16px;
          margin-bottom: 20px;
          overflow: hidden;
          transition: all 0.3s ease;
          animation: sectionEnter 0.5s ease backwards;
        }

        .section-card:nth-child(1) { animation-delay: 0.1s; }
        .section-card:nth-child(2) { animation-delay: 0.2s; }
        .section-card:nth-child(3) { animation-delay: 0.3s; }

        @keyframes sectionEnter {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .section-card.active {
          box-shadow: 0 0 30px rgba(0, 212, 255, 0.08);
        }

        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 24px;
          cursor: pointer;
          transition: background 0.2s;
        }
        .section-header:hover { background: rgba(255,255,255,0.02); }

        .section-header-left { display: flex; align-items: center; gap: 16px; }

        .toggle-pill {
          background: transparent;
          border: none;
          cursor: pointer;
          padding: 0;
        }

        .toggle-track {
          display: block;
          width: 48px;
          height: 26px;
          background: rgba(255,255,255,0.15);
          border-radius: 13px;
          position: relative;
          transition: all 0.3s;
        }

        .toggle-pill.on .toggle-track {
          background: var(--accent);
          box-shadow: 0 0 16px var(--accent-glow);
        }

        .toggle-thumb {
          position: absolute;
          top: 3px;
          left: 3px;
          width: 20px;
          height: 20px;
          background: white;
          border-radius: 50%;
          transition: transform 0.3s;
        }

        .toggle-pill.on .toggle-thumb { transform: translateX(22px); }

        .section-title {
          font-family: 'Syne', sans-serif;
          font-size: 1.25rem;
          font-weight: 600;
          margin: 0;
        }

        .collapse-btn {
          background: none;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          padding: 8px;
          transition: transform 0.3s;
        }

        .section-card.expanded .collapse-btn { transform: rotate(180deg); }

        .section-content {
          padding: 0 24px 24px;
          animation: slideDown 0.3s ease;
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .inputs-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px 24px;
          margin-bottom: 24px;
        }

        @media (max-width: 640px) {
          .inputs-grid { grid-template-columns: 1fr; }
        }

        .input-group label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.9rem;
          margin-bottom: 8px;
          color: var(--text-muted);
        }

        .input-group input[type="number"],
        .input-group input[type="text"] {
          width: 100%;
          padding: 12px 16px;
          background: rgba(0,0,0,0.3);
          border: 1px solid var(--border);
          border-radius: 8px;
          color: var(--text);
          font-family: 'DM Mono', monospace;
          font-size: 1rem;
        }

        .input-group input:focus {
          outline: none;
          border-color: var(--accent);
          box-shadow: 0 0 0 2px rgba(0, 212, 255, 0.2);
        }

        .input-group input.invalid {
          border-color: var(--error);
        }

        .slider-group .slider-container {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .slider {
          flex: 1;
          -webkit-appearance: none;
          height: 8px;
          background: rgba(255,255,255,0.1);
          border-radius: 4px;
        }

        .slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 22px;
          height: 22px;
          background: linear-gradient(135deg, var(--accent), #0099cc);
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 0 12px var(--accent-glow);
        }

        .slider::-moz-range-thumb {
          width: 22px;
          height: 22px;
          background: linear-gradient(135deg, var(--accent), #0099cc);
          border-radius: 50%;
          cursor: pointer;
          border: none;
        }

        .slider-value {
          font-family: 'DM Mono', monospace;
          min-width: 48px;
          color: var(--accent);
          font-weight: 600;
        }

        .tooltip-wrapper { position: relative; }
        .tooltip-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 18px;
          height: 18px;
          background: rgba(0,212,255,0.2);
          color: var(--accent);
          border-radius: 50%;
          font-size: 11px;
          cursor: help;
        }
        .tooltip-content {
          position: absolute;
          bottom: 100%;
          left: 50%;
          transform: translateX(-50%);
          margin-bottom: 6px;
          padding: 8px 12px;
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 8px;
          font-size: 0.8rem;
          color: var(--text);
          white-space: nowrap;
          max-width: 220px;
          white-space: normal;
          z-index: 10;
        }

        .roi-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.9rem;
        }

        .roi-table th {
          text-align: left;
          padding: 12px 16px;
          color: var(--text-muted);
          font-weight: 500;
          border-bottom: 1px solid var(--border);
        }

        .roi-table td {
          padding: 12px 16px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          font-family: 'DM Mono', monospace;
        }

        .roi-table tr:last-child td { border-bottom: none; }

        .value-positive { color: var(--success); }
        .value-negative { color: var(--error); }
        .value-neutral { color: var(--text); }

        .section-card:not(.expanded) .section-content { display: none; }
      `}</style>

      <div className="app">
        <header className="header-sticky">
          <div className="header-inner">
            <h1 className="header-title">ROI Calculator</h1>
            <div className="header-total-wrapper">
              <span className="header-label">3-Year Total Net Savings</span>
              <span className={`header-total ${threeYearTotal < 0 ? 'negative' : ''}`}>
                <AnimatedNumber value={threeYearTotal} />
              </span>
            </div>
            <div className="header-actions">
              <button type="button" className="btn btn-primary" onClick={handleDownload}>
                Download Report
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleReset}>
                Reset
              </button>
            </div>
          </div>
        </header>

        <div className="hero">
          <h1>ROI Calculator</h1>
          <p>Estima el retorno de inversión al automatizar conversaciones en Customer Support, Sales Coaching y Sales Development.</p>
        </div>

        {SECTION_CONFIG.map(({ id, title }) => {
          const s = sections[id];
          if (!s) return null;

          const calc = calcSection(s);

          return (
            <SectionCard
              key={id}
              id={id}
              title={title}
              active={s.active}
              onToggle={(v) => updateSection(id, { active: v })}
              expanded={s.expanded}
              onExpand={(v) => updateSection(id, { expanded: v })}
            >
              <div className="inputs-grid">
                <NumberInput
                  label="Employees"
                  value={s.employees}
                  onChange={(v) => updateSection(id, { employees: v })}
                  min={1}
                  placeholder="10"
                  tooltip={TOOLTIPS.employees}
                  invalid={s.employees !== '' && (Number(s.employees) < 1 || isNaN(Number(s.employees)))}
                />
                <NumberInput
                  label="Annual cost per employee ($)"
                  value={s.annualCostPerEmployee}
                  onChange={(v) => updateSection(id, { annualCostPerEmployee: v })}
                  min={0}
                  placeholder="45000"
                  tooltip={TOOLTIPS.annualCostPerEmployee}
                  invalid={s.annualCostPerEmployee !== '' && (Number(s.annualCostPerEmployee) < 0 || isNaN(Number(s.annualCostPerEmployee)))}
                />
                <NumberInput
                  label="Conversations per day"
                  value={s.conversationsPerDay}
                  onChange={(v) => updateSection(id, { conversationsPerDay: v })}
                  min={0}
                  placeholder="30"
                  tooltip={TOOLTIPS.conversationsPerDay}
                  invalid={s.conversationsPerDay !== '' && (Number(s.conversationsPerDay) < 0 || isNaN(Number(s.conversationsPerDay)))}
                />
                <SliderInput
                  label="% of conversations shifted to automation"
                  value={s.percentShifted}
                  onChange={(v) => updateSection(id, { percentShifted: v })}
                  tooltip={TOOLTIPS.percentShifted}
                />
                <NumberInput
                  label="Automated cost per conversation ($)"
                  value={s.automatedCostPerConversation}
                  onChange={(v) => updateSection(id, { automatedCostPerConversation: v })}
                  min={0}
                  placeholder="1"
                  tooltip={TOOLTIPS.automatedCostPerConversation}
                  invalid={s.automatedCostPerConversation !== '' && (Number(s.automatedCostPerConversation) < 0 || isNaN(Number(s.automatedCostPerConversation)))}
                />
              </div>

              <table className="roi-table">
                <thead>
                  <tr>
                    <th>Métrica</th>
                    <th>Valor</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Total Annual Conversations</td>
                    <td>{calc.totalAnnualConversations.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td>Shifted Conversations</td>
                    <td>{calc.shiftedConversations.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td>Current Cost</td>
                    <td>{formatCurrency(calc.currentCost)}</td>
                  </tr>
                  <tr>
                    <td>Automated Cost</td>
                    <td>{formatCurrency(calc.automatedCost)}</td>
                  </tr>
                  <tr>
                    <td>Annual Savings</td>
                    <td className={calc.annualSavings >= 0 ? 'value-positive' : 'value-negative'}>
                      {formatCurrency(calc.annualSavings)}
                    </td>
                  </tr>
                  <tr>
                    <td>3-Year Savings</td>
                    <td className={calc.threeYearSavings >= 0 ? 'value-positive' : 'value-negative'}>
                      {formatCurrency(calc.threeYearSavings)}
                    </td>
                  </tr>
                  <tr>
                    <td>ROI %</td>
                    <td className={
                      calc.roi == null ? 'value-neutral' :
                      calc.roi >= 0 ? 'value-positive' : 'value-negative'
                    }>
                      {calc.roi != null ? formatPercent(calc.roi) : 'N/A'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </SectionCard>
          );
        })}
      </div>
    </>
  );
}
