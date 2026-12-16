/* Grin Sky | GA4 with basic consent mode (v2)
   No Google tag is loaded until a visitor chooses Allow. */
(() => {
  'use strict';

  const MEASUREMENT_ID = 'G-GGLE1GNSF1';
  const STORAGE_KEY = 'grinsky_analytics_consent';
  let analyticsStarted = false;

  // Establish the denied default WITHOUT loading Google Analytics.
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  function getChoice() {
    try { return localStorage.getItem(STORAGE_KEY); }
    catch { return null; }
  }
  function rememberChoice(value) {
    try { localStorage.setItem(STORAGE_KEY, value); }
    catch { /* Session-only consent if storage is blocked. */ }
  }

  function startAnalytics() {
    if (analyticsStarted) return;
    analyticsStarted = true;

    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', MEASUREMENT_ID);

    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + MEASUREMENT_ID;
    document.head.appendChild(tag);
  }

  // Best-effort removal of GA cookies when someone withdraws consent.
  function clearAnalyticsCookies() {
    const host = location.hostname;
    const names = document.cookie.split(';').map(c => c.trim().split('=')[0]);
    for (const name of names) {
      if (!/^(_ga(?:_|$)|_gid$|_gat(?:_|$))/.test(name)) continue;
      for (const domain of ['', '; Domain=' + host, '; Domain=.' + host]) {
        document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax' + domain;
      }
    }
  }

  function initialize() {
    const css = document.createElement('style');
    css.textContent = `
      #gs-privacy-banner {
        position: fixed; left: 50%; bottom: 60px;
        transform: translateX(-50%); z-index: 2147483000;
        width: min(520px, calc(100% - 28px));
        padding: 19px 21px; border: 1px solid #239F98;
        border-radius: 15px; background: #101D31; color: #F8FBFC;
        box-shadow: 0 15px 45px rgba(0,0,0,.5);
        font: 14px/1.6 Arial, sans-serif;
      }
      #gs-privacy-banner[hidden] { display: none !important; }
      #gs-privacy-banner h2 { color: #E6E86A; font: 600 18px/1.4 Arial,sans-serif; margin: 0 0 8px; }
      #gs-privacy-banner p { color: #DFE7EA; margin: 0 0 12px; }
      #gs-privacy-banner a { color: #E6E86A; text-decoration: underline; }
      #gs-privacy-buttons { display: flex; justify-content: flex-end; gap: 9px; flex-wrap: wrap; }
      #gs-privacy-banner button, #gs-privacy-settings {
        cursor: pointer; font: 600 13px/1.3 Arial,sans-serif;
        border: 1px solid #7BBFB9; border-radius: 9px; padding: 10px 15px;
      }
      #gs-reject { color: #fff; background: transparent; }
      #gs-accept { color: #101D31; background: #E6E86A; border-color: #E6E86A !important; }
      #gs-privacy-settings {
        position: fixed; left: 12px; bottom: 10px; z-index: 2147482999;
        color: #F8FBFC; background: #173B48; padding: 7px 11px;
        font-size: 11px; box-shadow: 0 4px 18px rgba(0,0,0,.25);
      }
      #gs-privacy-banner button:focus-visible, #gs-privacy-settings:focus-visible,
      #gs-privacy-banner a:focus-visible { outline: 3px solid #E6E86A; outline-offset: 3px; }
      @media (max-width: 500px) {
        #gs-privacy-banner { bottom: 52px; padding: 16px; font-size: 13px; }
      }
    `;
    document.head.appendChild(css);

    const banner = document.createElement('section');
    banner.id = 'gs-privacy-banner';
    banner.setAttribute('aria-label', 'Optional website analytics');
    banner.innerHTML = `
      <h2>Help improve this site</h2>
      <p>Grin Sky uses optional analytics cookies to understand
        visits and improve your experience.
      </p>
      <p><a href="./privacy.html">Read the privacy notice</a></p>
      <div id="gs-privacy-buttons">
        <button id="gs-accept" type="button">Accept</button>
        <button id="gs-reject" type="button">Decline</button>
      </div>
    `;
    document.body.appendChild(banner);

    const settings = document.createElement('button');
    settings.id = 'gs-privacy-settings';
    settings.type = 'button';
    settings.textContent = 'Privacy choices';
    document.body.appendChild(settings);
    settings.addEventListener('click', () => { banner.hidden = false; });

    document.getElementById('gs-accept').addEventListener('click', () => {
      rememberChoice('yes');
      banner.hidden = true;
      startAnalytics();
    });

    document.getElementById('gs-reject').addEventListener('click', () => {
      const wasActive = analyticsStarted;
      rememberChoice('no');
      banner.hidden = true;
      if (wasActive) {
        gtag('consent', 'update', { analytics_storage: 'denied' });
        window['ga-disable-' + MEASUREMENT_ID] = true;
        clearAnalyticsCookies();
        location.reload(); // Reload without loading the Google script.
      }
    });

    const choice = getChoice();
    banner.hidden = (choice === 'yes' || choice === 'no');
    if (choice === 'yes') startAnalytics();

    // Count clicks on Hire Me without sending email addresses to Analytics.
    document.addEventListener('click', (event) => {
      const link = event.target.closest && event.target.closest('a[href^="mailto:"]');
      if (link && analyticsStarted && getChoice() === 'yes') {
        gtag('event', 'contact_click', { contact_method: 'email' });
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})();
