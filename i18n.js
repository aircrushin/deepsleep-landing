/**
 * I18n - Lightweight internationalization for static HTML sites
 * No dependencies, works with data-i18n attributes
 */

class I18n {
  constructor() {
    this.currentLang = 'en';
    this.translations = {};
    this.availableLanguages = [
      { code: 'en', name: 'English', label: 'EN' },
      { code: 'zh', name: '中文', label: '中' }
    ];
  }

  /**
   * Initialize the i18n system
   */
  async init() {
    // Detect language: URL param > localStorage > browser preference > default
    const urlParams = new URLSearchParams(window.location.search);
    const urlLang = urlParams.get('lang');

    const savedLang = localStorage.getItem('preferredLang');
    const browserLang = navigator.language.startsWith('zh') ? 'zh' : 'en';

    this.currentLang = urlLang || savedLang || browserLang || 'en';

    // Validate language
    if (!this.availableLanguages.find(lang => lang.code === this.currentLang)) {
      this.currentLang = 'en';
    }

    // Load and apply translations
    await this.loadTranslations(this.currentLang);
    this.applyTranslations(this.currentLang);
    this.updateLanguageSwitcher();

    // Set up language switcher
    this.setupLanguageSwitcher();
  }

  /**
   * Load translation file for a language
   */
  async loadTranslations(lang) {
    try {
      const response = await fetch(`./locales/${lang}.json`);
      if (!response.ok) {
        throw new Error(`Failed to load ${lang}.json`);
      }
      this.translations[lang] = await response.json();
    } catch (error) {
      console.error('Error loading translations:', error);
      // Fallback to English if available
      if (lang !== 'en' && !this.translations['en']) {
        await this.loadTranslations('en');
      }
    }
  }

  /**
   * Get a translation by key (supports nested keys like "nav.features")
   */
  getTranslation(key, lang = this.currentLang) {
    const keys = key.split('.');
    let value = this.translations[lang];

    for (const k of keys) {
      if (value && typeof value === 'object') {
        value = value[k];
      } else {
        return null;
      }
    }

    return value;
  }

  /**
   * Apply translations to all elements with data-i18n attribute
   */
  applyTranslations(lang) {
    const elements = document.querySelectorAll('[data-i18n]');

    for (const element of elements) {
      const key = element.getAttribute('data-i18n');
      let translation = this.getTranslation(key, lang);

      if (translation) {
        // Handle interpolation for dynamic content like {year}
        if (translation.includes('{')) {
          translation = this.interpolate(translation);
        }

        // Update text content for most elements
        if (element.tagName === 'META') {
          // Meta tags use content attribute
          element.setAttribute('content', translation);
        } else {
          // Regular elements use textContent
          element.textContent = translation;
        }
      }
    }

    // Update meta tags
    this.updateMetaTags(lang);

    // Update HTML lang attribute
    document.documentElement.setAttribute('lang', lang);
  }

  /**
   * Update meta tags for SEO
   */
  updateMetaTags(lang) {
    const meta = this.translations[lang]?.meta;
    if (!meta) return;

    // Page title
    if (meta.title) {
      document.title = meta.title;
    }

    // Meta description
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl && meta.description) {
      descEl.setAttribute('content', meta.description);
    }

    // OG tags
    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    if (ogTitleEl && meta.og_title) {
      ogTitleEl.setAttribute('content', meta.og_title);
    }

    const ogDescEl = document.querySelector('meta[property="og:description"]');
    if (ogDescEl && meta.og_description) {
      ogDescEl.setAttribute('content', meta.og_description);
    }
  }

  /**
   * Handle interpolation for dynamic values
   */
  interpolate(text) {
    return text.replace(/\{(\w+)\}/g, (match, key) => {
      if (key === 'year') {
        return new Date().getFullYear();
      }
      return match;
    });
  }

  /**
   * Set a new language
   */
  async setLanguage(lang) {
    if (lang === this.currentLang) return;

    // Load translations if not already loaded
    if (!this.translations[lang]) {
      await this.loadTranslations(lang);
    }

    this.currentLang = lang;

    // Apply translations
    this.applyTranslations(lang);
    this.updateLanguageSwitcher();

    // Save to localStorage
    localStorage.setItem('preferredLang', lang);

    // Update URL parameter
    const url = new URL(window.location);
    url.searchParams.set('lang', lang);
    window.history.replaceState({}, '', url.toString());
  }

  /**
   * Update language switcher UI
   */
  updateLanguageSwitcher() {
    const currentLangEl = document.getElementById('lang-current');
    if (currentLangEl) {
      const langInfo = this.availableLanguages.find(l => l.code === this.currentLang);
      if (langInfo) {
        currentLangEl.textContent = langInfo.label;
      }
    }
  }

  /**
   * Set up language switcher event handlers
   */
  setupLanguageSwitcher() {
    const toggle = document.getElementById('lang-toggle');
    const menu = document.getElementById('lang-menu');
    const options = document.querySelectorAll('.lang-option');

    if (!toggle || !menu) return;

    // Toggle dropdown
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = menu.hasAttribute('hidden') === false;
      if (isOpen) {
        menu.setAttribute('hidden', '');
        toggle.setAttribute('aria-expanded', 'false');
      } else {
        menu.removeAttribute('hidden');
        toggle.setAttribute('aria-expanded', 'true');
        // Focus first option
        options[0]?.focus();
      }
    });

    // Handle language selection
    options.forEach(option => {
      option.addEventListener('click', (e) => {
        const lang = e.target.getAttribute('data-lang');
        this.setLanguage(lang);
        menu.setAttribute('hidden', '');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });

    // Close on click outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.lang-switcher')) {
        menu.setAttribute('hidden', '');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    // Close on escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        menu.setAttribute('hidden', '');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }
}

// Initialize i18n when DOM is ready
let i18n;
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', async () => {
    i18n = new I18n();
    await i18n.init();
  });
} else {
  i18n = new I18n();
  i18n.init();
}
