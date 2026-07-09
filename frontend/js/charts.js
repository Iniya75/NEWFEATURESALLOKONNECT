/* ============================================================================
   AlloKonnect Charts & Visualization Module
   Renders interactive SVG/HTML charts for Dashboards, Coverage & Wellness
   ============================================================================ */

const ChartsModule = {
  renderBarChart(containerId, data, maxVal = 1000) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
      <div class="chart-container">
        ${data.map(d => {
          const heightPct = Math.min(100, Math.round((d.value / maxVal) * 100));
          return `
            <div class="bar-column" title="${d.label}: ${d.value}">
              <div class="mono" style="font-size:11px; color:var(--primary); font-weight:700; margin-bottom:4px;">${d.value}</div>
              <div class="bar-fill" style="height:${heightPct}%; background:${d.color || 'linear-gradient(180deg, var(--primary), var(--primary-dark))'};"></div>
              <div class="bar-label">${d.label}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  renderCoverageGauges(containerId, deptStats) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
      <div class="grid-2" style="gap:14px;">
        ${deptStats.map(d => {
          const isHealthy = d.coverage_percent >= 80;
          const color = isHealthy ? 'var(--primary)' : 'var(--red)';
          return `
            <div style="background:var(--surface-2); padding:14px 16px; border-radius:14px; border:1px solid var(--border);">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <span style="font-weight:700; font-size:13.5px;">${d.department}</span>
                <span class="mono" style="font-weight:800; font-size:14px; color:${color};">${d.coverage_percent}%</span>
              </div>
              <div style="width:100%; height:8px; background:var(--surface-3); border-radius:100px; overflow:hidden;">
                <div style="width:${d.coverage_percent}%; height:100%; background:${color}; transition:width 0.8s ease;"></div>
              </div>
              <div style="display:flex; justify-content:space-between; font-size:11px; color:var(--text-faint); margin-top:8px;">
                <span>Active: ${d.total_staff - d.on_leave} / ${d.total_staff}</span>
                <span>On Leave: ${d.on_leave}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  renderMoodTrend(containerId, moodHistory) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
      <div style="display:flex; justify-content:space-around; align-items:center; padding:12px 0;">
        ${moodHistory.map(m => `
          <div style="text-align:center; padding:8px 12px; background:var(--surface-2); border-radius:12px; border:1px solid var(--border); min-width:60px;">
            <div style="font-size:24px; margin-bottom:4px;">${m.mood}</div>
            <div class="mono" style="font-size:11px; font-weight:700; color:var(--text-main);">${m.date}</div>
            <div style="font-size:10px; color:var(--text-dim); margin-top:2px;">Stress: ${m.stress}/10</div>
          </div>
        `).join('')}
      </div>
    `;
  }
};
