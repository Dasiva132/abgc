// ==========================================
// 1. MOBILE MENU TOGGLE & IMAGE SWAP LOGIC
// ==========================================
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');
const menuIcon = document.getElementById('menuIcon');

const hamburgerSrc = "./img/bars-solid-full.svg";
const closeXSrc = "./img/x-solid-full.svg"; 

if (menuBtn && mobileMenu && menuIcon) {
  menuBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const isHidden = mobileMenu.classList.toggle('hidden');
    if (!isHidden) {
      menuIcon.src = closeXSrc;
    } else {
      menuIcon.src = hamburgerSrc;
    }
  });
}

// ==========================================
// 2. FIXED ACTIVE TRACKER (ON & OFF STATES)
// ==========================================
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');
const mobileLinks = document.querySelectorAll('.mobile-link');

const observerOptions = {
  root: null,
  threshold: 0.15,         // Triggers as soon as 15% of the section is visible
  rootMargin: "-20% 0px -40% 0px" // Restricts the active area to the middle of the viewport
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    const id = entry.target.getAttribute('id');
    if (!id) return;

    // Helper function to scan through link arrays
    const toggleLinkState = (linksList, forceActive) => {
      linksList.forEach(link => {
        const href = link.getAttribute('href');
        
        if (id === 'home') {
          if (href === 'index.html' || href === '/') {
            forceActive ? link.classList.add('active') : link.classList.remove('active');
          }
        } else if (href.endsWith(`#${id}`)) {
          forceActive ? link.classList.add('active') : link.classList.remove('active');
        }
      });
    };

    if (entry.isIntersecting) {
      // SITUATION A: Section enters the screen -> TURN IT ON
      toggleLinkState(navLinks, true);
      toggleLinkState(mobileLinks, true);
    } else {
      // SITUATION B: Section leaves the screen -> TURN IT OFF IMMEDIATELY
      toggleLinkState(navLinks, false);
      toggleLinkState(mobileLinks, false);
    }
  });
}, observerOptions);

sections.forEach(section => {
  observer.observe(section);
});
