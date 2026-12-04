// Central Backend & Supabase Configuration (RahiTech.in — Ultra-Lean Production Architecture)
const RAHITECH_CONFIG = {
  SUPABASE_URL: 'https://ejofuabjfdvgwwsuarcm.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_YZpm_YxBT-bJB_STBws20A_xAd9pbHR',
  CUSTOM_API_BASE: 'https://api.rahitech.in',
  MAX_LOG_STRING_LENGTH: 200 // Truncate payload strings to preserve Supabase DB storage
};

let supabaseClient = null;

if (typeof window !== 'undefined' && window.supabase) {
  supabaseClient = window.supabase.createClient(
    RAHITECH_CONFIG.SUPABASE_URL,
    RAHITECH_CONFIG.SUPABASE_ANON_KEY,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    }
  );
}

// Utility to minimize payload size and avoid DB storage bloat
function trimLean(text, maxLength = RAHITECH_CONFIG.MAX_LOG_STRING_LENGTH) {
  if (!text || typeof text !== 'string') return text;
  return text.trim().substring(0, maxLength);
}

const RahiBackend = {
  isConfigured() {
    return supabaseClient !== null;
  },

  async getPortalBundle() {
    const { data, error } = await supabaseClient.rpc('get_portal_bundle');
    if (error) throw error;
    return data;
  },

  async getCurrentUser() {
    if (!this.isConfigured()) return null;
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session) return null;

    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('full_name, role, phone')
      .eq('id', session.user.id)
      .single();

    return {
      ...session.user,
      profile: profile || { role: 'user', full_name: trimLean(session.user.user_metadata?.full_name || 'Member', 50) }
    };
  },

  async signUp(fullName, email, phone, password) {
    const leanName = trimLean(fullName, 60);
    const leanPhone = trimLean(phone, 20);
    const { data, error } = await supabaseClient.auth.signUp({
      email: trimLean(email, 80),
      password,
      options: { data: { full_name: leanName, phone: leanPhone } }
    });
    if (error) throw error;
    return data;
  },

  async signIn(email, password) {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: trimLean(email, 80),
      password
    });
    if (error) throw error;
    return data;
  },

  async signInWithGoogle() {
    const { data, error } = await supabaseClient.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + '/portal.html' }
    });
    if (error) throw error;
    return data;
  },

  async signOut() {
    if (supabaseClient) {
      await supabaseClient.auth.signOut();
    }
    window.location.href = 'portal.html';
  },

  async secureCheckout(workshopSlug, promoCode = 'FIRST100') {
    const { data, error } = await supabaseClient.rpc('secure_workshop_checkout', {
      p_workshop_slug: trimLean(workshopSlug, 50),
      p_promo_code: trimLean(promoCode, 20)
    });
    if (error) throw error;
    return data;
  },

  async markAttendanceByPassCode(passCode) {
    const { data, error } = await supabaseClient.rpc('verify_and_mark_attendance', {
      p_pass_code: trimLean(passCode, 30)
    });
    if (error) throw error;
    return data;
  },

  async verifyCertificate(certId) {
    const leanCertId = trimLean(certId, 30).toUpperCase();
    const { data, error } = await supabaseClient
      .from('certificates')
      .select('cert_id, student_name, course_name, issue_date')
      .eq('cert_id', leanCertId)
      .single();
    if (error || !data) return null;
    return data;
  }
};

