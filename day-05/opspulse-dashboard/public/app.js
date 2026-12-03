const serviceGrid = document.getElementById("serviceGrid");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const sortSelect = document.getElementById("sortSelect");
const refreshButton = document.getElementById("refreshButton");

let services = [];

function updateSummary(data) {
  const total = data.length;
  const healthy = data.filter(s => s.status === "UP").length;
  const degraded = data.filter(s => s.status === "DEGRADED").length;
  const unhealthy = data.filter(s => s.status === "DOWN").length;

  document.getElementById("totalCount").textContent = total;
  document.getElementById("healthyCount").textContent = healthy;
  document.getElementById("degradedCount").textContent = degraded;
  document.getElementById("unhealthyCount").textContent = unhealthy;
}

function renderServices() {
  const search = searchInput.value.toLowerCase();
  const filter = statusFilter.value;
  const sort = sortSelect.value;

  let filtered = services.filter(service => {
    const matchesSearch =
      service.name.toLowerCase().includes(search) ||
      service.environment.toLowerCase().includes(search);

    const matchesStatus =
      filter === "ALL" || service.status === filter;

    return matchesSearch && matchesStatus;
  });

  if (sort === "name") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    const order = { DOWN: 0, DEGRADED: 1, UP: 2 };
    filtered.sort((a, b) => order[a.status] - order[b.status]);
  }

  document.getElementById("resultCount").textContent =
    `${filtered.length} services`;

  if (filtered.length === 0) {
    serviceGrid.innerHTML =
      '<p class="empty">No matching services found.</p>';
    return;
  }

  serviceGrid.innerHTML = filtered.map(service => `
    <article class="service-card">
      <div class="service-top">
        <h3>${escapeHtml(service.name)}</h3>
        <span class="status ${service.status}">
          ${getStatusLabel(service.status)}
        </span>
      </div>
      <div class="service-meta">
        <p>Environment: ${escapeHtml(service.environment)}</p>
        <p>Service ID: ${service.id}</p>
      </div>
    </article>
  `).join("");
}

function getStatusLabel(status) {
  const labels = {
    UP: "● Healthy",
    DEGRADED: "● Degraded",
    DOWN: "● Unhealthy"
  };

  return labels[status] || "● Unknown";
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function loadServices() {
  refreshButton.disabled = true;
  refreshButton.textContent = "Refreshing...";

  try {
    const response = await fetch("/api/services");

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data.services)) {
      throw new Error("Unexpected backend response format");
    }

    services = data.services;
    updateSummary(services);
    renderServices();

    document.getElementById("lastUpdated").textContent =
      `Last updated: ${new Date().toLocaleTimeString()}`;

  } catch (error) {
    serviceGrid.innerHTML =
      `<p class="empty">Unable to load services: ${escapeHtml(error.message)}</p>`;
  } finally {
    refreshButton.disabled = false;
    refreshButton.textContent = "↻ Refresh";
  }
}

searchInput.addEventListener("input", renderServices);
statusFilter.addEventListener("change", renderServices);
sortSelect.addEventListener("change", renderServices);
refreshButton.addEventListener("click", loadServices);

loadServices();

setInterval(loadServices, 10000);
