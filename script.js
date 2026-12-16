"use strict";

// Packages are loaded from the backend when it is available. The HTML cards
// remain as a graceful fallback when the API is offline or the site is opened
// as a static file.
async function loadPublicPackages() {
  const grid = document.querySelector("#package-grid");
  if (!grid) return;
  try {
    const response = await fetch("/api/packages");
    if (!response.ok) return;
    const packages = await response.json();
    if (!Array.isArray(packages) || !packages.length) return;
    grid.innerHTML = packages.filter((item) => item.active !== false).map((item, index) => {
      const id = String(item.name || `package-${index + 1}`).toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const features = (item.features || []).map((feature) => `<li>${escapePackageText(feature)}</li>`).join("");
      const buttonClass = item.highlighted ? "button-primary" : "button-outline";
      return `<article class="package-card${item.highlighted ? " package-card-accent" : ""}" id="${id}" tabindex="-1">
        <h3>${escapePackageText(item.name)}</h3>
        <p class="package-price"><strong>${escapePackageText(item.price)}</strong></p>
        <p class="package-description">${escapePackageText(item.description || "")}</p>
        <ul class="package-list">${features}</ul>
        <a class="button ${buttonClass}" href="#contact" data-inquiry="${escapePackageText(item.name)}">Choose ${escapePackageText(item.name)} <svg class="icon" aria-hidden="true"><use href="#i-up-right"></use></svg></a>
      </article>`;
    }).join("");
    grid.querySelectorAll("[data-inquiry]").forEach((button) => button.addEventListener("click", () => {
      const select = document.querySelector("#service");
      if (select) select.value = button.dataset.inquiry;
    }));
  } catch {
    // The existing static package cards remain visible when the API is down.
  }
}

function escapePackageText(value) {
  const node = document.createElement("div");
  node.textContent = value;
  return node.innerHTML;
}

loadPublicPackages();

const siteRoot = document.documentElement;
const interfaceCopy = {
  en: {
    darkMode: "Dark mode",
    showLight: "Switch to light mode",
    showDark: "Switch to dark mode",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    projectResults: (count) => count === 1 ? "Showing 1 project." : "Showing " + count + " projects.",
    required: {
      name: "Enter your name.",
      inquiry: "Select a service or package.",
      message: "Tell us a little about your project.",
    },
    greeting: "Hello Magan Digital,",
    introduce: (name) => "My name is " + name + ".",
    interest: "I'm interested in: ",
    draftReady: "Your draft is ready to review and send in WhatsApp.",
  },
  so: {
    darkMode: "Muuqaalka mugdiga ah",
    showLight: "U beddel muuqaalka iftiinka ah",
    showDark: "U beddel muuqaalka mugdiga ah",
    openMenu: "Fur menu-ga",
    closeMenu: "Xir menu-ga",
    projectResults: (count) => count === 1 ? "Hal mashruuc ayaa muuqda." : count + " mashruuc ayaa muuqda.",
    required: {
      name: "Geli magacaaga.",
      inquiry: "Dooro adeeg ama xirmo.",
      message: "Wax yar nooga sheeg mashruucaaga.",
    },
    greeting: "Salaan Magan Digital,",
    introduce: (name) => "Magacaygu waa " + name + ".",
    interest: "Waxaan xiisaynayaa: ",
    draftReady: "Farriintaadu waa diyaar. Dib uga eeg WhatsApp ka hor intaadan dirin.",
  },
};

function messages() {
  return interfaceCopy[siteRoot.lang];
}

const themeToggle = document.querySelector(".theme-toggle");
const themeIcon = themeToggle.querySelector("use");
const themeColor = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
  const isDark = theme === "dark";
  siteRoot.dataset.theme = theme;
  document.querySelectorAll(".wordmark img[data-light-src]").forEach((logo) => {
    logo.src = isDark ? "assets/images/magan-logo-white.png" : logo.dataset.lightSrc;
  });
  themeToggle.setAttribute("aria-label", messages().darkMode);
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.title = isDark ? messages().showLight : messages().showDark;
  themeIcon.setAttribute("href", isDark ? "#i-sun" : "#i-moon");
  themeColor.content = getComputedStyle(siteRoot).getPropertyValue("--background").trim();
}

applyTheme(siteRoot.dataset.theme);
themeToggle.hidden = false;

