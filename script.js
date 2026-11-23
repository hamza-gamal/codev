// Pure SVG Path-Morphing Intro: CODEV -> CV -> </>
const codevIntro = document.getElementById('codevIntro');
if (codevIntro) {
  setTimeout(() => codevIntro.classList.add('step-cv'), 420);
  setTimeout(() => codevIntro.classList.add('step-morph'), 950);
  setTimeout(() => codevIntro.classList.add('intro-done'), 1850);
}

const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
}

// Product Category Filter on Home Page
const filterBtns = document.querySelectorAll('.filter-btn');
const productCards = document.querySelectorAll('#productsGrid .card');

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    const category = btn.dataset.filter;
    productCards.forEach((card) => {
      if (category === 'all' || card.dataset.category === category) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  });
});
