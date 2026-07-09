/* ============================================================================
   AlloKonnect Role-Based Access Control (RBAC) & Authentication Module
   Allows switching between Employee, Manager, HR, and Admin roles
   ============================================================================ */

const AuthModule = {
  currentUser: {
    id: "e6",
    name: "Iniya Kumar",
    email: "iniya.k@allokonnect.com",
    department: "Engineering",
    branch: "Tech Hub Bangalore",
    role: "Employee",
    avatar: "I",
    shift_type: "Flexible",
    weekly_hours: 31,
    current_workload: 0.55
  },

  roles: ["Employee", "Manager", "HR", "Admin"],

  async init() {
    // Try to load active employees from API or local storage
    try {
      const employees = await ApiClient.request("/employees");
      if (employees && employees.length > 0) {
        // default to Iniya Kumar (e6) or Priya (e1) or manager
        const found = employees.find(e => e.id === "e6") || employees[0];
        this.currentUser = found;
      }
    } catch (e) {
      console.log("Using default fallback user profile");
    }
  },

  hasRole(requiredRole) {
    if (this.currentUser.role === "Admin") return true;
    if (requiredRole === "HR" && (this.currentUser.role === "HR" || this.currentUser.role === "Manager")) return true;
    if (requiredRole === "Manager" && (this.currentUser.role === "Manager" || this.currentUser.role === "HR")) return true;
    return this.currentUser.role === requiredRole;
  },

  switchRole(newRole) {
    this.currentUser.role = newRole;
    if (newRole === "Manager") {
      this.currentUser.id = "mgr_1";
      this.currentUser.name = "Vikram Singhania (Manager)";
      this.currentUser.avatar = "V";
      this.currentUser.department = "Customer Support";
    } else if (newRole === "HR") {
      this.currentUser.id = "hr_1";
      this.currentUser.name = "Ananya Verma (HR Director)";
      this.currentUser.avatar = "A";
      this.currentUser.department = "Human Resources";
    } else if (newRole === "Admin") {
      this.currentUser.id = "admin_1";
      this.currentUser.name = "Rajesh Khanna (System Admin)";
      this.currentUser.avatar = "R";
      this.currentUser.department = "Operations";
    } else {
      this.currentUser.id = "e6";
      this.currentUser.name = "Iniya Kumar";
      this.currentUser.avatar = "I";
      this.currentUser.department = "Engineering";
    }

    // Refresh UI
    NavbarComponent.render();
    AppController.renderCurrentView();
    AppController.toast(`Switched active role to: ${newRole} (${this.currentUser.name})`);
  }
};
