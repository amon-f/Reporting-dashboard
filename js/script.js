// ===== Mock Data (simulate backend JSON) =====
const data = [
    { name: "Alice", date: "2025-08-01", category: "Finance", amount: 1200 },
    { name: "Bob", date: "2025-08-02", category: "Marketing", amount: 900 },
    { name: "Charlie", date: "2025-08-03", category: "Operations", amount: 1500 },
    { name: "Diana", date: "2025-08-01", category: "Finance", amount: 1100 },
    { name: "Eve", date: "2025-08-02", category: "Marketing", amount: 1300 },
    { name: "Frank", date: "2025-08-03", category: "Operations", amount: 800 },
    { name: "Grace", date: "2025-08-01", category: "Finance", amount: 950 },
    { name: "Hank", date: "2025-08-02", category: "Marketing", amount: 1200 },
    { name: "Ivy", date: "2025-08-03", category: "Operations", amount: 1400 },
    { name: "Jack", date: "2025-08-01", category: "Finance", amount: 1000 }
];

// DOM references
const tableBody = document.querySelector("#report-table tbody");
const form = document.getElementById("filter-form");

// KPI references
const totalRecordsEl = document.getElementById("total-records");
const totalAmountEl = document.getElementById("total-amount");
const topCategoryEl = document.getElementById("top-category");

// ===== Table Rendering =====
function renderTable(dataset) {
    tableBody.innerHTML = "";
    dataset.forEach(item => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
      <td>${item.name}</td>
      <td>${item.date}</td>
      <td>${item.category}</td>
      <td>$${item.amount}</td>
    `;
        tableBody.appendChild(tr);
    });
}

// ===== KPI Update =====
function updateKPIs(dataset) {
    // Total records
    totalRecordsEl.textContent = dataset.length;

    // Total amount
    const totalAmount = dataset.reduce((sum, item) => sum + item.amount, 0);
    totalAmountEl.textContent = `$${totalAmount}`;

    // Top category
    const counts = {};
    dataset.forEach(d => counts[d.category] = (counts[d.category] || 0) + 1);
    let topCategory = "-";
    if (Object.keys(counts).length) {
        topCategory = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    }
    topCategoryEl.textContent = topCategory;
}

// ===== Chart Rendering (SVG Bar Chart) =====
function renderChart(dataset) {
    const chartDiv = document.getElementById("chart");
    chartDiv.innerHTML = "";

    if (!dataset.length) return;

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", Math.max(dataset.length * 60 + 40, 300));
    svg.setAttribute("height", "200");

    const maxAmount = Math.max(...dataset.map(d => d.amount), 1);

    // Use accent color for bars
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || "#10b981";

    dataset.forEach((d, i) => {
        const barHeight = (d.amount / maxAmount) * 180;

        const rect = document.createElementNS(svgNS, "rect");
        rect.setAttribute("x", i * 60 + 20);
        rect.setAttribute("y", 200 - barHeight);
        rect.setAttribute("width", 40);
        rect.setAttribute("height", barHeight);
        rect.setAttribute("fill", accent);

        const text = document.createElementNS(svgNS, "text");
        text.setAttribute("x", i * 60 + 40);
        text.setAttribute("y", 195);
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("font-size", "12");
        text.textContent = d.name;

        svg.appendChild(rect);
        svg.appendChild(text);
    });

    chartDiv.appendChild(svg);
}

// ===== Filters =====
form.addEventListener("submit", e => {
    e.preventDefault();
    const search = document.querySelector("#search").value.toLowerCase();
    const date = document.querySelector("#date").value;
    const category = document.querySelector("#category").value;

    const filtered = data.filter(item => {
        return (
            (search === "" || item.name.toLowerCase().includes(search)) &&
            (date === "" || item.date === date) &&
            (category === "all" || item.category === category)
        );
    });

    renderTable(filtered);
    renderChart(filtered);
    updateKPIs(filtered);
});

// ===== Sorting =====
const headers = document.querySelectorAll("th[data-sort]");
let sortDirection = 1;
let lastSortKey = null;

headers.forEach(header => {
    header.addEventListener("click", () => {
        const key = header.dataset.sort;
        if (lastSortKey === key) {
            sortDirection *= -1;
        } else {
            sortDirection = 1;
            lastSortKey = key;
        }
        const sorted = [...data].sort((a, b) => {
            if (a[key] > b[key]) return 1 * sortDirection;
            if (a[key] < b[key]) return -1 * sortDirection;
            return 0;
        });
        renderTable(sorted);
        renderChart(sorted);
        updateKPIs(sorted);
    });
});

// ===== Initial Render =====
renderTable(data);
renderChart(data);
updateKPIs(data);

// ===== Improved Dark Mode Toggle =====
const toggleBtn = document.getElementById('toggle-darkmode');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

// Set theme on load
function setTheme(theme) {
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
        toggleBtn.innerHTML = '<i class="bi bi-brightness-high-fill"></i> <span class="d-none d-md-inline">Light Mode</span>';
    } else {
        document.body.classList.remove('dark-mode');
        toggleBtn.innerHTML = '<i class="bi bi-moon-stars-fill"></i> <span class="d-none d-md-inline">Dark Mode</span>';
    }
}

// Initialize theme
(function initTheme() {
    const stored = localStorage.getItem('theme');
    if (stored) {
        setTheme(stored);
    } else if (prefersDark.matches) {
        setTheme('dark');
    } else {
        setTheme('light');
    }
})();

// Toggle on button click
toggleBtn.addEventListener('click', () => {
    const isDark = document.body.classList.toggle('dark-mode');
    setTheme(isDark ? 'dark' : 'light');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

// Listen for system preference changes
prefersDark.addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) {
        setTheme(e.matches ? 'dark' : 'light');
    }
});