themeToggle.addEventListener("click", () => {
  const nextTheme = siteRoot.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  try {
    localStorage.setItem("magan-theme", nextTheme);
  } catch {
    // The active page still uses the selected theme.
  }
});

const navigation = document.querySelector(".site-nav");
const menuToggle = document.querySelector(".menu-toggle");
const mobileLayout = window.matchMedia("(max-width: 1100px)");
const menuIcon = menuToggle.querySelector("use");

function setMenu(open, restoreFocus = false) {
  navigation.dataset.menuOpen = String(open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? messages().closeMenu : messages().openMenu);
  menuIcon.setAttribute("href", open ? "#i-close" : "#i-menu");
  if (restoreFocus) menuToggle.focus();
}

setMenu(false);
menuToggle.hidden = false;

menuToggle.addEventListener("click", () => {
  setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});

navigation.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (link && mobileLayout.matches) {
    document.querySelector(link.hash).tabIndex = -1;
    setMenu(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileLayout.matches && navigation.dataset.menuOpen === "true") {
    setMenu(false, true);
  }
});

document.addEventListener("click", (event) => {
  if (navigation.dataset.menuOpen === "true" && !event.target.closest(".site-header")) {
    setMenu(false);
  }
});

mobileLayout.addEventListener("change", () => setMenu(false));

const pageHeader = document.querySelector(".site-header");
const navigationLinks = [...navigation.querySelectorAll("a")];
const pageSections = navigationLinks.map((link) => document.querySelector(link.hash));
let markerFrame;
let currentSection;

function updateNavigation() {
  const marker = pageHeader.offsetHeight + 40;
  let sectionAtMarker = pageSections[0];
  for (const section of pageSections) {
    if (section.getBoundingClientRect().top > marker) break;
    sectionAtMarker = section;
  }
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    sectionAtMarker = pageSections.at(-1);
  }
  if (currentSection === sectionAtMarker) return;
  currentSection = sectionAtMarker;
  for (const link of navigationLinks) {
    if (link.hash === "#" + currentSection.id) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

window.addEventListener("scroll", () => {
  cancelAnimationFrame(markerFrame);
  markerFrame = requestAnimationFrame(updateNavigation);
}, { passive: true });
window.addEventListener("resize", updateNavigation);
window.addEventListener("load", updateNavigation);
updateNavigation();

const filters = document.querySelector(".project-filters");
const projectCards = [...document.querySelectorAll(".project-card")];
const projectResults = document.querySelector("#project-results");
filters.hidden = false;

function announceProjectResults() {
  const count = projectCards.filter((card) => !card.hidden).length;
  projectResults.textContent = messages().projectResults(count);
}

filters.addEventListener("click", (event) => {
  const selected = event.target.closest("[data-filter]");
  if (!selected) return;

  const category = selected.dataset.filter;
  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button === selected));
  }
  for (const card of projectCards) {
    card.hidden = category !== "all" && card.dataset.category !== category;
  }
  announceProjectResults();
});

const projectDialog = document.querySelector(".project-dialog");
if (typeof projectDialog.showModal === "function") {
  const dialogTitle = projectDialog.querySelector("#dialog-title");
  const dialogType = projectDialog.querySelector(".project-type");
  const dialogDescription = projectDialog.querySelector(".dialog-description");

  for (const card of projectCards) {
    const trigger = card.querySelector(".project-open");
    const description = card.querySelector(".project-description");
    trigger.hidden = false;
    description.hidden = true;

    trigger.addEventListener("click", () => {
      dialogTitle.textContent = card.querySelector("h3").textContent;
      dialogType.textContent = card.querySelector(".project-type").textContent;
      dialogDescription.textContent = description.textContent;
      projectDialog.showModal();
    });
  }

  projectDialog.querySelector(".dialog-close").addEventListener("click", () => projectDialog.close());
  projectDialog.addEventListener("click", (event) => {
    if (event.target !== projectDialog) return;
    const bounds = projectDialog.getBoundingClientRect();
    const outside = event.clientX < bounds.left || event.clientX > bounds.right
      || event.clientY < bounds.top || event.clientY > bounds.bottom;
    if (outside) projectDialog.close();
  });
}

const testimonialControls = document.querySelector(".testimonial-controls");
const testimonials = [...document.querySelectorAll(".testimonial")];
const testimonialCount = document.querySelector(".testimonial-count");
let currentTestimonial = 0;

