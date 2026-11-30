// 1. Dynamic Year across all pages
const currentYear = new Date().getFullYear();
document.querySelectorAll('.year-copy').forEach(el => {
  el.textContent = currentYear;
});

// 2. Dark / Light Theme Switcher
const themeToggle = document.getElementById('themeToggle');
const rootEl = document.documentElement;
const savedTheme = localStorage.getItem('rahitech-theme') || 'dark';
rootEl.setAttribute('data-theme', savedTheme);
if (themeToggle) {
  themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
  themeToggle.addEventListener('click', () => {
    const next = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    rootEl.setAttribute('data-theme', next);
    localStorage.setItem('rahitech-theme', next);
    themeToggle.textContent = next === 'dark' ? '☀️' : '🌙';
  });
}

// 3. Mobile Navigation Menu
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');
if (hamburger && navMenu) {
  hamburger.addEventListener('click', () => navMenu.classList.toggle('open'));
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => navMenu.classList.remove('open'));
  });
}

// 4. Interactive Hero Console Switcher (Links directly to your subpages)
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

// 5. Gallery Filter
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

// 6. Scroll Reveal Animation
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

// 7. Live Web3Forms AJAX Handler (Works across Index, Workshops & IT Support)
document.querySelectorAll('.live-web3-form').forEach(form => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const feedback = form.querySelector('.form-feedback');
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    const accessKey = form.querySelector('input[name="access_key"]')?.value;

    // Fallback preview message if Web3Forms key hasn't been added yet
    if (!accessKey || accessKey === 'YOUR_ACCESS_KEY_HERE') {
      const nameInput = form.querySelector('input[name="name"]');
      const userName = nameInput ? nameInput.value.trim() : 'User';
      feedback.textContent = `✓ Thank you, ${userName}! (Demo mode: Add your free Web3Forms key in HTML to receive live emails.)`;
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