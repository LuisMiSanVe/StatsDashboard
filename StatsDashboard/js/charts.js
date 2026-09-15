const Charts = {
  _instances: {},

  _destroy(key) {
    if (this._instances[key]) {
      this._instances[key].destroy();
      delete this._instances[key];
    }
  },

  _gridColor() {
    return getComputedStyle(document.documentElement).getPropertyValue("--border").trim();
  },
  _textColor() {
    return getComputedStyle(document.documentElement).getPropertyValue("--text-secondary").trim();
  },

  renderSparkline(canvas, series, color) {
    const key = canvas.dataset.chartKey;
    this._destroy(key);
    this._instances[key] = new Chart(canvas.getContext("2d"), {
      type: "line",
      data: {
        labels: series.map((_, i) => i),
        datasets: [
          {
            data: series,
            borderColor: color,
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.35,
            fill: true,
            backgroundColor: (ctx) => {
              const { chart } = ctx;
              const { ctx: c, chartArea } = chart;
              if (!chartArea) return null;
              const gradient = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
              gradient.addColorStop(0, `${color}55`);
              gradient.addColorStop(1, `${color}00`);
              return gradient;
            },
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 600 },
        scales: { x: { display: false }, y: { display: false } },
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        elements: { line: { borderJoinStyle: "round" } },
      },
    });
  },

  renderPlatformComparison(canvas, platforms) {
  this._destroy('platformComparison');

  const entries = Object.entries(platforms)
    .filter(([, p]) => !p.error && p.total != null)
    .map(([id, p]) => ({
      id,
      total: p.total,
      label: CONFIG.platforms[id]?.label || id,
      color: CONFIG.platforms[id]?.color || '#666',
    }));

  this._instances.platformComparison = new Chart(canvas.getContext('2d'), {
    type: 'bar',
    data: {
      labels: entries.map((p) => p.label),
      datasets: [
        {
          data: entries.map((p) => p.total),
          backgroundColor: entries.map((p) => {
            const filter = STATE.projectPlatformFilter || [];
            return filter.length && !filter.includes(p.id) ? `${p.color}55` : p.color;
          }),
          borderRadius: 8,
          maxBarThickness: 46,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      onClick: (event, elements) => {
        if (elements.length && typeof window.toggleProjectPlatformFilter === 'function') {
          window.toggleProjectPlatformFilter(entries[elements[0].index].id, entries.map((entry) => entry.id));
        }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: this._textColor() } },
        y: {
          grid: { color: this._gridColor() },
          ticks: { color: this._textColor(), callback: (v) => Utils.formatNumber(v) },
        },
      },
    },
  });
  },

  renderMonthlyEvolution(canvas, history) {
    this._destroy("monthlyEvolution");

    const labels = history.map((entry) => {
      const d = new Date(entry.timestamp);
      return d.toLocaleDateString("es-ES", { day: "2-digit", month: "short" });
    });
    const data = history.map((entry) => entry.totalDownloads || 0);

    this._instances.monthlyEvolution = new Chart(canvas.getContext("2d"), {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            data,
            borderColor: "#3b82f6",
            backgroundColor: "#3b82f633",
            borderWidth: 2.5,
            pointRadius: 3,
            pointBackgroundColor: "#3b82f6",
            tension: 0.3,
            fill: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        onClick: (event, elements) => {
          if (elements.length && typeof window.previewHistorySnapshot === 'function') {
            window.previewHistorySnapshot(elements[0].index);
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: this._textColor() } },
          y: {
            grid: { color: this._gridColor() },
            ticks: { color: this._textColor(), callback: (v) => Utils.formatNumber(v) },
          },
        },
      },
    });
  },

  renderProjectBreakdown(canvas, projects, platformId, color) {
    this._destroy("projectBreakdown");
    const data = projects
      .map((p) => ({ name: p.name, value: p.byPlatform[platformId] || 0 }))
      .filter((p) => p.value > 0)
      .sort((a, b) => b.value - a.value);

    this._instances.projectBreakdown = new Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels: data.map((p) => p.name),
        datasets: [{ data: data.map((p) => p.value), backgroundColor: color, borderRadius: 6 }],
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: this._gridColor() }, ticks: { color: this._textColor() } },
          y: { grid: { display: false }, ticks: { color: this._textColor() } },
        },
      },
    });
  },
};