function showTestimonial(index) {
  currentTestimonial = (index + testimonials.length) % testimonials.length;
  for (const [position, testimonial] of testimonials.entries()) {
    testimonial.hidden = currentTestimonial !== position;
  }
  testimonialCount.textContent = (currentTestimonial + 1) + " / " + testimonials.length;
}

testimonialControls.addEventListener("click", (event) => {
  const button = event.target.closest("[data-step]");
  if (button) showTestimonial(currentTestimonial + Number(button.dataset.step));
});

showTestimonial(0);
testimonialControls.hidden = false;
testimonialCount.hidden = false;

const contactForm = document.querySelector("#contact-form");
const whatsAppUrl = document.querySelector(".contact-whatsapp").href;
const inquiryField = contactForm.elements.namedItem("inquiry");
const draftLink = contactForm.querySelector(".draft-link");
const formStatus = contactForm.querySelector(".form-status");

function clearDraft() {
  draftLink.hidden = true;
  formStatus.textContent = "";
}

for (const link of document.querySelectorAll("[data-inquiry]")) {
  link.addEventListener("click", () => {
    inquiryField.value = link.dataset.inquiry;
    inquiryField.setCustomValidity("");
    clearDraft();
  });
}

function validateField(field) {
  field.setCustomValidity(field.value.trim() ? "" : messages().required[field.name]);
}

contactForm.addEventListener("invalid", (event) => validateField(event.target), true);

contactForm.addEventListener("input", (event) => {
  event.target.setCustomValidity("");
  clearDraft();
});

function prepareDraft() {
  const copy = messages();
  const fields = new FormData(contactForm);
  const message = [
    copy.greeting,
    "",
    copy.introduce(fields.get("name").trim()),
    copy.interest + inquiryField.selectedOptions[0].textContent,
    "",
    fields.get("message").trim(),
  ].join("\n");

  draftLink.href = whatsAppUrl + "?text=" + encodeURIComponent(message);
  draftLink.hidden = false;
  formStatus.textContent = copy.draftReady;
}

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  for (const name of ["name", "message"]) {
    const field = contactForm.elements.namedItem(name);
    validateField(field);
    if (!field.reportValidity()) return;
  }
  prepareDraft();
  draftLink.click();
});

contactForm.hidden = false;

const languageSwitch = document.querySelector(".language-switch");
const languageButtons = [...languageSwitch.querySelectorAll("[data-language]")];
const translatedText = [...document.querySelectorAll("[data-so]")].map((element) => {
  const node = [...element.childNodes].find((child) => child.nodeType === Node.TEXT_NODE && child.data.trim());
  const en = node.data;
  const so = en.replace(en.trim(), () => element.dataset.so);
  return { node, en, so };
});
const translatedAttributes = ["alt", "aria-label", "content", "label", "placeholder"].flatMap((name) => (
  [...document.querySelectorAll("[data-so-" + name + "]")].map((element) => ({
    element,
    name,
    en: element.getAttribute(name),
    so: element.getAttribute("data-so-" + name),
  }))
));

function applyLanguage(language) {
  siteRoot.lang = language;
  for (const translation of translatedText) {
    translation.node.data = translation[language];
  }
  for (const translation of translatedAttributes) {
    translation.element.setAttribute(translation.name, translation[language]);
  }
  for (const button of languageButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  }
  applyTheme(siteRoot.dataset.theme);
  setMenu(navigation.dataset.menuOpen === "true");
  if (projectResults.textContent) announceProjectResults();
  for (const field of contactForm.elements) {
    if (field.validity.customError) validateField(field);
  }
  if (!draftLink.hidden) prepareDraft();
  updateNavigation();
}

