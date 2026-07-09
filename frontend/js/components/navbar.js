/* ============================================================================
   AlloKonnect Navbar & Sidebar Component Module
   Renders Sidebar, Topbar header, Notification Drawer, and Mobile Navigation
   ============================================================================ */

const NavbarComponent = {
  activeTab: "dashboard",
  notifications: [],

  async init() {
    this.notifications = await ApiClient.request(`/employees/${AuthModule.currentUser.id}/notifications`);
    this.render();
  },

  render() {
    const user = AuthModule.currentUser;
    const unreadCount = this.notifications.filter(n => !n.is_read).length;

    // 1. Sidebar (Desktop/Tablet)
    const sidebarEl = document.getElementById("sidebar");
    if (sidebarEl) {
      sidebarEl.innerHTML = `
        <div class="brand-header">
          <span class="brand-dot"></span>
          <span>AlloKonnect</span>
        </div>

        <div class="nav-section-title">Overview</div>
        <button class="nav-btn ${this.activeTab === 'dashboard' ? 'active' : ''}" onclick="NavbarComponent.switchTab('dashboard')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>
          <span>Executive Dashboard</span>
        </button>

        <div class="nav-section-title">AI Core Modules</div>
        <button class="nav-btn ${this.activeTab === 'leave' ? 'active' : ''}" onclick="NavbarComponent.switchTab('leave')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <span>AI Leave Handling</span>
        </button>
        <button class="nav-btn ${this.activeTab === 'leaderboard' ? 'active' : ''}" onclick="NavbarComponent.switchTab('leaderboard')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0V4z"/><path d="M7 5H4a4 4 0 0 0 4 5M17 5h3a4 4 0 0 1-4 5"/></svg>
          <span>Leaderboard & Rewards</span>
        </button>
        <button class="nav-btn ${this.activeTab === 'community' ? 'active' : ''}" onclick="NavbarComponent.switchTab('community')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="9" cy="8" r="3"/><path d="M2 20c0-3.3 3.1-6 7-6s7 2.7 7 6"/><circle cx="17" cy="8" r="2.6"/><path d="M15.5 14.2c2.9.5 5.5 2.7 5.5 5.8"/></svg>
          <span>Community Hub</span>
        </button>
        <button class="nav-btn ${this.activeTab === 'wellness' ? 'active' : ''}" onclick="NavbarComponent.switchTab('wellness')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M20.8 8.6c0 5.4-8.8 10.4-8.8 10.4S3.2 14 3.2 8.6a4.6 4.6 0 0 1 8.8-2 4.6 4.6 0 0 1 8.8 2z"/></svg>
          <span>Health & Wellness</span>
        </button>

        <div style="margin-top:auto; padding-top:20px; border-top:1px solid var(--border);">
          <div style="font-size:11.5px; color:var(--text-faint); margin-bottom:10px;">ROLE VIEW SIMULATOR</div>
          <select class="role-select" style="width:100%;" onchange="AuthModule.switchRole(this.value)">
            ${AuthModule.roles.map(r => `<option value="${r}" ${user.role === r ? 'selected' : ''}>${r} Portal</option>`).join('')}
          </select>
        </div>
      `;
    }

    // 2. Topbar Header
    const topbarEl = document.getElementById("topbar");
    if (topbarEl) {
      topbarEl.innerHTML = `
        <div style="display:flex; align-items:center; gap:16px;">
          <button class="icon-btn" style="display:none;" id="mobile-toggle" onclick="NavbarComponent.toggleMobileMenu()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h18M3 6h18M3 18h18"/></svg>
          </button>
          <div style="font-family:'Poppins',sans-serif; font-weight:700; font-size:18px; color:var(--text-main);">
            ${this.getTabTitle(this.activeTab)}
          </div>
        </div>

        <div class="icon-actions-row">
          <button class="icon-btn" title="Toggle Theme" onclick="NavbarComponent.toggleTheme()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
          </button>

          <button class="icon-btn" title="Notifications" onclick="NavbarComponent.openNotifDrawer()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            ${unreadCount > 0 ? `<span class="notif-dot"></span>` : ''}
          </button>

          <div class="user-profile-pill" onclick="AuthModule.switchRole(user.role === 'Employee' ? 'Manager' : 'Employee')">
            <div class="avatar-circle mono">${user.avatar}</div>
            <div>
              <div class="user-name">${user.name}</div>
              <div class="user-role-label">${user.role} · ${user.department}</div>
            </div>
          </div>
        </div>
      `;
    }

    // 3. Bottomnav (Mobile)
    const bottomnavEl = document.getElementById("bottomnav");
    if (bottomnavEl) {
      bottomnavEl.innerHTML = `
        <button class="nav-btn ${this.activeTab === 'dashboard' ? 'active' : ''}" onclick="NavbarComponent.switchTab('dashboard')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>
          <span>Overview</span>
        </button>
        <button class="nav-btn ${this.activeTab === 'leave' ? 'active' : ''}" onclick="NavbarComponent.switchTab('leave')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>
          <span>Leave</span>
        </button>
        <button class="nav-btn ${this.activeTab === 'leaderboard' ? 'active' : ''}" onclick="NavbarComponent.switchTab('leaderboard')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0V4z"/></svg>
          <span>Rewards</span>
        </button>
        <button class="nav-btn ${this.activeTab === 'community' ? 'active' : ''}" onclick="NavbarComponent.switchTab('community')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="9" cy="8" r="3"/><path d="M2 20c0-3.3 3.1-6 7-6s7 2.7 7 6"/></svg>
          <span>Community</span>
        </button>
        <button class="nav-btn ${this.activeTab === 'wellness' ? 'active' : ''}" onclick="NavbarComponent.switchTab('wellness')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M20.8 8.6c0 5.4-8.8 10.4-8.8 10.4S3.2 14 3.2 8.6a4.6 4.6 0 0 1 8.8-2 4.6 4.6 0 0 1 8.8 2z"/></svg>
          <span>Wellness</span>
        </button>
      `;
    }
  },

  getTabTitle(tab) {
    switch(tab) {
      case "dashboard": return "Executive Dashboard & AI Insights";
      case "leave": return "AI-Based Leave Handling & Smart Replacement";
      case "leaderboard": return "Employee Leaderboard & Gamified Rewards";
      case "community": return "Employee Community Hub & Engagement Wall";
      case "wellness": return "Workplace Health & Wellness Center";
      default: return "AlloKonnect";
    }
  },

  switchTab(tabId) {
    this.activeTab = tabId;
    this.render();
    AppController.renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  toggleTheme() {
    const isDark = document.body.classList.contains("dark-theme");
    if (isDark) {
      document.body.classList.remove("dark-theme");
      document.body.classList.add("light-theme");
      AppController.toast("Switched to Light Theme");
    } else {
      document.body.classList.remove("light-theme");
      document.body.classList.add("dark-theme");
      AppController.toast("Switched to Dark Theme");
    }
  },

  openNotifDrawer() {
    const drawer = document.getElementById("notif-drawer");
    const listEl = document.getElementById("notif-list");
    if (!drawer || !listEl) return;

    listEl.innerHTML = this.notifications.map(n => `
      <div class="notif-item ${!n.is_read ? 'unread' : ''}">
        <div style="font-weight:700; color:var(--primary); margin-bottom:4px; display:flex; justify-content:space-between;">
          <span>${n.title}</span>
          <span style="font-size:11px; color:var(--text-faint);">${n.created_at || 'Just now'}</span>
        </div>
        <div style="color:var(--text-dim); line-height:1.45;">${n.message}</div>
        ${!n.is_read ? `
          <button style="font-size:11px; color:var(--primary); font-weight:700; margin-top:8px;" onclick="NavbarComponent.markRead('${n.id}')">
            Mark as read
          </button>
        ` : ''}
      </div>
    `).join('') || `<div style="text-align:center; padding:30px; color:var(--text-faint);">No new notifications</div>`;

    drawer.classList.remove("hidden");
  },

  closeNotifDrawer() {
    const drawer = document.getElementById("notif-drawer");
    if (drawer) drawer.classList.add("hidden");
  },

  async markRead(notifId) {
    const notif = this.notifications.find(n => n.id === notifId);
    if (notif) notif.is_read = true;
    try {
      await ApiClient.request(`/employees/${AuthModule.currentUser.id}/notifications/${notifId}/read`, { method: "POST" });
    } catch (e) {}
    this.openNotifDrawer();
    this.render();
  }
};