// ============================================================================
// UNIVERSAL FORCE LIGHT THEME ACROSS ALL PAGES & SECTIONS
// ============================================================================
(function forceUniversalLightTheme() {
  if (typeof document === 'undefined') return;
  try {
    localStorage.setItem('rahitech-theme', 'light');
    localStorage.setItem('theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  } catch (e) {}

  const lightCss = `
    :root, [data-theme="light"], [data-theme="dark"] {
      --bg: #f8fafc !important;
      --bg-alt: #eef2ff !important;
      --surface: #ffffff !important;
      --surface-2: #f1f5f9 !important;
      --surface-hover: #f1f5f9 !important;
      --border: rgba(15, 23, 42, 0.12) !important;
      --border-strong: rgba(37, 99, 235, 0.35) !important;
      --text: #0f172a !important;
      --text-muted: #475569 !important;
      --muted: #475569 !important;
      --primary: #2563eb !important;
      --accent: #059669 !important;
    }

    html, body {
      background: #f8fafc !important;
      background-color: #f8fafc !important;
      color: #0f172a !important;
    }

    .navbar, .topbar {
      background: rgba(255, 255, 255, 0.96) !important;
      color: #0f172a !important;
      border-bottom: 1px solid #e2e8f0 !important;
    }

    .hero, .sub-hero {
      background: linear-gradient(180deg, #eff6ff 0%, #f8fafc 100%) !important;
      color: #0f172a !important;
    }

    .section {
      background-color: #f8fafc !important;
      color: #0f172a !important;
    }

    .section-alt {
      background-color: #eef2ff !important;
      color: #0f172a !important;
    }

    .card, .panel, .info-panel, .dir-card, .stack-card, .gallery-item,
    .ownership-card, .contact-form, .console-card, .stat, .sub-box,
    .feed-box, .home-note-card, .app-promo-card, .app-modal-box,
    .apk-spec-box, .auth-card, .modal-box, .modal-content, .note-card {
      background: #ffffff !important;
      background-color: #ffffff !important;
      color: #0f172a !important;
      border-color: #cbd5e1 !important;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.06) !important;
    }

    .blink-ad-banner, .ws-notes-promo {
      background: linear-gradient(135deg, #fffbeb 0%, #eff6ff 100%) !important;
      color: #0f172a !important;
    }

    .console-header, .console-footer, .console-tabs, .app-install-steps,
    .workshop-agenda-card, .own-item, .mini-stack {
      background: #f1f5f9 !important;
      color: #1e293b !important;
      border-color: #e2e8f0 !important;
    }

    input, select, textarea, .input {
      background: #f8fafc !important;
      background-color: #f8fafc !important;
      color: #0f172a !important;
      border: 1px solid #cbd5e1 !important;
    }

    table, thead, tbody, tr, th, td {
      background-color: #ffffff !important;
      color: #0f172a !important;
      border-color: #e2e8f0 !important;
    }

    th {
      background-color: #eff6ff !important;
      color: #1e293b !important;
    }

    h1, h2, h3, h4, h5, strong, b, .brand-text {
      color: #0f172a !important;
    }

    p, span, label, small, li, .nav-link, .text-muted {
      color: #475569;
    }

    .btn-primary, .nav-login-pill, .btn-green, .btn-red, .btn-amber {
      color: #ffffff !important;
    }

    .footer {
      background: #f1f5f9 !important;
      color: #475569 !important;
      border-top: 1px solid #e2e8f0 !important;
    }

    .theme-btn {
      display: none !important;
    }
  `;

  if (!document.getElementById('rahitech-universal-light')) {
    const styleTag = document.createElement('style');
    styleTag.id = 'rahitech-universal-light';
    styleTag.textContent = lightCss;
    document.head.appendChild(styleTag);
  }
})();
```[cite: 19]

---

### 2. Updated `script.js` (Replace Existing `script.js`)

```javascript
// 1. Dynamic Year across all pages
const currentYear = new Date().getFullYear();
document.querySelectorAll('.year-copy').forEach(el => {
  el.textContent = currentYear;
});

// 2. Global Sliding Notification Ticker & Bold Login/Portal Button Upgrade
(function initGlobalTickerAndNav() {
  const navbar = document.querySelector('.navbar');
  if (navbar && !document.getElementById('rtGlobalTicker')) {
    const ticker = document.createElement('div');
    ticker.id = 'rtGlobalTicker';
    ticker.className = 'rt-ticker-wrap';
    ticker.innerHTML = `
      <div id="rtTickerTrack" class="rt-ticker-track">
        <span class="rt-ticker-item">🚀 Coming Soon: Next Live Tech Bootcamp &amp; Hands-On Certification Workshop on RahiTech.in! <a href="portal.html">Join Now →</a></span>
        <span class="rt-ticker-item">🎟️ First-Time Student Offer: Use Promo Code FIRST100 for 100% Fee Waiver! <a href="portal.html">Claim Free Pass →</a></span>
      </div>
    `;
    navbar.parentNode.insertBefore(ticker, navbar);
  }

  // Make Portal/Login nav link bold & highlighted across all pages
  document.querySelectorAll('a[href="portal.html"]').forEach(link => {
    if (link.closest('.nav-menu')) {
      link.classList.add('nav-login-pill');
      link.innerHTML = '🔐 Login / Portal';
    }
  });
})();

// 3. Enforce Pure Light Theme Everywhere (Remove Dark Mode Default)
const rootEl = document.documentElement;
rootEl.setAttribute('data-theme', 'light');
try {
  localStorage.setItem('rahitech-theme', 'light');
  localStorage.setItem('theme', 'light');
} catch (e) {}

// 4. Mobile Navigation Menu
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');
if (hamburger && navMenu) {
  hamburger.addEventListener('click', () => navMenu.classList.toggle('open'));
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => navMenu.classList.remove('open'));
  });
}

