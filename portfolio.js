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

window.matchMedia("(max-width: 50em)").addEventListener("change", () => closeMenu());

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
