// 1. Dynamic Year across all pages
const currentYear = new Date().getFullYear();
document.querySelectorAll('.year-copy').forEach(el => {
  el.textContent = currentYear;
});

// 2. Global Sliding Notification Ticker & Smart Portal/Login Nav State
(function initGlobalTickerAndNav() {
  const navbar = document.querySelector('.navbar') || document.querySelector('.topbar');
  if (navbar && !document.getElementById('rtGlobalTicker') && !document.getElementById('slidingTickerWrap')) {
    const ticker = document.createElement('div');
    ticker.id = 'rtGlobalTicker';
    ticker.className = 'rt-ticker-wrap';
    ticker.innerHTML = `
      <div id="rtTickerTrack" class="rt-ticker-track">
        <span class="rt-ticker-item">🚀 Coming Soon: Next Live Tech Bootcamp &amp; Hands-On Certification Workshop on RahiTech.in! <a href="workshops.html" aria-label="Explore Live Workshops">Explore Bootcamp →</a></span>
        <span class="rt-ticker-item">🎟️ First-Time Student Offer: Use Promo Code FIRST100 for 100% Fee Waiver! <a href="portal.html" aria-label="Claim Free Pass on Portal">Claim Free Pass →</a></span>
      </div>
    `;
    navbar.parentNode.insertBefore(ticker, navbar);
  }

  document.querySelectorAll('a[href="portal.html"]').forEach(link => {
    if (link.closest('.nav-menu') && !link.id) {
      link.classList.add('nav-login-pill');
      link.innerHTML = '🔐 Login / Portal';
    }
  });
})();

// 3. Enforce Pure Light Theme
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
  hamburger.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });
}

// 5. Interactive Hero Console Switcher (only runs if console exists)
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

function getLiveSupabaseClient() {
  if (typeof initSupabaseClient === 'function') {
    const c = initSupabaseClient();
    if (c) return c;
  }
  if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient;
  if (window.supabaseClient) return window.supabaseClient;
  if (window.supabase && typeof window.supabase.createClient === 'function') {
    const url = (typeof RAHITECH_CONFIG !== 'undefined')
      ? RAHITECH_CONFIG.SUPABASE_URL
      : 'https://ejofuabjfdvgwwsuarcm.supabase.co';
    const key = (typeof RAHITECH_CONFIG !== 'undefined')
      ? RAHITECH_CONFIG.SUPABASE_ANON_KEY
      : 'sb_publishable_YZpm_YxBT-bJB_STBws20A_xAd9pbHR';
    const client = window.supabase.createClient(url, key);
    window.supabaseClient = client;
    return client;
  }
  return null;
}

function ensureBannerStyles() {
  if (document.getElementById('rtLiveBannerStyles')) return;
  const st = document.createElement('style');
  st.id = 'rtLiveBannerStyles';
  st.textContent = `
    .rt-live-banner-wrap { max-width: 1180px; margin: 18px auto 10px; padding: 0 20px; display: flex; flex-direction: column; gap: 14px; }
    .rt-live-banner-card {
      border-radius: 18px; padding: 22px 24px; color: #ffffff;
      display: flex; justify-content: space-between; align-items: center; gap: 18px; flex-wrap: wrap;
      box-shadow: 0 14px 32px rgba(15, 23, 42, 0.22);
    }
    .rt-live-banner-card.theme-blue-emerald { background: linear-gradient(125deg, #1d4ed8 0%, #0284c7 55%, #059669 100%); }
    .rt-live-banner-card.theme-amber-rose { background: linear-gradient(125deg, #b45309 0%, #d97706 55%, #e11d48 100%); }
    .rt-live-banner-card.theme-indigo-cyan { background: linear-gradient(125deg, #4338ca 0%, #2563eb 55%, #0891b2 100%); }
    .rt-live-banner-card.theme-slate-mint { background: linear-gradient(125deg, #0f172a 0%, #1e293b 55%, #059669 100%); }
    .rt-b-people { display: flex; align-items: center; gap: 10px; margin-top: 10px; flex-wrap: wrap; }
    .rt-b-avatar { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; border: 2px solid #ffffff; background: #fff; }
    .rt-b-sponsor { height: 34px; max-width: 120px; object-fit: contain; background: #ffffff; padding: 3px 8px; border-radius: 6px; }
    .rt-b-poster { width: 130px; height: 82px; object-fit: cover; border-radius: 10px; border: 2px solid rgba(255,255,255,0.45); }
    .rt-b-cta {
      background: #ffffff; color: #0f172a !important; font-weight: 800; font-size: 0.9rem;
      padding: 11px 20px; border-radius: 10px; text-decoration: none; display: inline-flex; align-items: center;
      box-shadow: 0 6px 16px rgba(0,0,0,0.2);
    }
  `;
  document.head.appendChild(st);
}

// Update nav links when user is already logged in
async function applySessionNavState(client) {
  try {
    if (!client || !client.auth) return;
    const { data: { session } } = await client.auth.getSession();
    if (session && session.user) {
      const displayName = (session.user.user_metadata?.full_name || '').trim().split(' ')[0];
      const label = displayName ? `🟢 ${displayName}'s Portal` : '🟢 Workspace';

      document.querySelectorAll('a[href="portal.html"], a[href="/portal"], a[href="/portal.html"]').forEach(link => {
        if (link.id === 'navPortalBtn') return;
        link.textContent = label;
      });
    }
  } catch (e) {}
}

