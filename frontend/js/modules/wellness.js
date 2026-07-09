/* ============================================================================
   AlloKonnect Workplace Health & Wellness Center Module
   Features: Daily Check-In, Mood Tracker, Stress/Energy Metrics, AI Tips,
   Break & Hydration Reminders, Wellness Challenges, Points & Badges
   ============================================================================ */

const WellnessModule = {
  dashboard: null,
  selectedMood: "🙂",

  async render(container) {
    container.innerHTML = `<div style="padding:40px; text-align:center; color:var(--text-dim);">Loading Workplace Wellness Center...</div>`;
    
    try {
      this.dashboard = await ApiClient.request(`/wellness/dashboard/${AuthModule.currentUser.id}`);
    } catch (e) {
      this.dashboard = ApiClient.handleFallback("/wellness/dashboard");
    }

    const data = this.dashboard;
    const user = AuthModule.currentUser;

    container.innerHTML = `
      <!-- Wellness Banner -->
      <div class="card card-glow" style="margin-bottom:24px; background:linear-gradient(135deg, var(--surface-1), #0f2e24); border:1px solid var(--primary);">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
          <div>
            <div class="ai-pill" style="margin-bottom:10px;">
              <span class="brand-dot"></span> WORKPLACE WELLNESS &amp; AI COACHING
            </div>
            <h2 style="font-size:22px;">Holistic Employee Well-Being &amp; Vitality</h2>
            <p style="color:var(--text-dim); font-size:13.5px; max-width:660px; margin-top:4px;">
              Answer your quick daily check-in to receive personalized AI stress-reduction advice, earn <b style="color:var(--primary);">+15 wellness points</b> daily, and keep your body and mind healthy!
            </p>
          </div>
          <div style="display:flex; align-items:center; gap:14px;">
            <div style="text-align:right;">
              <div class="mono" style="font-size:26px; font-weight:800; color:var(--primary);">${data.total_wellness_points}</div>
              <div style="font-size:11px; color:var(--text-dim); text-transform:uppercase;">Wellness Points</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Daily Check-in Card vs AI Tip Card -->
      <div class="grid-2" style="margin-bottom:28px;">
        <div class="card">
          <div class="section-header" style="margin-top:0;">
            <div>
              <div class="section-title">🌅 Daily Wellness Check-In</div>
              <div class="section-subtitle">Takes 20 seconds · Earn +15 Points</div>
            </div>
            ${data.checked_in_today ? `<span class="badge-tag badge-teal">✓ Checked In Today</span>` : `<span class="badge-tag badge-gold">Pending Check-In</span>`}
          </div>

          ${data.checked_in_today && data.today_checkin ? `
            <div style="background:var(--surface-2); border-radius:14px; padding:18px; border:1px solid var(--border);">
              <div style="display:flex; align-items:center; gap:14px; margin-bottom:12px;">
                <div style="font-size:36px;">${data.today_checkin.feeling_mood}</div>
                <div>
                  <div style="font-weight:700; font-size:15px; color:var(--text-main);">Today's Check-In Recorded</div>
                  <div style="font-size:12px; color:var(--text-dim);">
                    Stress Level: <b class="mono" style="color:var(--text-main);">${data.today_checkin.stress_level}/10</b> | 
                    Energy: <b class="mono" style="color:var(--text-main);">${data.today_checkin.energy_level}/10</b> | 
                    Sleep: <b style="color:var(--text-main);">${data.today_checkin.sleep_quality}</b>
                  </div>
                </div>
              </div>
              <div style="font-size:13px; color:var(--primary); font-weight:600;">
                +15 Wellness points added to your leaderboard total!
              </div>
            </div>
          ` : `
            <!-- Interactive Check-In Form -->
            <div id="checkin-form">
              <label class="form-label" style="margin-bottom:10px;">1. How are you feeling right now?</label>
              <div style="display:flex; gap:10px; margin-bottom:18px;" id="mood-picker">
                ${['😄','🙂','😐','😔','😣'].map(m => `
                  <button type="button" class="btn-pill" style="font-size:22px; padding:8px 14px; ${this.selectedMood === m ? 'background:var(--primary-deep); border-color:var(--primary);' : ''}" onclick="WellnessModule.pickMood('${m}', this)">
                    ${m}
                  </button>
                `).join('')}
              </div>

              <div class="grid-2" style="gap:14px; margin-bottom:18px;">
                <div>
                  <label class="form-label">2. Stress Level (1 low – 10 high): <span id="stress-val-display" class="mono" style="color:var(--primary);">4</span></label>
                  <input type="range" min="1" max="10" value="4" id="range-stress" class="form-input" style="padding:4px;" oninput="document.getElementById('stress-val-display').textContent=this.value">
                </div>
                <div>
                  <label class="form-label">3. Energy Level (1 low – 10 high): <span id="energy-val-display" class="mono" style="color:var(--primary);">7</span></label>
                  <input type="range" min="1" max="10" value="7" id="range-energy" class="form-input" style="padding:4px;" oninput="document.getElementById('energy-val-display').textContent=this.value">
                </div>
              </div>

              <div class="form-group" style="margin-bottom:20px;">
                <label class="form-label">4. Did you get restful sleep last night?</label>
                <select id="select-sleep" class="form-select">
                  <option value="Yes">Yes — Slept well (7+ hours)</option>
                  <option value="Somewhat">Somewhat — Moderate sleep</option>
                  <option value="No">No — Poor or interrupted sleep</option>
                </select>
              </div>

              <button class="btn-pill btn-primary" style="width:100%; justify-content:center; padding:12px;" onclick="WellnessModule.submitCheckin()">
                ⚡ Submit Check-In &amp; Get AI Guidance (+15 Pts)
              </button>
            </div>
          `}
        </div>

        <!-- AI Wellness Coach Tip Box -->
        <div class="card" style="display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <div class="section-header" style="margin-top:0;">
              <div>
                <div class="section-title">🤖 AI Wellness Coach Suggestions</div>
                <div class="section-subtitle">Personalized tips tailored to your mood, stress &amp; sleep stamina</div>
              </div>
            </div>

            <div style="background:rgba(34,211,181,0.06); border:1px solid rgba(34,211,181,0.25); border-radius:14px; padding:20px; font-size:14.5px; line-height:1.65; color:var(--text-main);">
              ${(data.checked_in_today && data.today_checkin) ? `
                <div style="font-weight:700; color:var(--primary); margin-bottom:8px; display:flex; align-items:center; gap:6px;">
                  💡 Personalized AI Recommendation:
                </div>
                "${data.today_checkin.ai_suggestion}"
              ` : `
                <div style="font-weight:700; color:var(--primary); margin-bottom:8px;">
                  ⚡ Daily Vitality Tip:
                </div>
                "Consistent breaks restore cognitive focus. Try the 20-20-20 rule during high-intensity coding sessions: every 20 minutes, look at something 20 feet away for 20 seconds. Complete your check-in on the left for tailored AI analysis!"
              `}
            </div>
          </div>

          <!-- Hydration & Break Reminder Toggles -->
          <div style="margin-top:20px; border-top:1px solid var(--border); padding-top:16px;">
            <div style="font-size:12px; font-weight:700; color:var(--text-dim); text-transform:uppercase; margin-bottom:10px;">Active Workspace Reminders</div>
            <div class="grid-2" style="gap:10px;">
              <button class="btn-pill" style="justify-content:space-between; background:var(--surface-2); border-color:var(--border);" onclick="WellnessModule.toggleReminder('Hydration')">
                <span>💧 Hydration Reminder (Every 2h)</span>
                <span class="badge-tag badge-teal">ACTIVE</span>
              </button>
              <button class="btn-pill" style="justify-content:space-between; background:var(--surface-2); border-color:var(--border);" onclick="WellnessModule.toggleReminder('Break')">
                <span>🧘 Mindful Break (Every 90m)</span>
                <span class="badge-tag badge-teal">ACTIVE</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Mood Tracker Trend Chart -->
      <div class="card" style="margin-bottom:28px;">
        <div class="section-header" style="margin-top:0;">
          <div>
            <div class="section-title">📊 7-Day Mood &amp; Stress Trend Analysis</div>
            <div class="section-subtitle">Tracking your emotional well-being and energy rhythm over time</div>
          </div>
          <span class="badge-tag badge-violet">Vitality Tracker</span>
        </div>
        <div id="chart-mood-container"></div>
      </div>

      <!-- Wellness Challenges & Badges -->
      <div class="section-header">
        <div>
          <div class="section-title">🌿 Active Wellness Challenges &amp; Badges</div>
          <div class="section-subtitle">Participate in healthy habit challenges to earn points and exclusive badges</div>
        </div>
      </div>

      <div class="grid-3" style="margin-bottom:32px;">
        ${data.active_challenges.map(ch => `
          <div class="card">
            <div style="font-weight:700; font-size:16px; margin-bottom:6px; color:var(--text-main);">${ch.title}</div>
            <p style="font-size:13px; color:var(--text-dim); line-height:1.5; margin-bottom:16px; min-height:42px;">
              ${ch.description}
            </p>
            <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border); padding-top:12px;">
              <div>
                <span class="mono" style="font-weight:800; font-size:13px; color:var(--primary);">+${ch.reward_points} Pts</span>
                <span style="font-size:11px; color:var(--text-faint); display:block;">Badge: ${ch.badge_reward}</span>
              </div>
              <button class="btn-pill btn-primary" style="padding:6px 14px; font-size:12px;" onclick="WellnessModule.completeChallenge('${ch.id}', '${ch.title}', ${ch.reward_points})">
                Mark Done (+${ch.reward_points})
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    // Render mood trend chart
    ChartsModule.renderMoodTrend("chart-mood-container", data.mood_history);
  },

  pickMood(m, btnEl) {
    this.selectedMood = m;
    const btns = document.querySelectorAll("#mood-picker button");
    btns.forEach(b => {
      b.style.background = "var(--surface-2)";
      b.style.borderColor = "var(--border)";
    });
    btnEl.style.background = "var(--primary-deep)";
    btnEl.style.borderColor = "var(--primary)";
  },

  async submitCheckin() {
    const stress = parseInt(document.getElementById("range-stress").value);
    const energy = parseInt(document.getElementById("range-energy").value);
    const sleep = document.getElementById("select-sleep").value;

    AppController.toast("Submitting wellness check-in... running AI evaluation...");

    try {
      await ApiClient.request("/wellness/checkin", {
        method: "POST",
        body: JSON.stringify({
          employee_id: AuthModule.currentUser.id,
          feeling_mood: this.selectedMood,
          stress_level: stress,
          energy_level: energy,
          sleep_quality: sleep
        })
      });
      AppController.toast("🎉 Check-In Recorded! +15 Wellness points added.");
      this.render(document.getElementById("view-container"));
    } catch (e) {
      // fallback
      if (this.dashboard) {
        this.dashboard.checked_in_today = true;
        this.dashboard.today_checkin = {
          feeling_mood: this.selectedMood,
          stress_level: stress,
          energy_level: energy,
          sleep_quality: sleep,
          ai_suggestion: stress >= 7 ? "High stress alert: Take a 10-minute breathing microbreak and protect your afternoon block time." : "Consistent well-being: You are well-balanced today! Remember to hydrate and follow the 20-20-20 eye rule."
        };
        this.dashboard.total_wellness_points += 15;
      }
      AppController.toast("🎉 Check-In Recorded! +15 Wellness points added.");
      this.render(document.getElementById("view-container"));
    }
  },

  toggleReminder(name) {
    AppController.toast(`✓ Updated ${name} Reminder setting`);
  },

  async completeChallenge(id, title, pts) {
    AppController.toast(`Marking challenge complete: ${title}...`);
    try {
      await ApiClient.request(`/wellness/challenge-complete?employee_id=${AuthModule.currentUser.id}&challenge_id=${id}&challenge_title=${title}&reward_points=${pts}`, { method: "POST" });
    } catch (e) {}
    AppController.toast(`🎉 Completed '${title}'! Awarded +${pts} Points & Badge!`);
    this.render(document.getElementById("view-container"));
  }
};
