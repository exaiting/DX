/**
 * Daily Briefing Service
 * 사내메신저 대화방, 회의록, 쪽지, 알림 기반 일일 브리핑
 */

const BRIEFING = {
  data: null,

  async init() {
    await this.loadData();
    if (!this.data) return;
    this.render();
    this.initNavigation();
    this.initScrollAnimations();
  },

  async loadData() {
    try {
      const response = await fetch('data/briefing.json?t=' + Date.now());
      this.data = await response.json();
    } catch (error) {
      console.error('[Briefing] Failed to load data:', error);
    }
  },

  render() {
    this.renderHeader();
    this.renderInsights();
    this.renderChatRooms();
    this.renderMeetings();
    this.renderDirectMessages();
    this.renderNotifications();
    this.renderSchedule();
    this.renderTasks();
    this.renderReminders();
    this.renderSuggestions();
    this.renderBlockers();
  },

  renderHeader() {
    const { employee, briefingDate, generatedAt, today } = this.data;
    const date = new Date(briefingDate);
    const generated = new Date(generatedAt);
    const dayNames = ['일', '월', '화', '수', '목', '금', '토'];

    document.getElementById('briefing-title').innerHTML =
      `${employee.name}님의 <span>데일리 브리핑</span>`;

    document.getElementById('briefing-date').textContent =
      `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 (${dayNames[date.getDay()]})`;

    document.getElementById('briefing-dept').textContent =
      `${employee.department} ${employee.position}`;

    document.getElementById('briefing-generated').textContent =
      `생성: ${generated.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}`;

    document.getElementById('today-summary').textContent = today.summary;
  },

  renderInsights() {
    const { insights } = this.data;
    const container = document.getElementById('insight-grid');

    container.innerHTML = `
      <div class="insight-card ${insights.workloadIndex >= 80 ? 'danger' : insights.workloadIndex >= 60 ? 'warning' : ''}">
        <div class="insight-icon">📊</div>
        <div class="insight-value">${insights.workloadIndex}%</div>
        <div class="insight-label">업무 부하 지수</div>
      </div>
      <div class="insight-card">
        <div class="insight-icon">🗓</div>
        <div class="insight-value">${insights.meetingHours}h</div>
        <div class="insight-label">오늘 회의 시간</div>
      </div>
      <div class="insight-card ${insights.pendingResponses > 0 ? 'warning' : ''}">
        <div class="insight-icon">💬</div>
        <div class="insight-value">${insights.pendingResponses}</div>
        <div class="insight-label">미답변 메시지</div>
      </div>
      <div class="insight-card ${insights.upcomingDeadlines >= 3 ? 'danger' : insights.upcomingDeadlines >= 2 ? 'warning' : ''}">
        <div class="insight-icon">⏰</div>
        <div class="insight-value">${insights.upcomingDeadlines}</div>
        <div class="insight-label">임박 마감건</div>
      </div>
    `;
  },

  renderChatRooms() {
    const rooms = this.data.yesterday.chatRooms;
    const container = document.getElementById('chatroom-list');

    document.getElementById('chatroom-count').textContent = `${rooms.length}개 대화방`;

    const typeLabels = {
      project: '프로젝트', department: '부서', 'cross-team': '협업'
    };

    const tagLabels = {
      report: '보고', issue: '이슈', decision: '결정',
      update: '업데이트', request: '요청', review: '리뷰', announcement: '공지'
    };

    container.innerHTML = rooms.map(room => `
      <div class="chatroom-card priority-${room.priority}">
        <div class="chatroom-header" onclick="BRIEFING.toggleHighlights('${room.id}')">
          <div class="chatroom-title">
            <h3>${room.name}</h3>
            <span class="chatroom-type">${typeLabels[room.type] || room.type}</span>
          </div>
          <div class="chatroom-stats">
            <span>👥 ${room.participants}명</span>
            <span>💬 ${room.messageCount}건</span>
          </div>
        </div>
        <div class="chatroom-highlights" id="highlights-${room.id}">
          ${room.highlights.map(h => `
            <div class="highlight-item">
              <span class="highlight-time">${h.time}</span>
              <div class="highlight-body">
                <div class="highlight-author">
                  ${h.author}
                  <span class="highlight-tag tag-${h.type}">${tagLabels[h.type] || h.type}</span>
                  ${h.hasAttachment ? '<span class="attachment-badge">📎 첨부</span>' : ''}
                </div>
                <div class="highlight-content">${h.content}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  },

  toggleHighlights(roomId) {
    const el = document.getElementById('highlights-' + roomId);
    el.style.display = el.style.display === 'none' ? '' : 'none';
  },

  renderMeetings() {
    const meetings = this.data.yesterday.meetings;
    const container = document.getElementById('meeting-list');
    const myName = this.data.employee.name;

    document.getElementById('meeting-count').textContent = `${meetings.length}건`;

    container.innerHTML = meetings.map(m => `
      <div class="meeting-card">
        <div class="meeting-top">
          <div class="meeting-time-badge">🕐 ${m.time}</div>
          <span class="meeting-location">${m.location}</span>
        </div>
        <h3>${m.title}</h3>
        <p class="meeting-summary">${m.summary}</p>
        ${m.decisions.length ? `
          <div class="meeting-decisions">
            <h4>주요 결정사항</h4>
            <ul>${m.decisions.map(d => `<li>${d}</li>`).join('')}</ul>
          </div>
        ` : ''}
        ${m.actionItems.length ? `
          <div class="action-items">
            <h4>액션 아이템</h4>
            ${m.actionItems.map(a => `
              <div class="action-item ${a.assignee === myName ? 'mine' : ''}">
                <span class="action-assignee">${a.assignee}</span>
                <span class="action-task">${a.task}</span>
                <span class="action-deadline">${this.formatShortDate(a.deadline)}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `).join('');
  },

  renderDirectMessages() {
    const dms = this.data.yesterday.directMessages;
    const container = document.getElementById('dm-list');

    document.getElementById('dm-count').textContent = `${dms.length}건`;

    container.innerHTML = dms.map(dm => `
      <div class="dm-card ${!dm.responded ? 'unresponded' : ''}">
        <div class="dm-priority ${dm.priority}"></div>
        <div class="dm-body">
          <div class="dm-header">
            <span class="dm-from">${dm.from}</span>
            <span class="dm-time">${dm.time}</span>
          </div>
          <div class="dm-content">${dm.content}</div>
        </div>
        <span class="dm-status ${dm.responded ? 'responded' : 'pending'}">
          ${dm.responded ? '답변 완료' : '미답변'}
        </span>
      </div>
    `).join('');
  },

  renderNotifications() {
    const notis = this.data.yesterday.notifications;
    const container = document.getElementById('notification-list');

    const iconMap = {
      approval: '✅', system: '🔧', mention: '@',
      deadline: '⚠️', calendar: '📅'
    };

    container.innerHTML = notis.map(n => `
      <div class="noti-item">
        <div class="noti-icon ${n.type}">${iconMap[n.type] || '📌'}</div>
        <div class="noti-body">
          <div class="noti-title">${n.title}</div>
        </div>
        <span class="noti-time">${n.time}</span>
        ${n.status === 'unread' || n.status === 'warning' ? `<div class="noti-status ${n.status}"></div>` : ''}
      </div>
    `).join('');
  },

  renderSchedule() {
    const schedules = this.data.today.schedule;
    const container = document.getElementById('schedule-timeline');

    document.getElementById('schedule-count').textContent = `${schedules.length}건`;

    container.innerHTML = schedules.map(s => `
      <div class="schedule-item priority-${s.priority}">
        <div class="schedule-time">${s.time}</div>
        <h3>${s.title}</h3>
        <div class="schedule-location">📍 ${s.location}</div>
        ${s.notes ? `<div class="schedule-notes">${s.notes}</div>` : ''}
      </div>
    `).join('');
  },

  renderTasks() {
    const tasks = this.data.today.pendingTasks;
    const container = document.getElementById('task-list');

    document.getElementById('task-count').textContent = `${tasks.length}건`;

    const today = new Date(this.data.today.date);

    container.innerHTML = tasks.map(t => {
      const deadline = new Date(t.deadline);
      const diffDays = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
      let deadlineClass = 'deadline-normal';
      let deadlineLabel = this.formatShortDate(t.deadline);
      if (diffDays <= 0) {
        deadlineClass = 'deadline-today';
        deadlineLabel = '오늘 마감';
      } else if (diffDays <= 1) {
        deadlineClass = 'deadline-soon';
        deadlineLabel = '내일 마감';
      }

      const progressClass = t.priority === 'high' ? 'high' : t.priority === 'medium' ? 'medium' : 'low';

      return `
        <div class="task-card priority-${t.priority}">
          <div class="task-top">
            <h3>${t.title}</h3>
            <span class="task-deadline ${deadlineClass}">${deadlineLabel}</span>
          </div>
          <div class="task-source">출처: ${t.source}</div>
          <div class="task-progress">
            <div class="task-progress-track">
              <div class="task-progress-fill ${progressClass}" style="width: ${t.progress}%"></div>
            </div>
            <span class="task-progress-value">${t.progress}%</span>
          </div>
        </div>
      `;
    }).join('');
  },

  renderReminders() {
    const reminders = this.data.today.keyReminders;
    const container = document.getElementById('reminder-list');

    container.innerHTML = reminders.map(r => `
      <div class="reminder-item">
        <span class="reminder-icon">📌</span>
        <span>${r}</span>
      </div>
    `).join('');
  },

  renderSuggestions() {
    const suggestions = this.data.insights.suggestions;
    const container = document.getElementById('suggestion-list');

    container.innerHTML = suggestions.map(s => `
      <div class="suggestion-item">
        <span class="suggestion-icon">💡</span>
        <span>${s}</span>
      </div>
    `).join('');
  },

  renderBlockers() {
    const blockers = this.data.insights.blockers;
    const container = document.getElementById('blocker-list');

    if (!blockers.length) {
      container.innerHTML = '<p style="color: var(--text-secondary); font-size: 0.9rem;">현재 식별된 블로커가 없습니다.</p>';
      return;
    }

    container.innerHTML = blockers.map(b => `
      <div class="blocker-card">
        <h3>🚧 ${b.title}</h3>
        <p>${b.description}</p>
        <span class="blocker-impact">영향: ${b.impact}</span>
      </div>
    `).join('');
  },

  initNavigation() {
    const links = document.querySelectorAll('.briefing-nav-link');
    links.forEach(link => {
      link.addEventListener('click', () => {
        links.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        const target = document.getElementById(link.dataset.section);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // Update active nav on scroll
    const sections = document.querySelectorAll('.briefing-section');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          links.forEach(l => {
            l.classList.toggle('active', l.dataset.section === id);
          });
        }
      });
    }, { threshold: 0.2 });

    sections.forEach(s => observer.observe(s));
  },

  initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.05 });

    document.querySelectorAll('.briefing-section').forEach(section => {
      observer.observe(section);
    });
  },

  formatShortDate(dateStr) {
    const d = new Date(dateStr);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  }
};

document.addEventListener('DOMContentLoaded', () => BRIEFING.init());
