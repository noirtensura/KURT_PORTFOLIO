const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-nav");
const siteHeader = document.querySelector(".site-header");
const sectionLinks = Array.from(siteHeader.querySelectorAll(".primary-nav a, .nav-contact"), (link) => ({
  link,
  section: document.getElementById(link.hash.slice(1))
}));

function closeMenu(returnFocus = false) {
  menuButton.setAttribute("aria-expanded", "false");
  if (returnFocus) menuButton.focus();
}

document.body.classList.add("has-menu");
menuButton.hidden = false;
menuButton.addEventListener("click", () => {
  const expanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!expanded));
});

sectionLinks.forEach(({ link, section }) => {
  link.addEventListener("click", () => {
    if (menuButton.getAttribute("aria-expanded") === "true") {
      closeMenu();
      section.setAttribute("tabindex", "-1");
      section.focus({ preventScroll: true });
    }
  });
});

document.addEventListener("click", (event) => {
  if (!navigation.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    closeMenu(true);
  }
});

window.matchMedia("(max-width: 45em)").addEventListener("change", () => closeMenu());

let currentSection = sectionLinks[0];
let sectionUpdateScheduled = false;

function updateCurrentSection() {
  sectionUpdateScheduled = false;
  const readingLine = siteHeader.getBoundingClientRect().bottom + window.innerHeight * 0.2;
  let nextSection = sectionLinks[0];

  for (const entry of sectionLinks) {
    if (entry.section.getBoundingClientRect().top > readingLine) break;
    nextSection = entry;
  }

  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    nextSection = sectionLinks.at(-1);
  }

  if (currentSection === nextSection) return;
  currentSection.link.removeAttribute("aria-current");
  nextSection.link.setAttribute("aria-current", "location");
  currentSection = nextSection;
}

function scheduleSectionUpdate() {
  if (sectionUpdateScheduled) return;
  sectionUpdateScheduled = true;
  window.requestAnimationFrame(updateCurrentSection);
}

window.addEventListener("scroll", scheduleSectionUpdate, { passive: true });
window.addEventListener("resize", scheduleSectionUpdate);
window.addEventListener("pageshow", scheduleSectionUpdate);
scheduleSectionUpdate();

const contactDialog = document.querySelector("#contact-dialog");
const contactForm = document.querySelector("#contact-form");
const contactStatus = document.querySelector("#contact-status");
const contactDraft = document.querySelector("#contact-draft");
const recipient = contactForm.dataset.recipient.trim();

const contactButton = document.querySelector("[data-open-contact]");
if (typeof contactDialog.showModal === "function") {
  contactButton.hidden = false;
  contactButton.addEventListener("click", () => contactDialog.showModal());
}
document.querySelector(".close-dialog").addEventListener("click", () => contactDialog.close());

if (recipient) {
  document.querySelector("#contact-action-label").textContent = "Open email draft";
  document.querySelector("#contact-instructions").textContent = "Review and send your message in your email app.";
}

contactForm.addEventListener("input", (event) => {
  const field = event.target;
  if (field === contactDraft) return;
  field.setCustomValidity("");
  contactStatus.textContent = "";
  contactDraft.hidden = true;
});

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = contactForm.elements.namedItem("name");
  const email = contactForm.elements.namedItem("email");
  const message = contactForm.elements.namedItem("message");
  for (const field of [name, message]) {
    if (!field.value.trim()) {
      field.setCustomValidity("Please enter more than spaces.");
      field.reportValidity();
      return;
    }
  }

  const subject = "Project inquiry from " + name.value.trim();
  const body = message.value.trim() + "\r\n\r\n" + name.value.trim() + "\r\n" + email.value.trim();
  if (recipient) {
    const address = encodeURIComponent(recipient).replace("%40", "@");
    window.location.href = "mailto:" + address + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    contactStatus.textContent = "Your email draft is ready to review.";
    return;
  }

  const draft = subject + "\n\n" + body;
  try {
    await navigator.clipboard.writeText(draft);
    contactStatus.textContent = "Message copied.";
    contactDraft.hidden = true;
  } catch {
    contactStatus.textContent = "Your draft is ready. Select and copy the text below.";
    contactDraft.value = draft;
    contactDraft.hidden = false;
    contactDraft.focus();
    contactDraft.select();
  }
});
