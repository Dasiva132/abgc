// ============================================
// Projects section — filtering, scroll reveal, lightbox slideshow
// Toggles Tailwind utility classes directly; the only non-utility CSS
// needed is the two @keyframes in add-to-input.css.
// ============================================

// ---- Project data ----
// Each project points at a folder under img/projects/<slug>/ and lists
// the exact filenames inside it. Filenames can be anything — you don't
// need to rename your downloaded photos to 1.jpg, 2.jpg, etc.
//
// Example folder layout:
//   img/projects/riverside-family-home/front-view.jpg
//   img/projects/riverside-family-home/kitchen-final.jpg
//   img/projects/riverside-family-home/backyard.png

function buildImagePaths(slug, files) {
  return files.map(file => `img/projects/${slug}/${file}`);
}

const projects = [
  { id: 1, title: "Riverside Family Home", category: "building", location: "Riverside District", slug: "riverside-family-home",
    files: ["1.jpg", "2.jpg", "3.jpg", "4.jpg"] },
  { id: 2, title: "Maple Street Kitchen Remodel", category: "renovation", location: "Maple Street", slug: "maple-street-kitchen-remodel",
    files: ["1.jpg", "2.jpg", "3.jpg"] },
  { id: 3, title: "Harborview Overpass", category: "infrastructure", location: "Harborview", slug: "harborview-overpass",
    files: ["1.jpg", "2.jpg", "3.jpg", "4.jpg", "5.jpg"] },
  { id: 4, title: "Aldridge Office Fit-Out", category: "interior", location: "Aldridge Business Park", slug: "aldridge-office-fit-out",
    files: ["1.jpg", "2.jpg", "3.jpg"] },
  { id: 5, title: "Oakwood Apartment Block", category: "building", location: "Oakwood", slug: "oakwood-apartment-block",
    files: ["1.jpg", "2.jpg", "3.jpg"] },
  { id: 6, title: "Old Mill Warehouse Conversion", category: "renovation", location: "Old Mill Yard", slug: "old-mill-warehouse-conversion",
    files: ["1.jpg", "2.jpg", "3.jpg", "4.jpg"] },
  { id: 7, title: "Northgate Drainage Works", category: "infrastructure", location: "Northgate", slug: "northgate-drainage-works",
    files: ["1.jpg", "2.jpg"] },
  { id: 8, title: "Elm Court Lobby Refresh", category: "interior", location: "Elm Court", slug: "elm-court-lobby-refresh",
    files: ["1.jpg", "2.jpg", "3.jpg"] }
];

projects.forEach(p => {
  p.images = buildImagePaths(p.slug, p.files);
  p.cover = p.images[0];
});

const categoryLabels = { building: "Building", renovation: "Renovation", infrastructure: "Infrastructure", interior: "Interior" };

// ---- Grid rendering + scroll reveal ----
const grid = document.getElementById('project-grid');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // opacity-0 -> reveal via the card-in keyframe (defined in add-to-input.css)
      entry.target.classList.remove('opacity-0');
      entry.target.classList.add(...`animate-[card-in_0.6s_ease_forwards]`.split(' '));
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

function renderGrid(filter) {
  grid.innerHTML = '';
  const list = filter === 'all' ? projects : projects.filter(p => p.category === filter);
  list.forEach((p, i) => {
    const card = document.createElement('button');
    card.className =
      "project-card group text-left rounded-lg overflow-hidden border border-amber-500/20 bg-blue-950 " +
      "opacity-0 transition-transform duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/40 " +
      "focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500";
    card.style.animationDelay = `${Math.min(i, 8) * 70}ms`;
    card.innerHTML = `
      <div class="relative h-48 overflow-hidden bg-slate-900">
        <img class="w-full h-full object-contain transition duration-500 group-hover:brightness-110" src="${p.cover}" alt="${p.title}" />
        <span class="absolute top-3 left-3 text-[10px] tracking-widest uppercase font-bold bg-amber-500 text-slate-950 px-2 py-1 rounded">${categoryLabels[p.category]}</span>
        <span class="absolute bottom-3 right-3 text-[11px] text-white bg-slate-950/75 px-2 py-1 rounded">${p.images.length} photos</span>
      </div>
      <div class="p-4">
        <h3 class="text-lg font-semibold text-white">${p.title}</h3>
        <p class="text-slate-300 text-xs mt-1">${p.location}</p>
      </div>`;
    card.addEventListener('click', () => openLightbox(p.id));
    grid.appendChild(card);
    revealObserver.observe(card);
  });
}

function updateTabCounts() {
  document.querySelectorAll('.tab-count').forEach(el => {
    const key = el.dataset.count;
    const n = key === 'all' ? projects.length : projects.filter(p => p.category === key).length;
    el.textContent = ` (${n})`;
  });
}

renderGrid('all');
updateTabCounts();

// ---- Tabs ----
const tabs = document.querySelectorAll('#tabs .tab-btn');
const activeClasses = ['bg-amber-500', 'border-amber-500', 'text-slate-950'];
const inactiveClasses = ['border-amber-500/20', 'text-slate-300'];

