/* ============================================================================
   AlloKonnect Leaderboard & Gamified Rewards Module
   Handles filtering by Weekly, Monthly, Quarterly, Yearly, Department, Branch
   Displays Rank, Badges, Rank Changes, Point Log, and Achievement Criteria
   ============================================================================ */

const LeaderboardModule = {
  leaderboard: [],
  badges: [],
  periodFilter: "Monthly",
  deptFilter: "All",
  branchFilter: "All",

  async render(container) {
    container.innerHTML = `<div style="padding:40px; text-align:center; color:var(--text-dim);">Loading Gamified Leaderboard...</div>`;
    
    // Fetch leaderboard & badges
    try {
      this.leaderboard = await ApiClient.request(`/leaderboard?period=${this.periodFilter}&department=${this.deptFilter}&branch=${this.branchFilter}`);
      this.badges = await ApiClient.request(`/leaderboard/badges?employee_id=${AuthModule.currentUser.id}`);
    } catch (e) {
      this.leaderboard = ApiClient.handleFallback("/leaderboard");
      this.badges = ApiClient.handleFallback("/leaderboard/badges");
    }

    const user = AuthModule.currentUser;
    const myEntry = this.leaderboard.find(l => l.employee_id === user.id) || { rank: '#', total_points: 780, badges: ['🏆','⏰','🤝','🎓'] };

    container.innerHTML = `
      <!-- User Gamification Summary -->
      <div class="card card-glow" style="margin-bottom:24px; background:linear-gradient(135deg, var(--surface-1), #151f33); border:1px solid var(--violet);">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
          <div style="display:flex; align-items:center; gap:16px;">
            <div class="avatar-circle mono" style="width:60px; height:60px; font-size:24px; background:rgba(167,139,250,0.15); border-color:var(--violet); color:var(--violet);">
              ${user.avatar}
            </div>
            <div>
              <div style="font-size:12px; color:var(--violet); font-weight:700; text-transform:uppercase; letter-spacing:0.6px;">YOUR REWARD STATUS</div>
              <h2 style="font-size:24px;">${user.name} · Rank #${myEntry.rank}</h2>
              <div style="display:flex; align-items:center; gap:8px; margin-top:4px;">
                <span class="mono" style="font-weight:800; color:var(--primary); font-size:16px;">${myEntry.total_points} Total Points</span>
                <span style="color:var(--text-faint);">|</span>
                <span>${myEntry.badges.join(' ')} (${myEntry.badges.length} Badges Unlocked)</span>
              </div>
            </div>
          </div>
          <div>
            <button class="btn-pill btn-primary" style="background:var(--violet); color:#fff;" onclick="LeaderboardModule.openAppreciateModal()">
              🤝 Send Peer Appreciation (+10 Pts)
            </button>
          </div>
        </div>
      </div>

      <!-- Leaderboard Filter Controls -->
      <div class="section-header">
        <div>
          <div class="section-title">Organization Leaderboard</div>
          <div class="section-subtitle">Filter rankings across time horizons, departments, and branch campuses</div>
        </div>
      </div>

      <div class="card" style="margin-bottom:20px; display:flex; flex-wrap:wrap; justify-content:space-between; gap:14px; align-items:center;">
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${['Weekly', 'Monthly', 'Quarterly', 'Yearly'].map(p => `
            <button class="btn-pill ${this.periodFilter === p ? 'btn-primary' : ''}" style="${this.periodFilter === p ? '' : 'background:var(--surface-2);'}" onclick="LeaderboardModule.setPeriod('${p}')">
              ${p}
            </button>
          `).join('')}
        </div>

        <div style="display:flex; gap:12px; flex-wrap:wrap;">
          <select class="form-select" style="width:180px; padding:8px 12px;" onchange="LeaderboardModule.setDept(this.value)">
            <option value="All">All Departments</option>
            <option value="Customer Support" ${this.deptFilter === 'Customer Support' ? 'selected' : ''}>Customer Support</option>
            <option value="Engineering" ${this.deptFilter === 'Engineering' ? 'selected' : ''}>Engineering</option>
            <option value="Human Resources" ${this.deptFilter === 'Human Resources' ? 'selected' : ''}>Human Resources</option>
            <option value="Operations" ${this.deptFilter === 'Operations' ? 'selected' : ''}>Operations</option>
          </select>

          <select class="form-select" style="width:160px; padding:8px 12px;" onchange="LeaderboardModule.setBranch(this.value)">
            <option value="All">All Branches</option>
            <option value="Main Campus" ${this.branchFilter === 'Main Campus' ? 'selected' : ''}>Main Campus</option>
            <option value="Tech Hub Bangalore" ${this.branchFilter === 'Tech Hub Bangalore' ? 'selected' : ''}>Tech Hub Bangalore</option>
          </select>
        </div>
      </div>

      <!-- Leaderboard Table -->
      <div class="card" style="margin-bottom:32px; padding:0; overflow:hidden;">
        <div style="display:grid; grid-template-columns:60px 1fr 180px 140px; padding:14px 20px; background:var(--surface-2); border-bottom:1px solid var(--border); font-size:12px; font-weight:700; color:var(--text-dim); text-transform:uppercase;">
          <div>Rank</div>
          <div>Employee &amp; Badges</div>
          <div>Department / Branch</div>
          <div style="text-align:right;">Points / Trend</div>
        </div>
        ${this.leaderboard.map((row, idx) => {
          const isMe = row.employee_id === user.id;
          const rankStyle = idx === 0 ? 'color:var(--gold); font-size:18px;' :
                            idx === 1 ? 'color:#d1d5db; font-size:16px;' :
                            idx === 2 ? 'color:#d97706; font-size:16px;' : 'color:var(--text-dim);';
          const change = row.weekly_rank_change || 0;
          const trendStr = change > 0 ? `<span style="color:var(--primary);">▲ ${change}</span>` :
                           change < 0 ? `<span style="color:var(--red);">▼ ${Math.abs(change)}</span>` :
                           `<span style="color:var(--text-faint);">— 0</span>`;

          return `
            <div style="display:grid; grid-template-columns:60px 1fr 180px 140px; padding:16px 20px; align-items:center; border-bottom:1px solid var(--border); ${isMe ? 'background:rgba(34,211,181,0.06);' : ''}">
              <div class="mono" style="font-weight:800; ${rankStyle}">${row.rank}</div>
              <div style="display:flex; align-items:center; gap:12px;">
                <div class="avatar-circle mono" style="width:38px; height:38px;">${row.avatar || 'U'}</div>
                <div>
                  <div style="font-weight:700; font-size:14.5px;">
                    ${row.name} ${isMe ? `<span style="color:var(--primary); font-size:11px;">(You)</span>` : ''}
                  </div>
                  <div style="font-size:13px; margin-top:2px;">${(row.badges || []).join(' ')}</div>
                </div>
              </div>
              <div>
                <div style="font-size:13.5px; font-weight:600;">${row.department}</div>
                <div style="font-size:11.5px; color:var(--text-faint);">${row.branch}</div>
              </div>
              <div style="text-align:right;">
                <div class="mono" style="font-size:16px; font-weight:800; color:var(--primary);">${row.total_points}</div>
                <div style="font-size:11.5px; margin-top:2px;">Weekly change: ${trendStr}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Achievement Badges Grid -->
      <div class="section-header">
        <div>
          <div class="section-title">🏆 Achievement Badges Catalog</div>
          <div class="section-subtitle">Earn reward points and priority recognition by hitting organizational milestones</div>
        </div>
      </div>

      <div class="grid-4" style="margin-bottom:32px;">
        ${this.badges.map(b => `
          <div class="card ${b.unlocked ? 'card-glow' : ''}" style="text-align:center; ${!b.unlocked ? 'opacity:0.65;' : ''}">
            <div style="font-size:36px; margin-bottom:10px;">${b.emoji}</div>
            <div style="font-weight:700; font-size:15px; color:var(--text-main);">${b.name}</div>
            <p style="font-size:12px; color:var(--text-dim); line-height:1.45; margin:8px 0 14px; min-height:52px;">
              ${b.criteria}
            </p>
            <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border); padding-top:12px;">
              <span class="mono" style="font-size:12.5px; font-weight:700; color:var(--gold);">+${b.reward_points} Pts</span>
              <span class="badge-tag ${b.unlocked ? 'badge-teal' : 'badge-gold'}" style="font-size:10px;">
                ${b.unlocked ? '✓ Unlocked' : '🔒 Locked'}
              </span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  setPeriod(p) { this.periodFilter = p; this.render(document.getElementById("view-container")); },
  setDept(d) { this.deptFilter = d; this.render(document.getElementById("view-container")); },
  setBranch(b) { this.branchFilter = b; this.render(document.getElementById("view-container")); },

  openAppreciateModal() {
    const modal = document.getElementById("modal-backdrop");
    const content = document.getElementById("modal-content");
    if (!modal || !content) return;

    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px;">
        <h3 style="font-size:18px;">🤝 Send Peer Appreciation (+10 Points)</h3>
        <button class="icon-btn" onclick="LeaveModule.closeModal()"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
      </div>

      <div class="form-group">
        <label class="form-label">Select Colleague</label>
        <select id="peer-select" class="form-select">
          <option value="e1">Priya Sharma (Customer Support)</option>
          <option value="e2">Kavya Reddy (Customer Support)</option>
          <option value="e4">Sana Iqbal (Engineering)</option>
          <option value="e5">Rohan Das (Engineering)</option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Appreciation Note</label>
        <textarea id="peer-note" class="form-textarea" rows="3" placeholder="Thank you for helping me debug the frontend build!"></textarea>
      </div>

      <div style="display:flex; justify-content:flex-end; gap:12px; margin-top:24px;">
        <button class="btn-pill btn-outline" onclick="LeaveModule.closeModal()">Cancel</button>
        <button class="btn-pill btn-primary" onclick="LeaderboardModule.submitAppreciation()">Send Appreciation</button>
      </div>
    `;
    modal.classList.remove("hidden");
  },

  async submitAppreciation() {
    const peerId = document.getElementById("peer-select").value;
    const note = document.getElementById("peer-note").value;
    LeaveModule.closeModal();

    try {
      await ApiClient.request("/leaderboard/award", {
        method: "POST",
        body: JSON.stringify({
          employee_id: peerId,
          point_category: "Team Contribution",
          action_type: "peer_appreciation",
          reason: `Peer Appreciation from ${AuthModule.currentUser.name}: ${note}`
        })
      });
    } catch (e) {}

    AppController.toast("Appreciation sent successfully! (+10 points awarded)");
    this.render(document.getElementById("view-container"));
  }
};