const siteContentBindings = {
  'home.kicker': ['.hero-copy .eyebrow', 'first'], 'home.titleStart': ['#hero-title', 'first'], 'home.titleEnd': ['#hero-title .gradient-text', 'text'],
  'home.description': ['.hero-description', 'text'], 'home.primaryCta': ['.hero-actions .button-primary', 'first'], 'home.secondaryCta': ['.hero-actions .button-outline', 'first'],
  'home.planTitle': ['#hero-plans-title', 'text'], 'home.planSubtitle': ['.device-overview > p', 'text'], 'home.findService': ['#hero-services-title', 'text'],
  'about.kicker': ['.about .section-label', 'text'], 'about.title': ['#about-title', 'first'], 'about.description': ['.about-copy > p', 'text'],
  'about.visionTitle': ['.purpose-grid article:nth-child(1) h3', 'text'], 'about.visionText': ['.purpose-grid article:nth-child(1) p', 'text'],
  'about.missionTitle': ['.purpose-grid article:nth-child(2) h3', 'text'], 'about.missionText': ['.purpose-grid article:nth-child(2) p', 'text'],
  'approach.title': ['#approach-title', 'first'], 'approach.valuesTitle': ['#values-title', 'text'],
  'services.kicker': ['.services .section-label', 'text'], 'services.title': ['#services-title', 'first'], 'services.intro': ['.services .section-header > p', 'text'],
  'packages.kicker': ['.packages .section-label', 'text'], 'packages.title': ['#packages-title', 'first'], 'packages.quoteTitle': ['.quote-banner h3', 'text'], 'packages.quoteText': ['.quote-banner p', 'text'], 'packages.quoteButton': ['.quote-banner .button', 'first'],
  'projects.kicker': ['.projects .section-label', 'text'], 'projects.title': ['#projects-title', 'first'], 'projects.intro': ['.projects .section-header > p', 'text'],
  'testimonials.kicker': ['.testimonials .section-label', 'text'], 'testimonials.title': ['#testimonials-title', 'first'], 'testimonials.note': ['.sample-note', 'text'],
  'customers.kicker': ['.customers .section-label', 'text'], 'customers.title': ['#customers-title', 'first'], 'customers.intro': ['.customers .section-header > p', 'text'],
  'commitment.kicker': ['.commitment .section-label', 'text'], 'commitment.title': ['#commitment-title', 'first'], 'commitment.description': ['.commitment .about-grid > p', 'text'],
  'contact.kicker': ['.contact .section-label', 'text'], 'contact.title': ['#contact-title', 'first'], 'contact.intro': ['.contact-intro', 'text'],
  'contact.phoneLabel': ['.contact-links a[href^="tel:"]', 'first'], 'contact.phoneHref': ['.contact-links a[href^="tel:"]', 'href'],
  'contact.whatsappLabel': ['.contact-whatsapp', 'first'], 'contact.whatsappHref': ['.contact-whatsapp', 'href'],
  'contact.email': ['.contact-links a[href^="mailto:"]', 'first'], 'contact.emailHref': ['.contact-links a[href^="mailto:"]', 'href'], 'contact.socialHandle': ['.social-handle', 'text'],
  'footer.journeyTitle': ['.footer-journey h2', 'text'], 'footer.journeyText': ['.footer-journey p', 'text'], 'footer.email': ['.footer-journey a, .footer-map-email', 'first'],
  'footer.emailHref': ['.footer-journey a, .footer-map-email', 'href'], 'footer.copyright': ['.footer-clock', 'last'],
  'footer.navAbout': ['.footer-nav a:nth-child(1)', 'text'], 'footer.navServices': ['.footer-nav a:nth-child(2)', 'text'],
  'footer.navPackages': ['.footer-nav a:nth-child(3)', 'text'], 'footer.navWork': ['.footer-nav a:nth-child(4)', 'text'],
  'footer.navTestimonials': ['.footer-nav a:nth-child(5)', 'text'], 'footer.navContact': ['.footer-nav a:nth-child(6)', 'text']
};

for (let index = 1; index <= 4; index++) {
  siteContentBindings[`approach.reason${index}Title`] = [`.reasons-list li:nth-child(${index}) strong`, 'text'];
  siteContentBindings[`approach.reason${index}Text`] = [`.reasons-list li:nth-child(${index}) p`, 'text'];
}
for (let index = 1; index <= 6; index++) {
  siteContentBindings[`approach.value${index}Title`] = [`.values-grid > div:nth-child(${index}) dt`, 'text'];
  siteContentBindings[`approach.value${index}Text`] = [`.values-grid > div:nth-child(${index}) dd`, 'text'];
  siteContentBindings[`services.title${index}`] = [`.service-card:nth-child(${index}) h3`, 'text'];
  siteContentBindings[`services.items${index}`] = [`.service-card:nth-child(${index}) .service-list`, 'list'];
}
for (let index = 1; index <= 3; index++) {
  siteContentBindings[`projects.title${index}`] = [`.project-card:nth-child(${index}) h3`, 'text'];
  siteContentBindings[`projects.type${index}`] = [`.project-card:nth-child(${index}) .project-type`, 'text'];
  siteContentBindings[`projects.summary${index}`] = [`.project-card:nth-child(${index}) .project-summary`, 'text'];
  siteContentBindings[`projects.description${index}`] = [`.project-card:nth-child(${index}) .project-description`, 'text'];
  siteContentBindings[`testimonials.quote${index}`] = [`.testimonial:nth-of-type(${index}) blockquote`, 'text'];
  siteContentBindings[`testimonials.author${index}`] = [`.testimonial:nth-of-type(${index}) figcaption strong`, 'text'];
  siteContentBindings[`testimonials.role${index}`] = [`.testimonial:nth-of-type(${index}) figcaption span`, 'text'];
}
for (let index = 1; index <= 2; index++) {
  siteContentBindings[`customers.name${index}`] = [`.customer-card:nth-child(${index}) .customer-overlay strong`, 'text'];
  siteContentBindings[`customers.detail${index}`] = [`.customer-card:nth-child(${index}) .customer-overlay span`, 'text'];
}

