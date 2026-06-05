const STORAGE_KEY = "successMatesEnrollments";
const ADMIN_USERNAME = "Admin@sm";
const ADMIN_PASSWORD = "Adminofsm";

const qs = (selector, scope = document) => scope.querySelector(selector);

function readEnrollments() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function writeEnrollments(enrollments) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(enrollments));
}

function formatDate(isoDate) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(isoDate));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function setDashboardVisible(isVisible) {
  qs("[data-login-panel]").hidden = isVisible;
  qs("[data-dashboard]").hidden = !isVisible;
  if (isVisible) renderTable();
}

function todayKey(date) {
  return new Date(date).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" });
}

function renderTable() {
  const body = qs("#studentTableBody");
  const empty = qs("#emptyState");
  const search = qs("#searchInput").value.trim().toLowerCase();
  const enrollments = readEnrollments();
  const filtered = enrollments.filter((item) => {
    const haystack = `${item.name} ${item.phone} ${item.course} ${item.address}`.toLowerCase();
    return haystack.includes(search);
  });

  qs("#totalStudents").textContent = String(enrollments.length);
  qs("#latestCourse").textContent = enrollments[0]?.course || "-";
  qs("#todayCount").textContent = String(
    enrollments.filter((item) => todayKey(item.submittedAt) === todayKey(new Date())).length
  );

  body.innerHTML = filtered
    .map(
      (item, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeHtml(item.name)}</td>
          <td>${escapeHtml(item.age)}</td>
          <td><a href="tel:${escapeHtml(item.phone)}">${escapeHtml(item.phone)}</a></td>
          <td>${escapeHtml(item.course)}</td>
          <td>${escapeHtml(item.address)}</td>
          <td>${formatDate(item.submittedAt)}</td>
          <td>
            <button class="row-delete" type="button" data-delete="${escapeHtml(item.id)}">
              Delete
            </button>
          </td>
        </tr>
      `
    )
    .join("");

  empty.classList.toggle("show", filtered.length === 0);
}

function exportCsv() {
  const enrollments = readEnrollments();
  if (!enrollments.length) return;

  const headers = ["Name", "Age", "Phone", "Course Preferred", "Address", "Submitted"];
  const rows = enrollments.map((item) => [
    item.name,
    item.age,
    item.phone,
    item.course,
    item.address,
    formatDate(item.submittedAt)
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "success-mates-enrollments.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function initAdmin() {
  const loginForm = qs("#adminLoginForm");
  const loginStatus = qs("#loginStatus");
  const loggedIn = sessionStorage.getItem("successMatesAdmin") === "true";
  setDashboardVisible(loggedIn);

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(loginForm);
    const username = String(data.get("username") || "").trim();
    const password = String(data.get("password") || "");

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      sessionStorage.setItem("successMatesAdmin", "true");
      loginForm.reset();
      loginStatus.textContent = "";
      loginStatus.classList.remove("error");
      setDashboardVisible(true);
    } else {
      loginStatus.textContent = "Invalid username or password.";
      loginStatus.classList.add("error");
    }
  });

  qs("#logoutBtn").addEventListener("click", () => {
    sessionStorage.removeItem("successMatesAdmin");
    setDashboardVisible(false);
  });

  qs("#searchInput").addEventListener("input", renderTable);
  qs("#exportBtn").addEventListener("click", exportCsv);
  qs("#clearBtn").addEventListener("click", () => {
    if (!readEnrollments().length) return;
    if (confirm("Clear all enrollment records?")) {
      writeEnrollments([]);
      renderTable();
    }
  });

  qs("#studentTableBody").addEventListener("click", (event) => {
    const button = event.target.closest("[data-delete]");
    if (!button) return;
    const id = button.dataset.delete;
    writeEnrollments(readEnrollments().filter((item) => item.id !== id));
    renderTable();
  });
}

document.addEventListener("DOMContentLoaded", initAdmin);