// 5. Interactive Hero Console Switcher
const serviceData = {
  genai: {
    node: 'ai.rahitech.in / PrinceSmartAI',
    backend: 'Python • FastAPI • LangChain • Groq',
    desc: 'Real-time LLM reasoning, prompt automation & AI assistants',
    linkText: 'Open Gen AI Subpage →',
    linkUrl: 'genai.html'
  },
  cyber: {
    node: 'labs.rahitech.in / Security Suite',
    backend: 'Python • Linux • Packet & Log Forensics',
    desc: 'Network diagnostics, DNS/TLS security audits & web resilience testing',
    linkText: 'Open Cybersecurity Page →',
    linkUrl: 'cybersecurity.html'
  },
  web: {
    node: 'api.rahitech.in / Full-Stack Web',
    backend: 'Node.js • Express • NestJS • Supabase',
    desc: 'Scalable SaaS web apps, REST/GraphQL APIs & cloud databases',
    linkText: 'Explore Web Development →',
    linkUrl: 'webdev.html'
  },
  workshop: {
    node: 'workshops.rahitech.in / Live Academy',
    backend: 'Python (Django) • PHP (Laravel) • Live WebRTC',
    desc: 'Hands-on bootcamps in Gen AI, Coding & Cloud with verified certificates',
    linkText: 'View Live Workshops →',
    linkUrl: 'workshops.html'
  },
  support: {
    node: 'support.rahitech.in / Enterprise Desk',
    backend: 'PHP • Symfony • Cloud Infrastructure Ops',
    desc: 'Domain/DNS setup, SSL deployment, server tuning & system troubleshooting',
    linkText: 'Request IT Support →',
    linkUrl: 'itsupport.html'
  }
};

const tabs = document.querySelectorAll('.c-tab');
const cNode = document.getElementById('cNode');
const cBackend = document.getElementById('cBackend');
const cDesc = document.getElementById('cDesc');
const cLink = document.getElementById('cLink');

if (tabs.length > 0 && cNode && cBackend && cDesc && cLink) {
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const key = tab.getAttribute('data-tab');
      const info = serviceData[key];
      cNode.textContent = info.node;
      cBackend.textContent = info.backend;
      cDesc.textContent = info.desc;
      cLink.textContent = info.linkText;
      cLink.href = info.linkUrl;
      cLink.target = info.linkUrl.startsWith('http') ? '_blank' : '_self';
    });
  });
}

// 6. Gallery Filter
const filterBtns = document.querySelectorAll('.filter-btn');
const galleryItems = document.querySelectorAll('.gallery-item');

if (filterBtns.length > 0) {
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const category = btn.getAttribute('data-filter');
      galleryItems.forEach(item => {
        item.style.display = (category === 'all' || item.getAttribute('data-category') === category) ? 'block' : 'none';
      });
    });
  });
}

