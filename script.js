"use strict";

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

let savedLanguage = "en";
try {
  if (localStorage.getItem("magan-language") === "so") savedLanguage = "so";
} catch {
  // English is available when browser storage is blocked.
}
applyLanguage(savedLanguage);
languageSwitch.hidden = false;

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

document.querySelector("#year").textContent = new Date().getFullYear();
