// =====================================================================
// js/app.js - Điều phối đăng nhập giả 2 vai, điều hướng và đặt lại dữ liệu
// =====================================================================
window.FSSC_APP = (() => {
  const I18N = window.FSSC_I18N;
  const DB = window.FSSC_DB;
  const UI = window.FSSC_UI;
  const STUDENT = window.FSSC_STUDENT;
  const STAFF = window.FSSC_STAFF;

  const session = {
    role: null, // 'student' | 'staff' | null
    user: null, // { person_id, full_name, email }
    activeNav: null, // 'explore' | 'my_requests' | 'queue' | 'reports'
    loginTab: "student"
  };

  async function boot() {
    const loadingEl = document.getElementById("loading-screen");
    const loadingText = document.getElementById("loading-text");
    loadingText.textContent = I18N.common.loadingDb;

    try {
      await DB.init();
      loadingEl.classList.add("hidden");
      bindGlobalButtons();
      render();
    } catch (err) {
      loadingText.textContent = err.message || I18N.common.unknownError;
      console.error(err);
    }
  }

  function bindGlobalButtons() {
    const resetBtn = document.getElementById("btn-reset-demo");
    const logoutBtn = document.getElementById("btn-logout");

    resetBtn.textContent = I18N.common.resetDemo;
    logoutBtn.textContent = I18N.common.logout;

    resetBtn.addEventListener("click", () => {
      UI.openModal({
        title: I18N.common.resetDemo,
        bodyHtml: `<p>${UI.escapeHtml(I18N.common.resetConfirm)}</p>`,
        footerButtons: [
          { label: I18N.common.cancel, className: "btn-ghost", onClick: ({ close }) => close() },
          {
            label: I18N.common.confirm,
            className: "btn-accent",
            onClick: ({ close }) => {
              DB.reset();
              close();
              UI.toast(I18N.common.resetSuccess, "success");
              render();
            }
          }
        ]
      });
    });

    logoutBtn.addEventListener("click", () => {
      session.role = null;
      session.user = null;
      session.activeNav = null;
      STUDENT.resetState();
      STAFF.resetState();
      render();
    });
  }

  function render() {
    const header = document.getElementById("app-header");
    const main = document.getElementById("main-content");
    const loginView = document.getElementById("login-view");

    if (!session.role) {
      header.classList.add("hidden");
      main.classList.add("hidden");
      loginView.classList.remove("hidden");
      renderLogin(loginView);
      return;
    }

    loginView.classList.add("hidden");
    header.classList.remove("hidden");
    main.classList.remove("hidden");

    renderHeader();
    renderMainView();
  }

  function renderLogin(container) {
    const students = DB.queryAll(`
      SELECT p.person_id, p.full_name, p.email, i.code AS student_code
      FROM core_person p
      LEFT JOIN core_identifier i ON i.person_id = p.person_id AND i.system = 'EDUSOFT'
      WHERE p.person_id NOT IN (SELECT person_id FROM fssc_advisor)
      ORDER BY p.person_id
    `);

    const studentOptions = students
      .map((s) => {
        const codeTxt = s.student_code ? ` (${s.student_code})` : "";
        return `<option value="${s.person_id}">${UI.escapeHtml(s.full_name)}${UI.escapeHtml(codeTxt)} – ${UI.escapeHtml(s.email)}</option>`;
      })
      .join("");

    container.innerHTML = `
      <div class="login-card">
        <div class="login-brand">
          <img src="assets/fssc-logo.jpg" alt="Logo FSSC FTU" class="brand-logo brand-logo-lg" />
          <div>
            <h1 style="font-size:1.15rem;margin-bottom:2px;">Trung tâm hỗ trợ sinh viên FTU</h1>
            <div class="text-muted text-sm" style="font-weight:700;">${UI.escapeHtml(I18N.brand.university)}</div>
          </div>
        </div>

        <h2 style="margin-bottom:6px;">${UI.escapeHtml(I18N.login.heading)}</h2>
        <p class="text-muted" style="margin-bottom:18px;">${UI.escapeHtml(I18N.login.lead)}</p>

        <div class="login-role-tabs" role="tablist">
          <button type="button" class="role-tab ${session.loginTab === "student" ? "active" : ""}" data-login-tab="student">
            ${UI.escapeHtml(I18N.login.studentTab)}
          </button>
          <button type="button" class="role-tab ${session.loginTab === "staff" ? "active" : ""}" data-login-tab="staff">
            ${UI.escapeHtml(I18N.login.staffTab)}
          </button>
        </div>

        ${
          session.loginTab === "student"
            ? `
          <div class="form-group">
            <label class="form-label" for="login-student-select">${UI.escapeHtml(I18N.login.selectStudentLabel)}</label>
            <select id="login-student-select" class="form-control">${studentOptions}</select>
          </div>
          <p style="font-size:0.88rem;color:#55627a;margin-bottom:18px;">${UI.escapeHtml(I18N.login.studentDesc)}</p>
          <button id="btn-login-student" type="button" class="btn btn-primary" style="width:100%;">
            ${UI.escapeHtml(I18N.login.enterAsStudent)}
          </button>
        `
            : `
          <div class="alert alert-info" style="margin-bottom:18px;">${UI.escapeHtml(I18N.login.staffDesc)}</div>
          <button id="btn-login-staff" type="button" class="btn btn-accent" style="width:100%;">
            ${UI.escapeHtml(I18N.login.enterAsStaff)}
          </button>
        `
        }
      </div>
    `;

    container.querySelectorAll("[data-login-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        session.loginTab = btn.dataset.loginTab;
        renderLogin(container);
      });
    });

    const studentBtn = container.querySelector("#btn-login-student");
    if (studentBtn) {
      studentBtn.addEventListener("click", () => {
        const personId = Number(container.querySelector("#login-student-select").value);
        const person = students.find((s) => s.person_id === personId);
        session.role = "student";
        session.user = person;
        session.activeNav = "explore";
        render();
      });
    }

    const staffBtn = container.querySelector("#btn-login-staff");
    if (staffBtn) {
      staffBtn.addEventListener("click", () => {
        session.role = "staff";
        session.user = { person_id: 0, full_name: I18N.roles.staff };
        session.activeNav = "queue";
        render();
      });
    }
  }

  function renderHeader() {
    const navEl = document.getElementById("main-nav");
    const userPill = document.getElementById("user-pill");

    if (session.role === "student") {
      const notifCount = STUDENT.getUnreadNotificationCount(session.user.person_id);
      userPill.textContent = `${I18N.roles.student}: ${session.user.full_name}`;
      navEl.innerHTML = `
        <button type="button" class="nav-btn ${session.activeNav === "explore" ? "active" : ""}" data-nav="explore">
          ${UI.escapeHtml(I18N.nav.studentExplore)}
        </button>
        <button type="button" class="nav-btn ${session.activeNav === "my_requests" ? "active" : ""}" data-nav="my_requests">
          ${UI.escapeHtml(I18N.nav.studentMyRequests)}
          <span class="nav-badge" id="nav-notif-badge">${notifCount}</span>
        </button>
      `;
    } else {
      userPill.textContent = I18N.roles.staff;
      navEl.innerHTML = `
        <button type="button" class="nav-btn ${session.activeNav === "queue" ? "active" : ""}" data-nav="queue">
          ${UI.escapeHtml(I18N.nav.staffQueue)}
        </button>
        <button type="button" class="nav-btn ${session.activeNav === "reports" ? "active" : ""}" data-nav="reports">
          ${UI.escapeHtml(I18N.nav.staffReports)}
        </button>
      `;
    }

    navEl.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        session.activeNav = btn.dataset.nav;
        renderHeader();
        renderMainView();
      });
    });
  }

  function renderMainView() {
    const root = document.getElementById("view-root");
    if (session.role === "student") {
      const refreshBadge = () => {
        const badge = document.getElementById("nav-notif-badge");
        if (badge) badge.textContent = STUDENT.getUnreadNotificationCount(session.user.person_id);
      };
      if (session.activeNav === "explore") {
        STUDENT.renderExplore(root, session.user, refreshBadge);
      } else {
        STUDENT.renderMyRequests(root, session.user, refreshBadge);
      }
    } else {
      if (session.activeNav === "queue") {
        STAFF.renderQueue(root);
      } else {
        STAFF.renderReports(root);
      }
    }
  }

  document.addEventListener("DOMContentLoaded", boot);

  return { boot };
})();
