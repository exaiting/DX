/**
 * Financial AI Webpage - Auto-updating Application
 * Updates content every hour from data/content.json
 */

const APP = {
  UPDATE_INTERVAL: 3600000, // 1 hour in ms
  data: null,
  timer: null,
  countdownTimer: null,
  nextUpdate: null,

  async init() {
    await this.loadData();
    this.render();
    this.startAutoUpdate();
    this.startCountdown();
    this.initScrollAnimations();
    this.initFilterButtons();
  },

  async loadData() {
    try {
      const response = await fetch('data/content.json?t=' + Date.now());
      this.data = await response.json();
      console.log('[AutoUpdate] Data loaded at', new Date().toLocaleString('ko-KR'));
    } catch (error) {
      console.error('[AutoUpdate] Failed to load data:', error);
    }
  },

  startAutoUpdate() {
    this.nextUpdate = Date.now() + this.UPDATE_INTERVAL;
    this.timer = setInterval(async () => {
      await this.loadData();
      this.render();
      this.nextUpdate = Date.now() + this.UPDATE_INTERVAL;
      this.showUpdateNotification();
    }, this.UPDATE_INTERVAL);
  },

  startCountdown() {
    const el = document.getElementById('countdown');
    this.countdownTimer = setInterval(() => {
      if (!this.nextUpdate) return;
      const remaining = Math.max(0, this.nextUpdate - Date.now());
      const minutes = Math.floor(remaining / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);
      el.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }, 1000);
  },

  showUpdateNotification() {
    const notification = document.getElementById('update-notification');
    notification.classList.add('show');
    setTimeout(() => notification.classList.remove('show'), 3000);
  },

  render() {
    if (!this.data) return;
    this.renderStats();
    this.renderTechnologies();
    this.renderCases();
    this.renderTrends();
    this.renderTimestamp();
  },

  renderStats() {
    const stats = this.data.sections.stats;
    const container = document.getElementById('stats-grid');
    container.innerHTML = `
      <div class="stat-card">
        <div class="stat-icon">🌍</div>
        <div class="stat-value">${stats.globalMarketSize}</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🇰🇷</div>
        <div class="stat-value">${stats.koreanAdoption}</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">💰</div>
        <div class="stat-value">${stats.costReduction}</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📈</div>
        <div class="stat-value">${stats.agentGrowth}</div>
      </div>
    `;
  },

  renderTechnologies() {
    const techs = this.data.sections.technologies;
    const container = document.getElementById('tech-grid');
    container.innerHTML = techs.map(tech => `
      <div class="tech-card" data-id="${tech.id}">
        <div class="tech-header">
          <span class="tech-icon">${tech.icon}</span>
          <span class="tech-maturity badge-${tech.maturity === '성숙' ? 'mature' : tech.maturity === '성장' ? 'growing' : 'early'}">${tech.maturity}</span>
        </div>
        <h3>${tech.title}</h3>
        <p>${tech.description}</p>
        <div class="tech-details">
          <ul>${tech.details.map(d => `<li>${d}</li>`).join('')}</ul>
        </div>
        <div class="adoption-bar">
          <div class="adoption-label">도입률</div>
          <div class="adoption-track">
            <div class="adoption-fill" style="width: ${tech.adoptionRate}%"></div>
          </div>
          <div class="adoption-value">${tech.adoptionRate}%</div>
        </div>
      </div>
    `).join('');
  },

  renderCases() {
    const cases = this.data.sections.cases;
    const container = document.getElementById('cases-grid');
    container.innerHTML = cases.map(c => `
      <div class="case-card" data-category="${c.category}">
        <div class="case-header">
          <span class="case-company">${c.company}</span>
          <span class="case-year">${c.year}</span>
        </div>
        <h3>${c.title}</h3>
        <span class="case-category">${c.category}</span>
        <p>${c.description}</p>
        <div class="case-results">
          <h4>주요 성과</h4>
          <ul>${c.results.map(r => `<li>✅ ${r}</li>`).join('')}</ul>
        </div>
        <div class="case-tech-tags">
          ${c.technologies.map(t => `<span class="tech-tag">${t}</span>`).join('')}
        </div>
      </div>
    `).join('');
  },

  renderTrends() {
    const trends = this.data.sections.trends;
    const container = document.getElementById('trends-list');
    container.innerHTML = trends.map(trend => `
      <div class="trend-item">
        <div class="trend-content">
          <h3>${trend.title}</h3>
          <p>${trend.description}</p>
        </div>
        <span class="trend-impact impact-${trend.impact === '높음' ? 'high' : 'medium'}">${trend.impact}</span>
      </div>
    `).join('');
  },

  renderTimestamp() {
    const el = document.getElementById('last-updated');
    const date = new Date(this.data.lastUpdated);
    el.textContent = date.toLocaleString('ko-KR', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  },

  initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.section').forEach(section => {
      observer.observe(section);
    });
  },

  initFilterButtons() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        const filter = e.target.dataset.filter;
        document.querySelectorAll('.case-card').forEach(card => {
          if (filter === 'all' || card.dataset.category === filter) {
            card.style.display = '';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }
};

document.addEventListener('DOMContentLoaded', () => APP.init());
