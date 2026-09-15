const Utils = {
  formatNumber(n) {
  if (n == null || Number.isNaN(n)) return '—';
  return new Intl.NumberFormat('es-ES').format(Math.round(n));
},

  escapeHtml(value) {
    return String(value ?? '').replace(/[&<>'"]/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;',
    })[character]);
  },

  formatDelta(n) {
    const sign = n > 0 ? "+" : n < 0 ? "" : "±";
    return `${sign}${this.formatNumber(n)}`;
  },

  formatTrend(pct) {
    const arrow = pct > 0 ? "▲" : pct < 0 ? "▼" : "▬";
    const value = pct.toLocaleString("es-ES", { maximumFractionDigits: 1, signDisplay: "exceptZero" });
    return `${arrow} ${value}%`;
  },

  trendClass(pct) {
    if (pct > 0) return "trend-up";
    if (pct < 0) return "trend-down";
    return "trend-flat";
  },

  timeAgo(timestamp) {
  if (!timestamp) return 'no data';
  const diffMs = Date.now() - timestamp;
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return 'seconds ago';
  if (min < 60) return `${min} minutes ago${min === 1 ? '' : 's'}`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours} hours ago${hours === 1 ? '' : 's'}`;
  const days = Math.floor(hours / 24);
  return `${days} days ago${days === 1 ? '' : 's'}`;
},

  formatTimestamp(timestamp) {
    if (!timestamp) return 'no data';
    const date = new Date(timestamp);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  },

  sum(numbers) {
    return numbers.reduce((a, b) => a + b, 0);
  },

  totalForPlatform(projects, platformId) {
    return this.sum(projects.map((p) => p.byPlatform[platformId] || 0));
  },

  totalForProject(project) {
    return this.sum(Object.values(project.byPlatform));
  },

  debounce(fn, wait = 200) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), wait);
    };
  },

  animateCount(el, to, duration = 900) {
    const from = Number(el.dataset.raw || 0);
    const start = performance.now();
    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = from + (to - from) * eased;
      el.textContent = Utils.formatNumber(value);
      if (progress < 1) requestAnimationFrame(step);
      else el.dataset.raw = to;
    }
    el.dataset.raw = from;
    requestAnimationFrame(step);
  },
};
