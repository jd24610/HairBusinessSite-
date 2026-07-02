/* ═══════════════════════════════════════════════════════
   HAIR FOR THE BADDIES — app.js
   Features: Scroll reveal, sticky nav, mobile menu,
   testimonial slider, contact form, smooth interactions
═══════════════════════════════════════════════════════ */

'use strict';

// ─── NAVBAR: Sticky + Scroll Effect ─────────────────────────
const navbar = document.getElementById('navbar');

const handleNavScroll = () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
};

window.addEventListener('scroll', handleNavScroll, { passive: true });
handleNavScroll(); // init

// ─── MOBILE MENU ─────────────────────────────────────────────
const navToggle = document.getElementById('nav-toggle');
const navLinks  = document.getElementById('nav-links');

navToggle?.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  navToggle.classList.toggle('active');
});

// Close menu when a link is clicked
navLinks?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.classList.remove('active');
  });
});

// Close menu on outside click
document.addEventListener('click', (e) => {
  if (navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !navToggle.contains(e.target)) {
    navLinks.classList.remove('open');
    navToggle.classList.remove('active');
  }
});

// ─── SCROLL REVEAL ───────────────────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger children within a grid
      const delay = entry.target.dataset.delay
        ? parseFloat(entry.target.dataset.delay)
        : 0;

      setTimeout(() => {
        entry.target.classList.add('revealed');
      }, delay * 1000);

      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12,
  rootMargin: '0px 0px -60px 0px',
});

// Assign staggered delays to grid children
const staggerParents = [
  { selector: '.services-grid .service-card', delay: 0.1 },
  { selector: '.gallery-grid .gallery-item', delay: 0.08 },
  { selector: '.about-values .value-chip', delay: 0.07 },
];

staggerParents.forEach(({ selector, delay }) => {
  document.querySelectorAll(selector).forEach((el, i) => {
    el.dataset.delay = i * delay;
  });
});

document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
  revealObserver.observe(el);
});

// ─── TESTIMONIAL SLIDER ───────────────────────────────────────
const track       = document.getElementById('testimonials-track');
const prevBtn     = document.getElementById('slider-prev');
const nextBtn     = document.getElementById('slider-next');
const dotsWrap    = document.getElementById('slider-dots');

