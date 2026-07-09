/* ============================================================================
   AlloKonnect Dashboard View Module
   Renders Executive Analytics, Attendance & Coverage KPIs, and Quick Navigation
   ============================================================================ */

const DashboardModule = {
  overviewData: null,

  async render(container) {
    container.innerHTML = `<div style="padding:40px; text-align:center; color:var(--text-dim);">Loading Executive AI Dashboard...</div>`;
    
    this.overviewData = await ApiClient.request("/analytics/overview");
    const data = this.overviewData;
    const user = AuthModule.currentUser;

    container.innerHTML = `
      <!-- Welcome Banner -->
      <div class="card card-glow" style="margin-bottom:24px; background:linear-gradient(135deg, var(--surface-1), var(--primary-deep)); border:1px solid var(--primary);">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
          <div>
            <div class="ai-pill" style="margin-bottom:10px;">
              <span class="brand-dot"></span> AI WORKFORCE ENGINE ACTIVE
            </div>
            <h1 class="display-text" style="font-size:26px;">Welcome back, ${user.name}!</h1>
            <p style="color:var(--text-dim); font-size:14px; max-width:640px; margin-top:4px;">
              AlloKonnect AI has verified <b style="color:var(--text-main);">${data.ai_auto_replacements_arranged} shift replacements</b> with zero staffing conflicts this month. Overall organization attendance is sitting at <b style="color:var(--primary);">${data.overall_attendance_rate}%</b>.
            </p>
          </div>
          <div style="display:flex; gap:12px;">
            <button class="btn-pill btn-primary" onclick="NavbarComponent.switchTab('leave')">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
              Apply / Review Leave
            </button>
            <button class="btn-pill btn-outline" onclick="NavbarComponent.switchTab('wellness')">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.8 8.6c0 5.4-8.8 10.4-8.8 10.4S3.2 14 3.2 8.6a4.6 4.6 0 0 1 8.8-2 4.6 4.6 0 0 1 8.8 2z"/></svg>
              Daily Wellness Check-In
            </button>
          </div>
        </div>
      </div>

      <!-- KPI Grid -->
      <div class="grid-4" style="margin-bottom:28px;">
        <div class="card kpi-card">
          <div class="kpi-icon" style="background:var(--primary-deep); color:var(--primary);">👥</div>
          <div>
            <div class="kpi-value mono">${data.total_employees}</div>
            <div class="kpi-label">Active Workforce</div>
          </div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-icon" style="background:rgba(255,84,112,0.15); color:var(--red);">🏖️</div>
          <div>
            <div class="kpi-value mono">${data.on_leave_today}</div>
            <div class="kpi-label">On Leave Today (Covered)</div>
          </div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-icon" style="background:rgba(167,139,250,0.15); color:var(--violet);">🤖</div>
          <div>
            <div class="kpi-value mono">${data.ai_auto_replacements_arranged}</div>
            <div class="kpi-label">AI Replacements Arranged</div>
          </div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-icon" style="background:rgba(245,195,68,0.15); color:var(--gold);">🌿</div>
          <div>
            <div class="kpi-value mono">${data.wellness_summary.average_energy_level} / 10</div>
            <div class="kpi-label">Avg Team Energy Index</div>
          </div>
        </div>
      </div>

      <!-- Charts & Coverage Analytics Section -->
      <div class="grid-2" style="margin-bottom:28px;">
        <div class="card">
          <div class="section-header" style="margin-top:0;">
            <div>
              <div class="section-title">Points &amp; Engagement Distribution</div>
              <div class="section-subtitle">Total points awarded by category across all employees</div>
            </div>
            <span class="badge-tag badge-teal">Live AI Stats</span>
          </div>
          <div id="chart-points-bar"></div>
        </div>

        <div class="card">
          <div class="section-header" style="margin-top:0;">
            <div>
              <div class="section-title">Department Staffing Coverage</div>
              <div class="section-subtitle">Real-time shift coverage status after AI leave replacements</div>
            </div>
          </div>
          <div id="chart-dept-coverage"></div>
        </div>
      </div>

      <!-- Quick Action Modules Showcase -->
      <div class="section-header">
        <div class="section-title">System Modules Quick Access</div>
      </div>
      <div class="grid-4">
        <div class="card" style="cursor:pointer;" onclick="NavbarComponent.switchTab('leave')">
          <div style="font-size:28px; margin-bottom:12px;">📅</div>
          <div style="font-weight:700; font-size:15px; margin-bottom:6px;">AI Leave Handling</div>
          <p style="font-size:12.5px; color:var(--text-dim); line-height:1.4;">Instant leave checks, automatic schedule update &amp; shift replacement scoring.</p>
          <div style="margin-top:14px; font-size:12px; font-weight:700; color:var(--primary);">Open Module →</div>
        </div>

        <div class="card" style="cursor:pointer;" onclick="NavbarComponent.switchTab('leaderboard')">
          <div style="font-size:28px; margin-bottom:12px;">🏆</div>
          <div style="font-weight:700; font-size:15px; margin-bottom:6px;">Leaderboard &amp; Rewards</div>
          <p style="font-size:12.5px; color:var(--text-dim); line-height:1.4;">Gamified point tracking, Perfect Attendance, Star Performer &amp; 8 Badges.</p>
          <div style="margin-top:14px; font-size:12px; font-weight:700; color:var(--primary);">Open Module →</div>
        </div>

        <div class="card" style="cursor:pointer;" onclick="NavbarComponent.switchTab('community')">
          <div style="font-size:28px; margin-bottom:12px;">💬</div>
          <div style="font-weight:700; font-size:15px; margin-bottom:6px;">Community Hub</div>
          <p style="font-size:12.5px; color:var(--text-dim); line-height:1.4;">Discussion feed, Recognition wall, Polls/Surveys, and Suggestion box (+50 pts).</p>
          <div style="margin-top:14px; font-size:12px; font-weight:700; color:var(--primary);">Open Module →</div>
        </div>

        <div class="card" style="cursor:pointer;" onclick="NavbarComponent.switchTab('wellness')">
          <div style="font-size:28px; margin-bottom:12px;">🌿</div>
          <div style="font-weight:700; font-size:15px; margin-bottom:6px;">Health &amp; Wellness</div>
          <p style="font-size:12.5px; color:var(--text-dim); line-height:1.4;">Daily check-in mood tracker, stress/energy metrics, &amp; AI wellness tips.</p>
          <div style="margin-top:14px; font-size:12px; font-weight:700; color:var(--primary);">Open Module →</div>
        </div>
      </div>
    `;

    // Render Charts
    ChartsModule.renderBarChart("chart-points-bar", data.points_distribution.map(p => ({
      label: p.category.split(' ')[0],
      value: p.points,
      color: p.category === 'Productivity' ? 'linear-gradient(180deg, #38bdf8, #0284c7)' :
             p.category === 'Attendance' ? 'linear-gradient(180deg, #22d3b5, #0f4a44)' :
             p.category === 'Team Contribution' ? 'linear-gradient(180deg, #a78bfa, #6d28d9)' :
             'linear-gradient(180deg, #f5c344, #b45309)'
    })), 1600);

    ChartsModule.renderCoverageGauges("chart-dept-coverage", data.department_stats);
  }
};