tabs.forEach(btn => {
  btn.addEventListener('click', () => {
    tabs.forEach(b => {
      b.classList.remove(...activeClasses);
      b.classList.add(...inactiveClasses);
    });
    btn.classList.remove(...inactiveClasses);
    btn.classList.add(...activeClasses);
    renderGrid(btn.dataset.filter);
  });
});

// ---- Lightbox / manual slideshow ----
const lightbox = document.getElementById('lightbox');
const lbTitle = document.getElementById('lb-title');
const lbCounter = document.getElementById('lb-counter');
const lbSlides = document.getElementById('lb-slides');
const lbThumbs = document.getElementById('lb-thumbs');
const lbDots = document.getElementById('lb-dots');
const lbStage = document.querySelector('.lb-stage');
const lbPrev = document.getElementById('lb-prev');
const lbNext = document.getElementById('lb-next');
const lbClose = document.getElementById('lb-close');

let currentProject = null;
let currentIndex = 0;

function openLightbox(projectId) {
  currentProject = projects.find(p => p.id === projectId);
  currentIndex = 0;
  lbTitle.textContent = currentProject.title;

  lbSlides.innerHTML = currentProject.images.map((src, i) => `
    <div class="absolute inset-0 overflow-hidden bg-slate-900 transition-opacity duration-300 ${i === 0 ? 'opacity-100' : 'opacity-0'}" data-slide="${i}">
      <img class="w-full h-full object-contain ${i === 0 ? "animate-[ken-burns_7s_ease-out_forwards]" : ""}" src="${src}" alt="${currentProject.title} photo ${i + 1}" />
    </div>`).join('');

  lbThumbs.innerHTML = currentProject.images.map((src, i) => `
    <button class="lb-thumb-btn flex-shrink-0 w-16 h-12 rounded overflow-hidden border-2 ${i === 0 ? 'border-amber-500' : 'border-transparent'}" data-thumb="${i}">
      <img class="w-full h-full object-cover" src="${src}" alt="Thumbnail ${i + 1}" />
    </button>`).join('');

  lbDots.innerHTML = currentProject.images.map((_, i) => `
    <button class="lb-dot w-1.5 h-1.5 rounded-full ${i === 0 ? 'bg-amber-500 scale-125' : 'bg-amber-500/20'} transition-transform duration-200" data-dot="${i}" aria-label="Go to photo ${i + 1}"></button>`).join('');

  lbThumbs.querySelectorAll('.lb-thumb-btn').forEach(btn => {
    btn.addEventListener('click', () => setSlide(parseInt(btn.dataset.thumb)));
  });
  lbDots.querySelectorAll('.lb-dot').forEach(dot => {
    dot.addEventListener('click', () => setSlide(parseInt(dot.dataset.dot)));
  });

  updateCounter();
  lightbox.classList.remove('opacity-0', 'pointer-events-none');
  lightbox.classList.add('opacity-100', 'pointer-events-auto');
  document.body.style.overflow = 'hidden';
}

function updateCounter() {
  lbCounter.textContent = `PHOTO ${currentIndex + 1} / ${currentProject.images.length}`;
}

function setSlide(index) {
  const slides = lbSlides.querySelectorAll('[data-slide]');
  slides[currentIndex].classList.replace('opacity-100', 'opacity-0');
  currentIndex = (index + currentProject.images.length) % currentProject.images.length;
  const nextSlide = slides[currentIndex];
  nextSlide.classList.replace('opacity-0', 'opacity-100');

  // Restart the Ken Burns zoom on the newly active slide.
  const img = nextSlide.querySelector('img');
  img.classList.remove('animate-[ken-burns_7s_ease-out_forwards]');
  void img.offsetWidth; // force reflow so the animation restarts
  img.classList.add('animate-[ken-burns_7s_ease-out_forwards]');

  lbThumbs.querySelectorAll('.lb-thumb-btn').forEach((btn, i) => {
    btn.classList.toggle('border-amber-500', i === currentIndex);
    btn.classList.toggle('border-transparent', i !== currentIndex);
  });
  lbDots.querySelectorAll('.lb-dot').forEach((dot, i) => {
    dot.classList.toggle('bg-amber-500', i === currentIndex);
    dot.classList.toggle('scale-125', i === currentIndex);
    dot.classList.toggle('bg-amber-500/20', i !== currentIndex);
  });
  updateCounter();
}

function closeLightbox() {
  lightbox.classList.remove('opacity-100', 'pointer-events-auto');
  lightbox.classList.add('opacity-0', 'pointer-events-none');
  document.body.style.overflow = '';
}

lbPrev.addEventListener('click', () => setSlide(currentIndex - 1));
lbNext.addEventListener('click', () => setSlide(currentIndex + 1));
lbClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox || e.target.classList.contains('lb-backdrop')) closeLightbox();
});

document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('opacity-100')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') setSlide(currentIndex - 1);
  if (e.key === 'ArrowRight') setSlide(currentIndex + 1);
});

// Swipe gestures on the lightbox stage (mobile).
let touchStartX = 0;
let touchStartY = 0;
lbStage.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].clientX;
  touchStartY = e.changedTouches[0].clientY;
}, { passive: true });

lbStage.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
    dx < 0 ? setSlide(currentIndex + 1) : setSlide(currentIndex - 1);
  }
}, { passive: true });