if (track && prevBtn && nextBtn && dotsWrap) {
  const cards      = track.querySelectorAll('.testimonial-card');
  const totalCards = cards.length;
  let current      = 0;
  let autoPlayId   = null;
  let cardsVisible = 3;

  const getCardsVisible = () => {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  };

  const totalSlides = () => Math.ceil(totalCards - cardsVisible + 1);

  // Build dots
  const buildDots = () => {
    dotsWrap.innerHTML = '';
    for (let i = 0; i < totalSlides(); i++) {
      const dot = document.createElement('button');
      dot.className = `slider-dot${i === current ? ' active' : ''}`;
      dot.setAttribute('aria-label', `Go to review ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }
  };

  const updateDots = () => {
    dotsWrap.querySelectorAll('.slider-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
    });
  };

  const getCardWidth = () => {
    const gap = 24;
    const containerWidth = track.parentElement.offsetWidth;
    return (containerWidth - (cardsVisible - 1) * gap) / cardsVisible;
  };

  const goTo = (index) => {
    cardsVisible = getCardsVisible();
    const maxIndex = totalCards - cardsVisible;
    current = Math.max(0, Math.min(index, maxIndex));
    const offset = current * (getCardWidth() + 24);
    track.style.transform = `translateX(-${offset}px)`;
    updateDots();
  };

  prevBtn.addEventListener('click', () => {
    goTo(current - 1);
    resetAutoPlay();
  });

  nextBtn.addEventListener('click', () => {
    const maxIndex = totalCards - cardsVisible;
    if (current >= maxIndex) {
      goTo(0);
    } else {
      goTo(current + 1);
    }
    resetAutoPlay();
  });

  const startAutoPlay = () => {
    autoPlayId = setInterval(() => {
      const maxIndex = totalCards - cardsVisible;
      if (current >= maxIndex) {
        goTo(0);
      } else {
        goTo(current + 1);
      }
    }, 5000);
  };

  const resetAutoPlay = () => {
    clearInterval(autoPlayId);
    startAutoPlay();
  };

  // Touch/swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      diff > 0 ? goTo(current + 1) : goTo(current - 1);
    }
    resetAutoPlay();
  });

  // Init
  cardsVisible = getCardsVisible();
  buildDots();
  startAutoPlay();

  // Rebuild on resize
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      cardsVisible = getCardsVisible();
      buildDots();
      goTo(0);
    }, 200);
  });
}

// ─── CONTACT FORM ─────────────────────────────────────────────
const form        = document.getElementById('contact-form');
const formSuccess = document.getElementById('form-success');

form?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const submitBtn = form.querySelector('#form-submit');
  const name  = form.querySelector('#form-name').value.trim();
  const email = form.querySelector('#form-email').value.trim();

  if (!name || !email) {
    formSuccess.className = 'form-success show';
    formSuccess.style.background = 'rgba(200,100,100,0.12)';
    formSuccess.style.borderColor = 'rgba(200,100,100,0.3)';
    formSuccess.style.color = '#e8a0a0';
    formSuccess.textContent = 'Please fill in your name and email ✦';
    return;
  }

  // Simulate submission
  submitBtn.textContent = 'Sending...';
  submitBtn.disabled = true;

  await new Promise(resolve => setTimeout(resolve, 1200));

  submitBtn.textContent = 'Send Message ✦';
  submitBtn.disabled = false;
  form.reset();

  formSuccess.className = 'form-success show';
  formSuccess.style.background = '';
  formSuccess.style.borderColor = '';
  formSuccess.style.color = '';
  formSuccess.textContent = `✦ Thank you, ${name}! I'll be in touch soon. Can't wait to transform your look! 🎀`;

  setTimeout(() => {
    formSuccess.className = 'form-success';
    formSuccess.textContent = '';
  }, 6000);
});

// ─── GALLERY: Lightbox ─────────────────────────────────────────
const galleryItems = document.querySelectorAll('.gallery-item');

galleryItems.forEach(item => {
  item.addEventListener('click', () => {
    const img = item.querySelector('img');
    const label = item.querySelector('.gallery-overlay span');
    if (!img) return;

    // Create lightbox
    const lightbox = document.createElement('div');
    lightbox.id = 'lightbox';
    lightbox.style.cssText = `
      position: fixed; inset: 0; z-index: 9999;
      background: rgba(8,8,8,0.96);
      display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      gap: 20px; padding: 40px;
      cursor: zoom-out;
      animation: fadeIn 0.3s ease;
    `;

    const lbImg = document.createElement('img');
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbImg.style.cssText = `
      max-width: 90vw; max-height: 80vh;
      object-fit: contain; border-radius: 16px;
      box-shadow: 0 32px 100px rgba(0,0,0,0.8);
      animation: fadeInUp 0.4s ease;
    `;

    const lbLabel = document.createElement('p');
    lbLabel.textContent = label ? label.textContent : '';
    lbLabel.style.cssText = `
      font-family: 'Playfair Display', serif;
      font-style: italic; font-size: 1.1rem;
      color: #E2C97E; letter-spacing: 0.05em;
    `;

    lightbox.appendChild(lbImg);
    lightbox.appendChild(lbLabel);
    document.body.appendChild(lightbox);
    document.body.style.overflow = 'hidden';

    lightbox.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', handleEsc);

    function closeLightbox() {
      lightbox.style.opacity = '0';
      lightbox.style.transition = 'opacity 0.25s ease';
      setTimeout(() => {
        lightbox.remove();
        document.body.style.overflow = '';
      }, 250);
      document.removeEventListener('keydown', handleEsc);
    }

    function handleEsc(e) {
      if (e.key === 'Escape') closeLightbox();
    }
  });
});

// ─── ACTIVE NAV LINK on scroll ────────────────────────────────
const sections   = document.querySelectorAll('section[id]');
const allNavLinks = document.querySelectorAll('.nav-links a[href^="#"]');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      allNavLinks.forEach(link => {
        link.style.color = link.getAttribute('href') === `#${id}`
          ? 'var(--gold-light)'
          : '';
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));

// ─── CURSOR GLOW (desktop only) ───────────────────────────────
if (window.matchMedia('(pointer: fine)').matches) {
  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed; width: 300px; height: 300px;
    border-radius: 50%; pointer-events: none; z-index: 0;
    background: radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 70%);
    transform: translate(-50%, -50%);
    transition: left 0.12s ease, top 0.12s ease;
  `;
  document.body.appendChild(glow);

  document.addEventListener('mousemove', (e) => {
    glow.style.left = `${e.clientX}px`;
    glow.style.top  = `${e.clientY}px`;
  }, { passive: true });
}

// ─── SMOOTH PARALLAX on hero image ───────────────────────────
const heroImg = document.querySelector('.hero-img');

if (heroImg && window.matchMedia('(min-width: 768px)').matches) {
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    if (scrolled < window.innerHeight) {
      heroImg.style.transform = `scale(1) translateY(${scrolled * 0.25}px)`;
    }
  }, { passive: true });
}

// ─── AI CHAT MODAL ────────────────────────────────────────────
(function initAIChat() {
  'use strict';

  const STORAGE_KEY = 'hftb_gemini_key';

  // DOM refs
  const fab        = document.getElementById('ai-chat-fab');
  const window_    = document.getElementById('ai-chat-window');
  const closeBtn   = document.getElementById('ai-chat-close');
  const messages   = document.getElementById('ai-chat-messages');
  const inputEl    = document.getElementById('ai-chat-input');
  const sendBtn    = document.getElementById('ai-chat-send');
  const apiSetup   = document.getElementById('ai-api-setup');
  const inputBar   = document.getElementById('ai-chat-input-bar');
  const apiKeyIn   = document.getElementById('ai-api-key-input');
  const apiSaveBtn = document.getElementById('ai-api-save-btn');
  const quickWrap  = document.getElementById('ai-quick-prompts');
  const backdrop   = document.getElementById('ai-chat-backdrop');

  if (!fab || !window_) return;

  // System prompt — full knowledge of the business
  const SYSTEM_PROMPT = `You are Gie's AI Hair Assistant for "Hair For The Baddies" — a luxury wig and hair studio by Gie (also known as @curlheadgie_ on TikTok and @hairfor_thebaddies on Instagram).

Your role: Help potential clients learn about services, pricing, booking, and hair care. Be warm, fun, and on-brand — like a knowledgeable best friend who knows everything about hair.

SERVICES & PRICING:
- Lace Front Install: starting at $180. Seamless HD or transparent lace, bleached knots, baby hairs. Deep wave, straight, or curly options.
- Knotless Braids: starting at $200. Feed-in technique, no tension, no bumps. Painless and long-lasting.
- Boho & Goddess Braids: starting at $230. Boho braids with curly ends, goddess locs, passion twists.
- Custom Wig Units: starting at $250. Handcrafted to exact specs — length, density, cap size, color. 100% human hair.
- Glueless Customization: starting at $120. Adjustable straps, combs, elastic bands — no glue needed.
- Hair Consultation: starting at $30. Virtual or in-person 1:1 consultation to find the perfect look.

BOOKING: Clients can book via Instagram DMs (@hairfor_thebaddies), email (Gieana.mardy20@gmail.com), or through the contact form on the website. Slots fill up fast so book early!

PERSONALITY: Be enthusiastic, use light feminine energy, occasionally use "baddie" language. Be concise — 2-4 sentences per response unless more detail is needed. Use emojis sparingly but naturally. Always end responses that are relevant to booking with a nudge to book.

If asked something you don't know (like specific availability), direct them to Instagram DMs or email.`;

  let chatHistory = [];
  let isOpen = false;
  let isLoading = false;

  // ── State: API Key ──────────────────────────────────────────
  const getSavedKey = () => {
    try { return sessionStorage.getItem(STORAGE_KEY) || ''; }
    catch { return ''; }
  };

  const saveKey = (key) => {
    try { sessionStorage.setItem(STORAGE_KEY, key.trim()); } catch {}
  };

  const hasKey = () => !!getSavedKey();

  const updateUIForKeyState = () => {
    if (hasKey()) {
      apiSetup.classList.add('hidden');
      inputBar.classList.remove('hidden');
    } else {
      apiSetup.classList.remove('hidden');
      inputBar.classList.add('hidden');
    }
  };

  // ── Open / Close ────────────────────────────────────────────
  const openChat = () => {
    isOpen = true;
    window_.classList.add('open');
    window_.setAttribute('aria-hidden', 'false');
    if (window.innerWidth <= 480) backdrop.classList.add('show');
    updateUIForKeyState();
    if (hasKey()) setTimeout(() => inputEl?.focus(), 350);
  };

  const closeChat = () => {
    isOpen = false;
    window_.classList.remove('open');
    window_.setAttribute('aria-hidden', 'true');
    backdrop.classList.remove('show');
  };

  fab.addEventListener('click', () => isOpen ? closeChat() : openChat());
  closeBtn?.addEventListener('click', closeChat);
  backdrop?.addEventListener('click', closeChat);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closeChat();
  });

  // ── API Key Save ────────────────────────────────────────────
  apiSaveBtn?.addEventListener('click', () => {
    const key = apiKeyIn?.value?.trim();
    if (!key) return;
    saveKey(key);
    updateUIForKeyState();
    setTimeout(() => inputEl?.focus(), 100);
  });

  apiKeyIn?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') apiSaveBtn?.click();
  });

  // ── Quick prompts ───────────────────────────────────────────
  quickWrap?.querySelectorAll('.ai-quick-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const prompt = btn.dataset.prompt;
      if (!prompt) return;
      quickWrap.style.display = 'none'; // hide after first use
      sendMessage(prompt);
    });
  });

  // ── Append message bubble ───────────────────────────────────
  const appendMessage = (role, text) => {
    const isUser = role === 'user';
    const wrapper = document.createElement('div');
    wrapper.className = `ai-msg ai-msg--${isUser ? 'user' : 'ai'}`;

    const avatar = document.createElement('div');
    avatar.className = 'ai-msg-avatar';
    avatar.textContent = isUser ? 'You' : '✦';

    const bubble = document.createElement('div');
    bubble.className = 'ai-msg-bubble';
    bubble.textContent = text;

    wrapper.appendChild(avatar);
    wrapper.appendChild(bubble);
    messages.appendChild(wrapper);
    messages.scrollTop = messages.scrollHeight;
    return bubble;
  };

  // ── Typing indicator ────────────────────────────────────────
  const showTyping = () => {
    const wrapper = document.createElement('div');
    wrapper.className = 'ai-msg ai-msg--ai';
    wrapper.id = 'ai-typing-indicator';

    const avatar = document.createElement('div');
    avatar.className = 'ai-msg-avatar';
    avatar.textContent = '✦';

    const typing = document.createElement('div');
    typing.className = 'ai-typing';
    for (let i = 0; i < 3; i++) {
      const dot = document.createElement('div');
      dot.className = 'ai-typing-dot';
      typing.appendChild(dot);
    }

    wrapper.appendChild(avatar);
    wrapper.appendChild(typing);
    messages.appendChild(wrapper);
    messages.scrollTop = messages.scrollHeight;
    return wrapper;
  };

  const removeTyping = () => {
    document.getElementById('ai-typing-indicator')?.remove();
  };

  // ── Gemini API call ─────────────────────────────────────────
  const callGemini = async (userMessage) => {
    const apiKey = getSavedKey();
    if (!apiKey) return 'Please save your Gemini API key first ✦';

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

    // Build contents array with history
    const contents = chatHistory.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));

    // Add current message
    contents.push({ role: 'user', parts: [{ text: userMessage }] });

    const body = {
      system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents,
      generationConfig: {
        temperature: 0.85,
        maxOutputTokens: 300,
        topP: 0.95,
      },
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
      ],
    };

    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      if (res.status === 400 || res.status === 403) {
        // Bad key — clear it
        try { sessionStorage.removeItem(STORAGE_KEY); } catch {}
        updateUIForKeyState();
        return 'Hmm, that API key doesn\'t seem to work. Please check it and try again ✦';
      }
      throw new Error(`API error: ${res.status}`);
    }

    const data = await res.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return reply || 'I couldn\'t get a response — please try again! 🎀';
  };

  // ── Send message ────────────────────────────────────────────
  const sendMessage = async (overrideText) => {
    const text = (overrideText || inputEl?.value || '').trim();
    if (!text || isLoading) return;
    if (!hasKey()) return;

    if (!overrideText) {
      inputEl.value = '';
      inputEl.style.height = 'auto';
    }

    isLoading = true;
    sendBtn.disabled = true;
    sendBtn.style.opacity = '0.5';

    appendMessage('user', text);

    const typingEl = showTyping();

    let replyText = '';
    try {
      replyText = await callGemini(text);
    } catch (err) {
      replyText = 'Something went wrong — please try again in a moment! 🎀';
      console.error('Gemini error:', err);
    }

    removeTyping();
    appendMessage('model', replyText);

    // Store in history (keep last 10 turns)
    chatHistory.push({ role: 'user', text });
    chatHistory.push({ role: 'model', text: replyText });
    if (chatHistory.length > 20) chatHistory = chatHistory.slice(-20);

    isLoading = false;
    sendBtn.disabled = false;
    sendBtn.style.opacity = '';
    if (!overrideText) inputEl?.focus();
  };

  sendBtn?.addEventListener('click', () => sendMessage());

  inputEl?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  // Auto-resize textarea
  inputEl?.addEventListener('input', () => {
    inputEl.style.height = 'auto';
    inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
  });

  // Init
  updateUIForKeyState();
})();