function setCmsText(element, value, mode) {
  if (!element) return;
  let node;
  if (mode === 'first') node = [...element.childNodes].find(child => child.nodeType === Node.TEXT_NODE && child.data.trim());
  else if (mode === 'last') node = [...element.childNodes].reverse().find(child => child.nodeType === Node.TEXT_NODE && child.data.trim());
  else node = element.firstChild?.nodeType === Node.TEXT_NODE ? element.firstChild : null;
  if (!node) {
    node = document.createTextNode('');
    element.append(node);
  }
  node.data = value.en;
  let translation = translatedText.find(item => item.node === node);
  if (!translation) { translation = { node, en: value.en, so: value.so }; translatedText.push(translation); }
  translation.en = value.en;
  translation.so = value.so;
}

function applySiteContent(content) {
  for (const [key, [selector, mode]] of Object.entries(siteContentBindings)) {
    const [section, field] = key.split('.');
    const value = content?.[section]?.[field];
    if (!value || typeof value !== 'object') continue;
    if (mode === 'href') {
      for (const element of document.querySelectorAll(selector)) {
        element.setAttribute('href', value.en);
        const translated = translatedAttributes.find(item => item.element === element && item.name === 'href');
        if (translated) { translated.en = value.en; translated.so = value.so; }
        else translatedAttributes.push({ element, name: 'href', en: value.en, so: value.so });
      }
    } else if (mode === 'list') {
      const container = document.querySelector(selector);
      if (!container) continue;
      const en = Array.isArray(value.en) ? value.en : [];
      const so = Array.isArray(value.so) ? value.so : [];
      container.replaceChildren();
      for (let index = 0; index < Math.max(en.length, so.length); index++) {
        const item = document.createElement('li');
        const text = { en: en[index] || so[index] || '', so: so[index] || en[index] || '' };
        setCmsText(item, text, 'text');
        container.append(item);
      }
    } else for (const element of document.querySelectorAll(selector)) setCmsText(element, value, mode);
  }
  applyLanguage(siteRoot.lang);
}

let savedLanguage = "en";
try {
  if (localStorage.getItem("magan-language") === "so") savedLanguage = "so";
} catch {
  // English is available when browser storage is blocked.
}
applyLanguage(savedLanguage);
languageSwitch.hidden = false;

fetch('/api/site-content', { cache: 'no-store' })
  .then(response => response.ok ? response.json() : Promise.reject(new Error('Could not load site content')))
  .then(applySiteContent)
  .catch(() => {});

for (const button of languageButtons) {
  button.addEventListener("click", () => {
    const language = button.dataset.language;
    if (language === siteRoot.lang) return;
    applyLanguage(language);
    try {
      localStorage.setItem("magan-language", language);
    } catch {
      // The current page stays in the selected language.
    }
  });
}

const footerClock = document.querySelector("#footer-clock");
const footerYear = document.querySelector("#year");
function updateFooterClock() {
  const now = new Date();
  footerYear.textContent = new Intl.DateTimeFormat("en", { timeZone: "Africa/Mogadishu", year: "numeric" }).format(now);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Mogadishu",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now).reduce((values, part) => ({ ...values, [part.type]: part.value }), {});
  footerClock.textContent = `${parts.day}-${parts.month}-${parts.year} ${parts.hour}:${parts.minute}:${parts.second}`;
}
updateFooterClock();
setInterval(updateFooterClock, 1000);
