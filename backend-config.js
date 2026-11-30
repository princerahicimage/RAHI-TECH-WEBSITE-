// Central Backend & Supabase Configuration (RahiTech.in — Ultra-Lean Production)
const RAHITECH_CONFIG = {
  SUPABASE_URL: 'https://ejofuabjfdvgwwsuarcm.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_YZpm_YxBT-bJB_STBws20A_xAd9pbHR',
  CUSTOM_API_BASE: 'https://api.rahitech.in'
};

let supabaseClient = null;

if (typeof window !== 'undefined' && window.supabase) {
  supabaseClient = window.supabase.createClient(
    RAHITECH_CONFIG.SUPABASE_URL,
    RAHITECH_CONFIG.SUPABASE_ANON_KEY,
    { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }
  );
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
      profile: profile || { role: 'user', full_name: session.user.user_metadata?.full_name || 'Member' }
    };
  },

  async signUp(fullName, email, phone, password) {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, phone: phone } }
    });
    if (error) throw error;
    return data;
  },

  async signIn(email, password) {
    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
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
    await supabaseClient.auth.signOut();
    window.location.href = 'portal.html';
  },

  async secureCheckout(workshopSlug, promoCode = 'FIRST100') {
    const { data, error } = await supabaseClient.rpc('secure_workshop_checkout', {
      p_workshop_slug: workshopSlug,
      p_promo_code: promoCode
    });
    if (error) throw error;
    return data;
  },

  async markAttendanceByPassCode(passCode) {
    const { data, error } = await supabaseClient.rpc('verify_and_mark_attendance', {
      p_pass_code: passCode
    });
    if (error) throw error;
    return data;
  },

  async verifyCertificate(certId) {
    const { data, error } = await supabaseClient
      .from('certificates')
      .select('cert_id, student_name, course_name, issue_date')
      .eq('cert_id', certId.trim().toUpperCase())
      .single();
    if (error || !data) return null;
    return data;
  }
};