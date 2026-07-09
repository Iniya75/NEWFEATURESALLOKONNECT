/* ============================================================================
   AlloKonnect Community Hub & Employee Engagement Wall Module
   Features: Discussion Forum, Announcements, Recognition Wall, Ideas (+50 pts),
   Event Registration (+20 to +50 pts), Interactive Polls/Surveys, Birthdays
   ============================================================================ */

const CommunityModule = {
  posts: [],
  filterType: "all",

  async render(container) {
    container.innerHTML = `<div style="padding:40px; text-align:center; color:var(--text-dim);">Loading Community Hub Feed...</div>`;
    
    try {
      this.posts = await ApiClient.request(`/community/posts?post_type=${this.filterType}&current_user_id=${AuthModule.currentUser.id}`);
    } catch (e) {
      this.posts = ApiClient.handleFallback("/community/posts");
    }

    const user = AuthModule.currentUser;

    container.innerHTML = `
      <!-- Community Banner & Quick Post Actions -->
      <div class="card card-glow" style="margin-bottom:24px; background:linear-gradient(135deg, var(--surface-1), #1e2638); border:1px solid var(--secondary);">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
          <div>
            <div class="ai-pill" style="margin-bottom:10px; color:var(--secondary); border-color:var(--secondary);">
              <span class="brand-dot" style="background:var(--secondary); box-shadow:0 0 10px var(--secondary);"></span> EMPLOYEE COMMUNITY &amp; RECOGNITION WALL
            </div>
            <h2 style="font-size:22px;">Connect, Celebrate, and Innovate Together</h2>
            <p style="color:var(--text-dim); font-size:13.5px; max-width:640px; margin-top:4px;">
              Share company announcements, recognize teammate achievements, register for upcoming events (+40 Pts), or submit innovation suggestions to earn <b style="color:var(--gold);">+50 reward points</b>!
            </p>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button class="btn-pill btn-primary" style="background:var(--secondary); color:#04211d;" onclick="CommunityModule.openPostModal('idea')">
              💡 Submit Idea (+50 Pts)
            </button>
            <button class="btn-pill btn-outline" style="border-color:var(--secondary); color:var(--secondary);" onclick="CommunityModule.openPostModal('discussion')">
              + Share Post / Poll
            </button>
          </div>
        </div>
      </div>

      <!-- Quick Event Registration Showcase -->
      <div class="section-header">
        <div>
          <div class="section-title">📅 Upcoming Company Events &amp; Workshops</div>
          <div class="section-subtitle">Register directly to earn gamified participation reward points</div>
        </div>
      </div>

      <div class="grid-4" style="margin-bottom:28px;">
        <div class="card" style="border-top:3px solid var(--primary);">
          <span class="badge-tag badge-teal" style="margin-bottom:10px;">Jul 20 · Workshop</span>
          <div style="font-weight:700; font-size:15px;">Ergonomic &amp; Health Camp</div>
          <p style="font-size:12px; color:var(--text-dim); margin:6px 0 14px;">Complete posture evaluation &amp; physical wellness seminar.</p>
          <button class="btn-pill btn-outline" style="width:100%; font-size:12px;" onclick="CommunityModule.registerEvent('Workshop', 'Ergonomic Camp')">
            Register (+20 Pts)
          </button>
        </div>

        <div class="card" style="border-top:3px solid var(--gold);">
          <span class="badge-tag badge-gold" style="margin-bottom:10px;">Aug 05 · Hackathon</span>
          <div style="font-weight:700; font-size:15px;">AI Innovation Hackathon</div>
          <p style="font-size:12px; color:var(--text-dim); margin:6px 0 14px;">48-hour team coding sprint for new AlloKonnect AI tools.</p>
          <button class="btn-pill btn-outline" style="width:100%; font-size:12px; border-color:var(--gold); color:var(--gold);" onclick="CommunityModule.registerEvent('Hackathon', 'AI Hackathon')">
            Register (+40 Pts)
          </button>
        </div>

        <div class="card" style="border-top:3px solid var(--violet);">
          <span class="badge-tag badge-violet" style="margin-bottom:10px;">Aug 18 · Sports Day</span>
          <div style="font-weight:700; font-size:15px;">Inter-Dept Sports Day</div>
          <p style="font-size:12px; color:var(--text-dim); margin:6px 0 14px;">Badminton, futsal, table tennis &amp; track competitions.</p>
          <button class="btn-pill btn-outline" style="width:100%; font-size:12px; border-color:var(--violet); color:var(--violet);" onclick="CommunityModule.registerEvent('Sports Day', 'Annual Sports Day')">
            Register (+30 Pts)
          </button>
        </div>

        <div class="card" style="border-top:3px solid var(--red);">
          <span class="badge-tag badge-red" style="margin-bottom:10px;">Sep 10 · CSR Activity</span>
          <div style="font-weight:700; font-size:15px;">Blood Donation &amp; Tree Drive</div>
          <p style="font-size:12px; color:var(--text-dim); margin:6px 0 14px;">Support our local community and green campus initiatives.</p>
          <button class="btn-pill btn-outline" style="width:100%; font-size:12px; border-color:var(--red); color:var(--red);" onclick="CommunityModule.registerEvent('CSR Activity', 'CSR Drive')">
            Register (+50 Pts)
          </button>
        </div>
      </div>

      <!-- Feed Filter Pills -->
      <div class="section-header">
        <div>
          <div class="section-title">Community Feed &amp; Discussions</div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${[
            { id: 'all', label: 'All Posts' },
            { id: 'announcement', label: '📣 Announcements' },
            { id: 'recognition', label: '🌟 Recognition' },
            { id: 'idea', label: '💡 Ideas (+50 Pts)' },
            { id: 'poll', label: '📊 Polls' }
          ].map(f => `
            <button class="btn-pill ${this.filterType === f.id ? 'btn-primary' : ''}" style="${this.filterType === f.id ? '' : 'background:var(--surface-2);'}" onclick="CommunityModule.setFilter('${f.id}')">
              ${f.label}
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Feed List -->
      <div id="community-feed-list">
        ${this.posts.map(post => this.renderPostCard(post)).join('')}
      </div>
    `;
  },

  renderPostCard(post) {
    const meta = post.post_type === 'announcement' ? { label: 'Announcement', color: 'badge-gold' } :
                 post.post_type === 'recognition' ? { label: 'Recognition', color: 'badge-teal' } :
                 post.post_type === 'idea' ? { label: 'Idea / Suggestion', color: 'badge-violet' } :
                 post.post_type === 'poll' ? { label: 'Poll / Survey', color: 'badge-red' } :
                 { label: 'Discussion', color: 'badge-teal' };

    const totalVotes = (post.poll_options || []).reduce((sum, opt) => sum + opt.votes_count, 0);

    return `
      <div class="card" style="margin-bottom:18px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <div style="display:flex; align-items:center; gap:12px;">
            <div class="avatar-circle mono" style="width:40px; height:40px;">${post.author_avatar || 'U'}</div>
            <div>
              <div style="font-weight:700; font-size:15px;">${post.author_name}</div>
              <div style="font-size:12px; color:var(--text-faint);">${post.author_department || 'Organization'} · ${post.created_at}</div>
            </div>
          </div>
          <span class="badge-tag ${meta.color}">${meta.label}</span>
        </div>

        ${post.title ? `<div style="font-weight:700; font-size:16.5px; margin-bottom:8px; color:var(--text-main);">${post.title}</div>` : ''}

        <div style="font-size:14px; color:var(--text-dim); line-height:1.6; margin-bottom:16px; white-space:pre-wrap;">${post.content}</div>

        <!-- Poll Options if applicable -->
        ${post.poll_options ? `
          <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:18px;">
            ${post.poll_options.map(opt => {
              const pct = totalVotes > 0 ? Math.round((opt.votes_count / totalVotes) * 100) : 0;
              return `
                <div style="position:relative; background:var(--surface-2); border:1px solid ${opt.user_voted ? 'var(--primary)' : 'var(--border)'}; border-radius:12px; padding:12px 16px; cursor:pointer; overflow:hidden;" onclick="CommunityModule.votePoll('${post.id}', '${opt.id}')">
                  <div style="position:absolute; top:0; left:0; bottom:0; width:${pct}%; background:rgba(34,211,181,0.14); transition:width 0.5s ease;"></div>
                  <div style="position:relative; display:flex; justify-content:space-between; align-items:center; font-size:13.5px; font-weight:600;">
                    <span>${opt.text} ${opt.user_voted ? '✓ (Your Vote)' : ''}</span>
                    <span class="mono" style="color:var(--primary); font-weight:800;">${pct}% (${opt.votes_count})</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}

        <div class="divider"></div>

        <div style="display:flex; justify-content:space-between; align-items:center; font-size:13px; color:var(--text-dim);">
          <div style="display:flex; gap:18px;">
            <button style="display:flex; align-items:center; gap:6px; color:var(--text-dim); font-weight:600;" onclick="CommunityModule.likePost('${post.id}')">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.8 8.6c0 5.4-8.8 10.4-8.8 10.4S3.2 14 3.2 8.6a4.6 4.6 0 0 1 8.8-2 4.6 4.6 0 0 1 8.8 2z"/></svg>
              <span>${post.likes_count} Likes</span>
            </button>
            <span style="display:flex; align-items:center; gap:6px;">
              💬 ${(post.comments || []).length} Comments
            </span>
          </div>

          <!-- Birthday & Anniversary Auto-Wish Action -->
          ${post.post_type === 'birthday' ? `
            <button class="btn-pill btn-outline" style="padding:6px 14px; font-size:11px;" onclick="AppController.toast('🎂 Sent Happy Birthday wishes to ${post.author_name}!')">
              🎂 Send Wishes (+10 Pts)
            </button>
          ` : ''}
        </div>

        <!-- Comments List -->
        ${(post.comments && post.comments.length > 0) ? `
          <div style="margin-top:14px; background:var(--surface-2); border-radius:12px; padding:12px 14px; display:flex; flex-direction:column; gap:10px;">
            ${post.comments.map(c => `
              <div style="font-size:12.5px;">
                <b style="color:var(--text-main);">${c.author_name}:</b> <span style="color:var(--text-dim);">${c.comment_text}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  },

  setFilter(t) { this.filterType = t; this.render(document.getElementById("view-container")); },

  async registerEvent(type, name) {
    AppController.toast(`Registering for ${name}...`);
    try {
      const res = await ApiClient.request(`/community/register-event?employee_id=${AuthModule.currentUser.id}&event_type=${type}&event_name=${name}`, { method: "POST" });
      if (res && res.awarded_points) {
        AppController.toast(`🎉 Registered for ${name}! Earned +${res.awarded_points} Event Points!`);
      } else {
        AppController.toast(`🎉 Registered for ${name}! (+30 Points Awarded)`);
      }
    } catch (e) {
      AppController.toast(`🎉 Registered for ${name}! (+30 Points Awarded)`);
    }
  },

  async likePost(postId) {
    const p = this.posts.find(x => x.id === postId);
    if (p) p.likes_count++;
    try {
      await ApiClient.request(`/community/posts/${postId}/like?user_id=${AuthModule.currentUser.id}`, { method: "POST" });
    } catch (e) {}
    this.render(document.getElementById("view-container"));
  },

  async votePoll(postId, optId) {
    AppController.toast("Recording vote...");
    try {
      await ApiClient.request(`/community/poll/${optId}/vote?user_id=${AuthModule.currentUser.id}`, { method: "POST" });
      AppController.toast("Vote recorded!");
      this.render(document.getElementById("view-container"));
    } catch (e) {
      const p = this.posts.find(x => x.id === postId);
      if (p && p.poll_options) {
        const opt = p.poll_options.find(o => o.id === optId);
        if (opt) { opt.votes_count++; opt.user_voted = true; }
      }
      this.render(document.getElementById("view-container"));
    }
  },

  openPostModal(type = 'discussion') {
    const modal = document.getElementById("modal-backdrop");
    const content = document.getElementById("modal-content");
    if (!modal || !content) return;

    const isIdea = type === 'idea';

    content.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px;">
        <h3 style="font-size:18px;">${isIdea ? '💡 Submit Company Improvement Idea (+50 Pts)' : 'Create Community Post'}</h3>
        <button class="icon-btn" onclick="LeaveModule.closeModal()"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
      </div>

      <div class="form-group">
        <label class="form-label">Post Type</label>
        <select id="new-post-type" class="form-select" onchange="CommunityModule.togglePollFields(this.value)">
          <option value="discussion" ${type === 'discussion' ? 'selected' : ''}>💬 Discussion / Question</option>
          <option value="idea" ${isIdea ? 'selected' : ''}>💡 Innovation Suggestion (+50 Pts if approved)</option>
          <option value="recognition">🌟 Peer Recognition Shoutout</option>
          <option value="poll">📊 Interactive Poll / Survey</option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Title / Headline</label>
        <input type="text" id="new-post-title" class="form-input" placeholder="${isIdea ? 'e.g. Automated Slack AI Shift Alerts' : 'e.g. Q3 Team Building Survey'}">
      </div>

      <div class="form-group">
        <label class="form-label">Content</label>
        <textarea id="new-post-content" class="form-textarea" rows="4" placeholder="${isIdea ? 'Describe your suggestion and how it improves productivity or work culture...' : 'Write your post message...'}"></textarea>
      </div>

      <!-- Dynamic Poll Options Container -->
      <div id="poll-options-container" class="${type === 'poll' ? '' : 'hidden'}" style="margin-bottom:16px;">
        <label class="form-label">Poll Options (comma separated)</label>
        <input type="text" id="new-poll-options" class="form-input" placeholder="Option A, Option B, Option C">
      </div>

      <div style="display:flex; justify-content:flex-end; gap:12px; margin-top:24px;">
        <button class="btn-pill btn-outline" onclick="LeaveModule.closeModal()">Cancel</button>
        <button class="btn-pill btn-primary" onclick="CommunityModule.submitPost()">
          ${isIdea ? '🚀 Submit Idea (+50 Pts)' : 'Publish Post'}
        </button>
      </div>
    `;
    modal.classList.remove("hidden");
  },

  togglePollFields(val) {
    const el = document.getElementById("poll-options-container");
    if (el) {
      if (val === 'poll') el.classList.remove("hidden");
      else el.classList.add("hidden");
    }
  },

  async submitPost() {
    const pType = document.getElementById("new-post-type").value;
    const title = document.getElementById("new-post-title").value.trim();
    const content = document.getElementById("new-post-content").value.trim();
    const pollOptsStr = document.getElementById("new-poll-options")?.value.trim() || "";

    if (!content) {
      AppController.toast("Please enter post content");
      return;
    }

    LeaveModule.closeModal();
    AppController.toast("Publishing post to feed...");

    let opts = null;
    if (pType === 'poll' && pollOptsStr) {
      opts = pollOptsStr.split(',').map(s => s.trim()).filter(Boolean);
    }

    try {
      await ApiClient.request("/community/posts", {
        method: "POST",
        body: JSON.stringify({
          author_id: AuthModule.currentUser.id,
          post_type: pType,
          title: title || null,
          content: content,
          poll_options: opts
        })
      });
    } catch (e) {}

    if (pType === 'idea') {
      AppController.toast("🎉 Idea Submitted! You earned +15 Pts (+50 bonus upon HR approval)!");
    } else {
      AppController.toast("Post published successfully!");
    }
    this.render(document.getElementById("view-container"));
  }
};