// 8. Load Live CSS Banners, Sliding Notices & Dynamic Workshops from Supabase (Runs once)
let rtSupabaseSynced = false;
async function syncLiveContentFromSupabase() {
  if (rtSupabaseSynced) return;
  const client = getLiveSupabaseClient();
  if (!client) return;
  rtSupabaseSynced = true;

  await applySessionNavState(client);

  // A. Render Active CSS Workshop/Bootcamp Banners below hero (prevents above-the-fold CLS)
  try {
    const { data: banners } = await client
      .from('promo_banners')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(3);

    if (banners && banners.length > 0) {
      ensureBannerStyles();
      let slot = document.getElementById('rtLiveBannerSlot');
      if (!slot) {
        slot = document.createElement('div');
        slot.id = 'rtLiveBannerSlot';
        slot.className = 'rt-live-banner-wrap';
        const anchor = document.querySelector('.sub-hero') || document.querySelector('.hero') || document.querySelector('main');
        if (anchor && anchor.parentNode) {
          anchor.parentNode.insertBefore(slot, anchor.nextSibling);
        }
      }

      slot.innerHTML = banners.map((b, idx) => {
        const hasPeople = b.mentor_name || b.mentor_photo_url || b.sponsor_name || b.sponsor_logo_url;
        const rawLink = (b.cta_link || 'portal.html').trim();
        const targetHref = rawLink.includes('portal')
          ? `${rawLink}${rawLink.includes('?') ? '&' : '?'}enroll_title=${encodeURIComponent(b.title || '')}`
          : `portal.html?enroll_title=${encodeURIComponent(b.title || '')}`;
        const ctaText = (b.cta_text || 'Enroll Free Now →').trim();

        return `
          <div class="rt-live-banner-card ${b.theme_key || 'theme-blue-emerald'}">
            <div style="flex:1; min-width:230px;">
              <span style="display:inline-block; background:rgba(255,255,255,0.22); padding:3px 11px; border-radius:999px; font-size:0.74rem; font-weight:800;">
                ${b.badge_text || 'LIVE BOOTCAMP'}
              </span>
              <h2 style="font-size:1.35rem; margin:8px 0 4px; color:#ffffff;">${b.title}</h2>
              ${b.subtitle ? `<p style="font-size:0.92rem; color:rgba(255,255,255,0.92); margin:0;">${b.subtitle}</p>` : ''}
              ${b.schedule_text ? `<div style="margin-top:6px; font-size:0.84rem; font-weight:700; color:#fef08a;">🕒 ${b.schedule_text}</div>` : ''}
              ${hasPeople ? `
                <div class="rt-b-people">
                  ${b.mentor_photo_url ? `<img src="${b.mentor_photo_url}" class="rt-b-avatar" alt="Mentor" />` : ''}
                  ${b.mentor_name ? `<span style="font-size:0.84rem; font-weight:700;">👨‍🏫 ${b.mentor_name}</span>` : ''}
                  ${b.sponsor_logo_url ? `<img src="${b.sponsor_logo_url}" class="rt-b-sponsor" alt="Sponsor" />` : ''}
                  ${b.sponsor_name ? `<span style="font-size:0.8rem; font-weight:700; background:rgba(0,0,0,0.22); padding:3px 9px; border-radius:6px;">🤝 ${b.sponsor_name}</span>` : ''}
                </div>
              ` : ''}
            </div>
            <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
              ${b.poster_url ? `<img src="${b.poster_url}" class="rt-b-poster" alt="Poster" />` : ''}
              <a href="${targetHref}" class="rt-b-cta" aria-label="${ctaText} — ${b.title || 'Bootcamp ' + (idx + 1)}">${ctaText}</a>
            </div>
          </div>
        `;
      }).join('');
    }
  } catch (err) {
    console.warn('Banner sync skipped:', err.message);
  }

  // B. Sync Sliding Ticker with Admin Panel (Unique Link Labels for Accessibility)
  try {
    const { data: notices } = await client
      .from('site_notices')
      .select('message, cta_text, cta_link')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    const track = document.getElementById('rtTickerTrack') || document.getElementById('slidingTickerTrack');
    if (track && notices && notices.length > 0) {
      const usedLabels = new Set();
      track.innerHTML = notices.map((n, idx) => {
        const href = (n.cta_link || 'portal.html').trim();
        let label = (n.cta_text || 'Explore →').trim();
        if (usedLabels.has(label.toLowerCase())) {
          label = href.includes('workshop')
            ? 'Explore Workshops →'
            : (href.includes('portal') ? 'Register on Portal →' : `${label} (${idx + 1})`);
        }
        usedLabels.add(label.toLowerCase());
        return `<span class="rt-ticker-item">${n.message} <a href="${href}" aria-label="${label} — ${n.message}">${label}</a></span>`;
      }).join('');
    }
  } catch (err) {
    console.warn('Ticker sync skipped:', err.message);
  }

  // C. Sync Live Workshops Grid on workshops.html with Mentors & Session Agenda
  try {
    const dynamicGrid = document.getElementById('liveWorkshopsGrid');
    if (dynamicGrid) {
      const { data: workshops, error: wErr } = await client
        .from('workshops_catalog')
        .select('*')
        .eq('is_open', true)
        .order('created_at', { ascending: false });

      if (!wErr && workshops && workshops.length > 0) {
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
              <a href="portal.html?enroll_slug=${encodeURIComponent(w.slug || '')}&enroll_title=${encodeURIComponent(w.title || '')}" class="btn btn-primary btn-sm" style="display:inline-flex;">Enroll Free (₹0) &amp; Get QR Pass →</a>
            </div>
          </div>
        `).join('');
      }
    }
  } catch (err) {
    console.warn('Live sync skipped:', err.message);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  syncLiveContentFromSupabase();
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
