/* ============================================================================
   AlloKonnect Main Application Controller
   Coordinates initialization, routing across modules, toasts, and modals
   ============================================================================ */

const AppController = {
  async init() {
    console.log("Initializing AlloKonnect System Controller...");
    await AuthModule.init();
    await NavbarComponent.init();
    await this.renderCurrentView();

    // Close modals on escape key
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        LeaveModule.closeModal();
        NavbarComponent.closeNotifDrawer();
      }
    });

    // Close modal backdrop click
    const backdrop = document.getElementById("modal-backdrop");
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) LeaveModule.closeModal();
      });
    }

    const drawerBackdrop = document.getElementById("notif-drawer");
    if (drawerBackdrop) {
      drawerBackdrop.addEventListener("click", (e) => {
        if (e.target === drawerBackdrop) NavbarComponent.closeNotifDrawer();
      });
    }
  },

  async renderCurrentView() {
    const container = document.getElementById("view-container");
    if (!container) return;

    const tab = NavbarComponent.activeTab;
    switch(tab) {
      case "dashboard":
        await DashboardModule.render(container);
        break;
      case "leave":
        await LeaveModule.render(container);
        break;
      case "leaderboard":
        await LeaderboardModule.render(container);
        break;
      case "community":
        await CommunityModule.render(container);
        break;
      case "wellness":
        await WellnessModule.render(container);
        break;
      default:
        await DashboardModule.render(container);
    }
  },

  toast(msg, duration = 3500) {
    const wrapper = document.getElementById("toast-wrapper");
    if (!wrapper) return;

    const item = document.createElement("div");
    item.className = "toast-item";
    item.innerHTML = `
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="brand-dot" style="animation:none;"></span>
        <span>${msg}</span>
      </div>
    `;
    wrapper.appendChild(item);

    setTimeout(() => {
      item.style.opacity = "0";
      item.style.transform = "translateX(40px)";
      item.style.transition = "all 0.3s ease";
      setTimeout(() => item.remove(), 300);
    }, duration);
  }
};

// Bootstrap application on DOM ready
document.addEventListener("DOMContentLoaded", () => {
  AppController.init();
});