// 7. Scroll Reveal Animation
const revealElements = document.querySelectorAll('.reveal');
if (revealElements.length > 0) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealElements.forEach(el => observer.observe(el));
}

// 8. Load Live Sliding Notices & Dynamic Workshops from Supabase (Zero-Code Admin Sync)
window.addEventListener('DOMContentLoaded', async () => {
  if (typeof supabaseClient === 'undefined' || !supabaseClient) return;

  try {
    // Sync Sliding Ticker with Admin Panel
    const { data: notices } = await supabaseClient
      .from('site_notices')
      .select('message, cta_text, cta_link')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    const track = document.getElementById('rtTickerTrack');
    if (track && notices && notices.length > 0) {
      track.innerHTML = notices.map(n =>
        `<span class="rt-ticker-item">${n.message} <a href="${n.cta_link || 'portal.html'}">${n.cta_text || 'Explore →'}</a></span>`
      ).join('');
    }

    // Sync Live Workshops Grid on workshops.html with Mentors & Session Agenda
    const dynamicGrid = document.getElementById('liveWorkshopsGrid');
    if (dynamicGrid) {
      const { data: workshops } = await supabaseClient
        .from('workshops_catalog')
        .select('*')
        .eq('is_open', true)
        .order('created_at', { ascending: false });

      if (workshops && workshops.length > 0) {
        dynamicGrid.innerHTML = workshops.map(w => `
          <div class="dir-card featured-dir">
            <div class="dir-head">
              <span class="dir-icon">🎓</span>
              <span class="dir-status live">${w.mode || 'LIVE'}</span>
            </div>
            <h3>${w.title}</h3>
            <div class="workshop-meta">
              <span>${w.category || 'Bootcamp'}</span>
              ${w.event_schedule ? `<span>• 🕒 ${w.event_schedule}</span>` : ''}
              <span>• Certificate Included</span>
            </div>
            ${w.partner_name ? `<p style="color:#047857; font-weight:700; font-size:0.84rem; margin-bottom:8px;">🤝 Partner: ${w.partner_name}</p>` : ''}
            <div class="workshop-agenda-card">
              ${w.mentors ? `<div style="margin-bottom:6px;">👨‍🏫 <strong>Mentors:</strong> <span style="color:#1d4ed8; font-weight:600;">${w.mentors}</span></div>` : ''}
              <div>📌 <strong>Session Agenda:</strong> ${w.session_agenda || 'Hands-on live training, practical implementation & verified certification.'}</div>
            </div>
            <div class="dir-actions">
              <a href="portal.html" class="btn btn-primary btn-sm" style="display:inline-flex;">Enroll Free (₹0) &amp; Get QR Pass →</a>
            </div>
          </div>
        `).join('');
      }
    }
  } catch (err) {
    console.warn('Live sync skipped:', err.message);
  }
});

// 9. Live Web3Forms AJAX Handler
document.querySelectorAll('.live-web3-form').forEach(form => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const feedback = form.querySelector('.form-feedback');
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    const accessKey = form.querySelector('input[name="access_key"]')?.value;

    if (!accessKey || accessKey === 'YOUR_ACCESS_KEY_HERE') {
      const nameInput = form.querySelector('input[name="name"]');
      const userName = nameInput ? nameInput.value.trim() : 'User';
      feedback.textContent = `✓ Thank you, ${userName}!`;
      form.reset();
      setTimeout(() => { feedback.textContent = ''; }, 6000);
      return;
    }

    submitBtn.textContent = 'Submitting...';
    submitBtn.disabled = true;

    try {
      const formData = new FormData(form);
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
      });
      const result = await response.json();

      if (result.success) {
        feedback.textContent = '✓ Request submitted successfully! Check your email for updates.';
        form.reset();
      } else {
        feedback.textContent = '⚠ Submission failed. Please verify your Web3Forms Access Key.';
      }
    } catch (err) {
      feedback.textContent = '⚠ Network error. Please check your connection and try again.';
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
      setTimeout(() => { feedback.textContent = ''; }, 6000);
    }
  });
});