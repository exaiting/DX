/**
 * AI Decision Support System - Main Application
 * 데이터 기반 의사결정 지원: 인사이트 분석, 시나리오 비교, 리스크 평가
 */

const DSS = {
  data: null,

  async init() {
    await this.loadData();
    if (!this.data) return;
    this.renderArchitecture();
    this.renderKPIs();
    this.renderInsights();
    this.renderScenarioComparison();
    this.renderRadarChart();
    this.renderScenarioDetails();
    this.renderTimeline();
    this.renderRiskMatrix();
    this.renderRiskCards();
    this.renderRecommendation();
    this.renderTimestamp();
    this.initNavigation();
    this.initScrollAnimations();
    this.initFilterButtons();
  },

  async loadData() {
    try {
      const response = await fetch('data/decision-support.json?t=' + Date.now());
      this.data = await response.json();
    } catch (error) {
      console.error('[DSS] Failed to load data:', error);
    }
  },

  // ===== Architecture Diagram =====
  renderArchitecture() {
    const flow = this.data.dataFlowModel;
    const render = (items, containerId) => {
      const el = document.getElementById(containerId);
      el.innerHTML = items.map(item => `<div class="layer-item">${item}</div>`).join('');
    };
    render(flow.sources, 'source-items');
    render(flow.processing, 'processing-items');
    render(flow.outputs, 'output-items');
  },

  // ===== KPI Dashboard =====
  renderKPIs() {
    const container = document.getElementById('kpi-grid');
    container.innerHTML = this.data.kpis.map(kpi => {
      const change = kpi.value - kpi.previous;
      const changeStr = change >= 0 ? `+${change.toFixed(1)}` : change.toFixed(1);
      const isPositiveTrend = (kpi.id === 'risk-index' || kpi.id === 'decision-speed')
        ? kpi.trend === 'down' : kpi.trend === 'up';
      const trendClass = isPositiveTrend ? 'up' : 'down-bad';
      const trendIcon = kpi.trend === 'up' ? '↑' : '↓';

      // Sparkline bars
      const maxVal = Math.max(...kpi.history);
      const minVal = Math.min(...kpi.history);
      const range = maxVal - minVal || 1;
      const bars = kpi.history.map(v => {
        const height = Math.max(10, ((v - minVal) / range) * 100);
        return `<div class="spark-bar" style="height: ${height}%" title="${v}"></div>`;
      }).join('');

      // Target progress
      const progress = this.calcTargetProgress(kpi);
      const progressColor = progress >= 80 ? 'var(--success)' : progress >= 50 ? 'var(--warning)' : 'var(--danger)';

      return `
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">${kpi.label}</span>
            <span class="kpi-trend ${trendClass}">${trendIcon} ${changeStr}</span>
          </div>
          <div class="kpi-value-row">
            <span class="kpi-value">${kpi.value}</span>
            <span class="kpi-unit">${kpi.unit}</span>
          </div>
          <div class="kpi-sparkline">${bars}</div>
          <div class="kpi-target">
            <span class="kpi-target-label">목표 달성</span>
            <div class="kpi-target-track">
              <div class="kpi-target-fill" style="width: ${progress}%; background: ${progressColor}"></div>
            </div>
            <span class="kpi-target-value">${Math.round(progress)}%</span>
          </div>
        </div>
      `;
    }).join('');
  },

  calcTargetProgress(kpi) {
    if (kpi.id === 'risk-index' || kpi.id === 'decision-speed') {
      // Lower is better
      const initial = kpi.history[0];
      const totalRange = initial - kpi.target;
      const achieved = initial - kpi.value;
      return totalRange > 0 ? Math.min(100, (achieved / totalRange) * 100) : 100;
    }
    // Higher is better
    const totalRange = kpi.target - kpi.history[0];
    const achieved = kpi.value - kpi.history[0];
    return totalRange > 0 ? Math.min(100, (achieved / totalRange) * 100) : 100;
  },

  // ===== AI Insights =====
  renderInsights() {
    const kpis = this.data.kpis;
    const insights = [];

    // Revenue insight
    const revenue = kpis.find(k => k.id === 'revenue');
    if (revenue) {
      const growth = ((revenue.value - revenue.previous) / revenue.previous * 100).toFixed(1);
      insights.push({
        type: 'positive', typeLabel: '성장',
        text: `매출 성장률이 전기 대비 ${growth}% 증가하여 ${revenue.value}%를 기록했습니다. 현재 추세를 유지하면 목표치 ${revenue.target}% 달성이 예상됩니다.`
      });
    }

    // Cost insight
    const cost = kpis.find(k => k.id === 'cost');
    if (cost) {
      insights.push({
        type: 'positive', typeLabel: '효율',
        text: `운영 비용 절감률이 ${cost.value}%로 개선되었습니다. AI 자동화 도입 효과가 가시화되고 있으며, 연말까지 ${cost.target}% 달성을 위해 추가 자동화 영역 확대를 권장합니다.`
      });
    }

    // Risk insight
    const risk = kpis.find(k => k.id === 'risk-index');
    if (risk) {
      insights.push({
        type: 'info', typeLabel: '리스크',
        text: `리스크 지수가 ${risk.previous}점에서 ${risk.value}점으로 개선되었습니다. 특히 기술 리스크 영역의 지속적 모니터링과 규제 변화 대응 체계 강화가 필요합니다.`
      });
    }

    // Decision speed insight
    const speed = kpis.find(k => k.id === 'decision-speed');
    if (speed) {
      insights.push({
        type: 'warning', typeLabel: '개선',
        text: `의사결정 소요시간이 ${speed.value}시간으로 단축되었으나 목표(${speed.target}시간) 대비 아직 격차가 있습니다. 실시간 대시보드 활용도 제고와 승인 프로세스 간소화를 검토하세요.`
      });
    }

    const container = document.getElementById('insights-list');
    container.innerHTML = insights.map(i => `
      <div class="insight-item">
        <span class="insight-type ${i.type}">${i.typeLabel}</span>
        ${i.text}
      </div>
    `).join('');
  },

  // ===== Scenario Comparison Table =====
  renderScenarioComparison() {
    const scenarios = this.data.scenarios;
    const metrics = [
      { key: 'expectedROI', label: '기대 ROI', unit: '%', best: 'max' },
      { key: 'costReduction', label: '비용 절감', unit: '%', best: 'max' },
      { key: 'revenueGrowth', label: '매출 성장', unit: '%', best: 'max' },
      { key: 'riskLevel', label: '리스크 수준', unit: '점', best: 'min' },
      { key: 'employeeSatisfaction', label: '직원 만족도', unit: '점', best: 'max' },
      { key: 'implementationSuccess', label: '구현 성공률', unit: '%', best: 'max' },
      { key: 'timeToValue', label: '가치 실현 기간', unit: '개월', best: 'min' }
    ];

    const headers = scenarios.map((s, i) => {
      const colors = ['scenario-color-a', 'scenario-color-b', 'scenario-color-c'];
      return `<th class="${colors[i]}">${s.name.split('(')[0].trim()}</th>`;
    }).join('');

    const rows = metrics.map(m => {
      const values = scenarios.map(s => s.metrics[m.key]);
      const bestVal = m.best === 'max' ? Math.max(...values) : Math.min(...values);
      const cells = values.map(v =>
        `<td class="${v === bestVal ? 'best-value' : ''}">${v}${m.unit}</td>`
      ).join('');
      return `<tr><td>${m.label}</td>${cells}</tr>`;
    }).join('');

    const investRow = `<tr><td>투자 규모</td>${scenarios.map(s =>
      `<td>${s.investment}${s.investmentUnit}</td>`).join('')}</tr>`;
    const timeRow = `<tr><td>소요 기간</td>${scenarios.map(s =>
      `<td>${s.timeline}</td>`).join('')}</tr>`;

    document.getElementById('comparison-table').innerHTML = `
      <table class="comp-table">
        <thead><tr><th>지표</th>${headers}</tr></thead>
        <tbody>${investRow}${timeRow}${rows}</tbody>
      </table>
    `;
  },

  // ===== Radar Chart =====
  renderRadarChart() {
    const canvas = document.getElementById('radar-canvas');
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(cx, cy) - 60;

    const labels = ['ROI', '비용절감', '매출성장', '성공률', '직원만족', '가치실현'];
    const keys = ['expectedROI', 'costReduction', 'revenueGrowth', 'implementationSuccess', 'employeeSatisfaction', 'timeToValue'];
    const maxVals = [300, 50, 30, 100, 100, 24]; // normalization max
    const invertKeys = ['timeToValue']; // lower is better

    const scenarios = this.data.scenarios;
    const colors = [
      { fill: 'rgba(239,68,68,0.15)', stroke: '#ef4444', label: '공격적' },
      { fill: 'rgba(26,86,219,0.15)', stroke: '#1a56db', label: '균형' },
      { fill: 'rgba(16,185,129,0.15)', stroke: '#10b981', label: '보수적' }
    ];

    ctx.clearRect(0, 0, w, h);

    const n = labels.length;
    const angleStep = (2 * Math.PI) / n;
    const startAngle = -Math.PI / 2;

    // Draw grid
    for (let level = 1; level <= 5; level++) {
      const lr = (r / 5) * level;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const angle = startAngle + i * angleStep;
        const x = cx + lr * Math.cos(angle);
        const y = cy + lr * Math.sin(angle);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Draw axes and labels
    for (let i = 0; i < n; i++) {
      const angle = startAngle + i * angleStep;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x, y);
      ctx.strokeStyle = '#e2e8f0';
      ctx.stroke();

      // Labels
      const lx = cx + (r + 30) * Math.cos(angle);
      const ly = cy + (r + 30) * Math.sin(angle);
      ctx.fillStyle = '#64748b';
      ctx.font = '12px Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labels[i], lx, ly);
    }

    // Draw scenario polygons
    scenarios.forEach((s, si) => {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        let val = s.metrics[keys[i]];
        if (invertKeys.includes(keys[i])) {
          val = maxVals[i] - val; // invert
        }
        const norm = Math.min(1, val / maxVals[i]);
        const pr = norm * r;
        const angle = startAngle + i * angleStep;
        const x = cx + pr * Math.cos(angle);
        const y = cy + pr * Math.sin(angle);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = colors[si].fill;
      ctx.fill();
      ctx.strokeStyle = colors[si].stroke;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Points
      for (let i = 0; i < n; i++) {
        let val = s.metrics[keys[i]];
        if (invertKeys.includes(keys[i])) val = maxVals[i] - val;
        const norm = Math.min(1, val / maxVals[i]);
        const pr = norm * r;
        const angle = startAngle + i * angleStep;
        const x = cx + pr * Math.cos(angle);
        const y = cy + pr * Math.sin(angle);
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fillStyle = colors[si].stroke;
        ctx.fill();
      }
    });

    // Legend
    const legend = document.getElementById('radar-legend');
    legend.innerHTML = colors.map((c, i) => `
      <div class="legend-item">
        <div class="legend-dot" style="background: ${c.stroke}"></div>
        <span>${scenarios[i].name}</span>
      </div>
    `).join('');
  },

  // ===== Scenario Detail Cards =====
  renderScenarioDetails() {
    const scenarios = this.data.scenarios;
    const badges = ['badge-a', 'badge-b', 'badge-c'];
    const badgeLabels = ['A', 'B', 'C'];

    const container = document.getElementById('scenario-details');
    container.innerHTML = scenarios.map((s, i) => `
      <div class="scenario-detail-card ${i === 1 ? 'highlight' : ''}">
        <span class="scenario-badge ${badges[i]}">시나리오 ${badgeLabels[i]}</span>
        <h3>${s.name}</h3>
        <p>${s.description}</p>
        <div class="scenario-meta">
          <div class="scenario-meta-item">
            <div class="meta-num">${s.investment}억</div>
            <div class="meta-label">투자 규모</div>
          </div>
          <div class="scenario-meta-item">
            <div class="meta-num">${s.timeline}</div>
            <div class="meta-label">소요 기간</div>
          </div>
          <div class="scenario-meta-item">
            <div class="meta-num">${s.metrics.expectedROI}%</div>
            <div class="meta-label">기대 ROI</div>
          </div>
        </div>
        <div class="pros-cons">
          <div class="pros-list">
            <h4>장점</h4>
            <ul>${s.pros.map(p => `<li>${p}</li>`).join('')}</ul>
          </div>
          <div class="cons-list">
            <h4>단점</h4>
            <ul>${s.cons.map(c => `<li>${c}</li>`).join('')}</ul>
          </div>
        </div>
      </div>
    `).join('');
  },

  // ===== Timeline =====
  renderTimeline() {
    const scenarios = this.data.scenarios;
    const maxMonth = 36;
    const colors = ['var(--scenario-a)', 'var(--scenario-b)', 'var(--scenario-c)'];
    const labels = ['공격적', '균형', '보수적'];

    const rows = scenarios.map((s, i) => {
      const duration = parseInt(s.timeline);
      const widthPct = (duration / maxMonth) * 100;
      const milestones = s.milestones.map(m => {
        const pos = (m.month / duration) * 100;
        return `<div class="timeline-milestone" style="left: ${pos}%" title="${m.label}"></div>`;
      }).join('');
      return `
        <div class="timeline-row">
          <div class="timeline-label" style="color: ${colors[i]}">${labels[i]} (${s.timeline})</div>
          <div class="timeline-bar-wrapper">
            <div class="timeline-bar" style="width: ${widthPct}%; background: ${colors[i]}">
              ${milestones}
              ${s.timeline}
            </div>
          </div>
        </div>
      `;
    }).join('');

    const monthMarks = [0, 6, 12, 18, 24, 30, 36].map(m =>
      `<span>${m}개월</span>`
    ).join('');

    document.getElementById('timeline-chart').innerHTML = rows +
      `<div class="timeline-months">${monthMarks}</div>`;
  },

  // ===== Risk Matrix =====
  renderRiskMatrix() {
    const grid = document.querySelector('.matrix-grid');
    const risks = this.data.risks;

    risks.forEach(r => {
      const dot = document.createElement('div');
      dot.className = `risk-dot cat-${r.category}`;
      dot.innerHTML = `
        ${r.id.replace('r', '')}
        <div class="risk-tooltip">${r.name} (${r.probability}% × ${r.impact}%)</div>
      `;

      // Position: probability on X, impact on Y (inverted for CSS)
      // Grid area: 40px left, 20px top, to right, to bottom-20px
      const gridEl = document.querySelector('.matrix-grid');
      const xPct = r.probability;
      const yPct = 100 - r.impact; // invert Y

      dot.style.left = `calc(${xPct}% - 18px)`;
      dot.style.top = `calc(${yPct}% - 18px)`;
      dot.style.position = 'absolute';

      gridEl.style.position = 'relative';
      gridEl.appendChild(dot);
    });
  },

  // ===== Risk Cards =====
  renderRiskCards(filter = 'all') {
    const risks = this.data.risks;
    const filtered = filter === 'all' ? risks : risks.filter(r => r.category === filter);

    const container = document.getElementById('risk-cards');
    container.innerHTML = filtered.map(r => {
      const score = (r.probability * r.impact) / 100;
      const scoreLevel = score >= 50 ? 'critical' : score >= 30 ? 'high' : score >= 15 ? 'medium' : 'low';
      const scoreLabelMap = { critical: '심각', high: '높음', medium: '보통', low: '낮음' };

      return `
        <div class="risk-card" data-category="${r.category}">
          <div class="risk-card-header">
            <span class="risk-category-tag cat-${r.category}">${r.category}</span>
            <span class="risk-score ${scoreLevel}">위험도: ${scoreLabelMap[scoreLevel]} (${score.toFixed(0)})</span>
          </div>
          <h3>${r.name}</h3>
          <p>${r.description}</p>
          <div class="risk-bars">
            <div class="risk-bar-row">
              <span class="risk-bar-label">발생 확률</span>
              <div class="risk-bar-track">
                <div class="risk-bar-fill prob" style="width: ${r.probability}%"></div>
              </div>
              <span class="risk-bar-value">${r.probability}%</span>
            </div>
            <div class="risk-bar-row">
              <span class="risk-bar-label">영향도</span>
              <div class="risk-bar-track">
                <div class="risk-bar-fill impact" style="width: ${r.impact}%"></div>
              </div>
              <span class="risk-bar-value">${r.impact}%</span>
            </div>
          </div>
          <div class="risk-mitigation">
            <strong>완화 전략</strong>
            ${r.mitigation}
          </div>
          <span class="risk-status">${r.status}</span>
        </div>
      `;
    }).join('');
  },

  // ===== AI Recommendation =====
  renderRecommendation() {
    const scenarios = this.data.scenarios;

    // Calculate composite scores
    const weights = {
      expectedROI: 0.20,
      costReduction: 0.15,
      revenueGrowth: 0.15,
      riskLevel: -0.20, // negative = lower is better
      employeeSatisfaction: 0.10,
      implementationSuccess: 0.15,
      timeToValue: -0.05 // negative = lower is better
    };

    const scores = scenarios.map(s => {
      let score = 0;
      for (const [key, weight] of Object.entries(weights)) {
        score += s.metrics[key] * weight;
      }
      return { scenario: s, score: score.toFixed(1) };
    });

    scores.sort((a, b) => b.score - a.score);
    const best = scores[0];

    const container = document.getElementById('recommendation-panel');
    container.innerHTML = `
      <div class="rec-header">
        <div class="rec-icon">🎯</div>
        <div>
          <h3>추천 전략: ${best.scenario.name}</h3>
          <p>종합 분석 결과, 리스크 대비 수익률과 구현 가능성을 고려했을 때 최적의 전략입니다.</p>
        </div>
      </div>

      <div class="rec-score-grid">
        ${scores.map((s, i) => `
          <div class="rec-score-item" style="${i === 0 ? 'border: 2px solid var(--primary)' : ''}">
            <div class="rec-score-num">${s.score}</div>
            <div class="rec-score-label">${s.scenario.name.split('(')[0].trim()}</div>
          </div>
        `).join('')}
      </div>

      <div class="rec-reasons">
        <h4>추천 근거</h4>
        <div class="rec-reason-item">
          <span class="rec-reason-num">1</span>
          <span><strong>최적의 리스크-수익 균형</strong> — 리스크 수준 ${best.scenario.metrics.riskLevel}점으로 관리 가능한 범위 내에서 ROI ${best.scenario.metrics.expectedROI}%를 기대할 수 있습니다.</span>
        </div>
        <div class="rec-reason-item">
          <span class="rec-reason-num">2</span>
          <span><strong>높은 구현 성공률</strong> — 단계적 접근을 통해 ${best.scenario.metrics.implementationSuccess}%의 구현 성공률이 예상되며, 학습 기반 개선이 가능합니다.</span>
        </div>
        <div class="rec-reason-item">
          <span class="rec-reason-num">3</span>
          <span><strong>조직 수용성</strong> — 직원 만족도 ${best.scenario.metrics.employeeSatisfaction}점으로 조직 변화 저항을 최소화하면서 혁신을 추진할 수 있습니다.</span>
        </div>
        <div class="rec-reason-item">
          <span class="rec-reason-num">4</span>
          <span><strong>빠른 가치 실현</strong> — ${best.scenario.metrics.timeToValue}개월 내 초기 성과를 확인할 수 있어 경영진의 지속적 지원을 확보할 수 있습니다.</span>
        </div>
      </div>

      <div class="rec-actions">
        <h4>다음 실행 단계 (Next Actions)</h4>
        <div class="rec-action-item">
          <span class="rec-action-check">✓</span>
          <span>핵심 부서 선정 및 파일럿 프로젝트 범위 확정 (1~2주)</span>
        </div>
        <div class="rec-action-item">
          <span class="rec-action-check">✓</span>
          <span>데이터 인프라 점검 및 AI 플랫폼 환경 구축 (2~4주)</span>
        </div>
        <div class="rec-action-item">
          <span class="rec-action-check">✓</span>
          <span>변화관리 프로그램 설계 및 교육 계획 수립 (1~3주)</span>
        </div>
        <div class="rec-action-item">
          <span class="rec-action-check">✓</span>
          <span>KPI 측정 체계 구축 및 성과 모니터링 대시보드 배포 (2~4주)</span>
        </div>
        <div class="rec-action-item">
          <span class="rec-action-check">✓</span>
          <span>리스크 관리 위원회 구성 및 정기 리뷰 체계 확립 (1주)</span>
        </div>
      </div>
    `;
  },

  // ===== Timestamp =====
  renderTimestamp() {
    const el = document.getElementById('last-updated');
    const date = new Date(this.data.lastUpdated);
    el.textContent = date.toLocaleString('ko-KR', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  },

  // ===== Navigation =====
  initNavigation() {
    const links = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          links.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, { threshold: 0.3 });

    sections.forEach(section => observer.observe(section));

    links.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href').slice(1);
        document.getElementById(targetId).scrollIntoView({ behavior: 'smooth' });
      });
    });
  },

  // ===== Scroll Animations =====
  initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.section').forEach(s => observer.observe(s));
  },

  // ===== Filter Buttons =====
  initFilterButtons() {
    // Scenario filter
    document.querySelectorAll('.scenario-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.scenario-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
      });
    });

    // Risk filter
    document.querySelectorAll('.risk-filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.risk-filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        this.renderRiskCards(e.target.dataset.cat);
      });
    });
  }
};

document.addEventListener('DOMContentLoaded', () => DSS.init());
