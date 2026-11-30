// Central Backend & Supabase Configuration (RahiTech.in)
const RAHITECH_CONFIG = {
  SUPABASE_URL: 'https://ejofuabjfdvgwwsuarcm.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_YZpm_YxBT-bJB_STBws20A_xAd9pbHR',
  // Future custom API endpoint (FastAPI / Node.js) if needed
  CUSTOM_API_BASE: 'https://api.rahitech.in'
};

let supabaseClient = null;

if (
  typeof window !== 'undefined' &&
  window.supabase &&
  RAHITECH_CONFIG.SUPABASE_URL !== 'YOUR_SUPABASE_URL'
) {
  supabaseClient = window.supabase.createClient(
    RAHITECH_CONFIG.SUPABASE_URL,
    RAHITECH_CONFIG.SUPABASE_ANON_KEY
  );
}

// Unified Backend Service Layer
const RahiBackend = {
  isConfigured() {
    return supabaseClient !== null;
  },

  async getCurrentUser() {
    if (!this.isConfigured()) return null;
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    return { ...user, profile: profile || { role: 'user', full_name: user.user_metadata?.full_name || '' } };
  },

  async signUp(fullName, email, password) {
    if (!this.isConfigured()) throw new Error('Backend keys not configured yet in backend-config.js');
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } }
    });
    if (error) throw error;
    return data;
  },

  async signIn(email, password) {
    if (!this.isConfigured()) throw new Error('Backend keys not configured yet in backend-config.js');
    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async signOut() {
    if (!this.isConfigured()) return;
    await supabaseClient.auth.signOut();
    window.location.href = 'portal.html';
  },

  async saveWorkshopRegistration(payload) {
    if (!this.isConfigured()) return { skipped: true };
    const user = await this.getCurrentUser();
    const { error } = await supabaseClient.from('workshop_registrations').insert([{
      user_id: user ? user.id : null,
      full_name: payload.name,
      email: payload.email,
      phone: payload.phone || '',
      workshop_name: payload.workshop
    }]);
    if (error) throw error;
    return { success: true };
  },

  async saveServiceRequest(payload) {
    if (!this.isConfigured()) return { skipped: true };
    const user = await this.getCurrentUser();
    const { error } = await supabaseClient.from('service_requests').insert([{
      user_id: user ? user.id : null,
      full_name: payload.name,
      email: payload.email,
      category: payload.category,
      message: payload.message
    }]);
    if (error) throw error;
    return { success: true };
  },

  async verifyCertificate(certId) {
    if (!this.isConfigured()) throw new Error('Backend not connected yet.');
    const { data, error } = await supabaseClient
      .from('certificates')
      .select('*')
      .eq('cert_id', certId.trim().toUpperCase())
      .single();
    if (error || !data) return null;
    return data;
  }
};