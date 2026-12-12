// Central Backend & Supabase Configuration (RahiTech.in — Ultra-Lean Production Architecture)
const RAHITECH_CONFIG = {
  SUPABASE_URL: 'https://ejofuabjfdvgwwsuarcm.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_YZpm_YxBT-bJB_STBws20A_xAd9pbHR',
  CUSTOM_API_BASE: 'https://api.rahitech.in',
  MAX_LOG_STRING_LENGTH: 200 // Truncate payload strings to preserve Supabase DB storage
};

let supabaseClient = null;

function initSupabaseClient() {
  if (supabaseClient) return supabaseClient;
  if (typeof window !== 'undefined' && window.supabase && typeof window.supabase.createClient === 'function') {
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
    window.supabaseClient = supabaseClient;
  }
  return supabaseClient;
}

initSupabaseClient();

// Utility to minimize payload size and avoid DB storage bloat
function trimLean(text, maxLength = RAHITECH_CONFIG.MAX_LOG_STRING_LENGTH) {
  if (!text || typeof text !== 'string') return text;
  return text.trim().substring(0, maxLength);
}

const RahiBackend = {
  isConfigured() {
    return initSupabaseClient() !== null;
  },

  async getPortalBundle() {
    const client = initSupabaseClient();
    const { data, error } = await client.rpc('get_portal_bundle');
    if (error) throw error;
    return data;
  },

  async getCurrentUser() {
    const client = initSupabaseClient();
    if (!client) return null;
    const { data: { session } } = await client.auth.getSession();
    if (!session) return null;

    const { data: profile } = await client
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
    const client = initSupabaseClient();
    const leanName = trimLean(fullName, 60);
    const leanPhone = trimLean(phone, 20);
    const { data, error } = await client.auth.signUp({
      email: trimLean(email, 80),
      password,
      options: { data: { full_name: leanName, phone: leanPhone } }
    });
    if (error) throw error;
    return data;
  },

  async signIn(email, password) {
    const client = initSupabaseClient();
    const { data, error } = await client.auth.signInWithPassword({
      email: trimLean(email, 80),
      password
    });
    if (error) throw error;
    return data;
  },

  async signInWithGoogle() {
    const client = initSupabaseClient();
    const { data, error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + '/portal.html' }
    });
    if (error) throw error;
    return data;
  },

  async signOut() {
    const client = initSupabaseClient();
    if (client) {
      await client.auth.signOut();
    }
    window.location.href = 'portal.html';
  },

  async secureCheckout(workshopSlug, promoCode = 'FIRST100') {
    const client = initSupabaseClient();
    const { data, error } = await client.rpc('secure_workshop_checkout', {
      p_workshop_slug: trimLean(workshopSlug, 50),
      p_promo_code: trimLean(promoCode, 20)
    });
    if (error) throw error;
    return data;
  },

  async markAttendanceByPassCode(passCode) {
    const client = initSupabaseClient();
    const { data, error } = await client.rpc('verify_and_mark_attendance', {
      p_pass_code: trimLean(passCode, 30)
    });
    if (error) throw error;
    return data;
  },

  async verifyCertificate(certId) {
    const client = initSupabaseClient();
    const leanCertId = trimLean(certId, 30).toUpperCase();
    const { data, error } = await client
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
    .apk-spec-box, .auth-card, .modal-box, .modal-content, .note-card,
    .auth-wrapper, .dash-header, .kpi-card, .ws-icon-btn, .catalog-item,
    .pass-card, .checkout-modal {
      background: #ffffff !important;
      background-color: #ffffff !important;
      color: #0f172a !important;
      border-color: #cbd5e1 !important;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.06) !important;
    }

    .blink-ad-banner, .ws-notes-promo {
      background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%) !important;
      color: #ffffff !important;
    }

    .console-header, .console-footer, .console-tabs, .app-install-steps,
    .workshop-agenda-card, .own-item, .mini-stack, .agenda-box, .tabs, .ai-output {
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

    h1, h2, h3, h4, h5, strong, b, .brand-text, .logo {
      color: #0f172a !important;
    }

    p, span, label, small, li, .nav-link, .text-muted {
      color: #475569;
    }

    .btn-primary, .nav-login-pill, .nav-portal-btn, .btn-green, .btn-red, .btn-amber {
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
