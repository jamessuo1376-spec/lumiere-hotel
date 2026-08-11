const header = document.querySelector('#siteHeader');
const menuToggle = document.querySelector('#menuToggle');
const mobileMenu = document.querySelector('#mobileMenu');
const modal = document.querySelector('#bookingModal');
const roomSelect = document.querySelector('#roomSelect');
const checkIn = document.querySelector('#checkIn');
const checkOut = document.querySelector('#checkOut');

window.addEventListener('load', () => document.querySelector('.page-loader').classList.add('loaded'));
window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 40), { passive: true });

function closeMenu() {
  mobileMenu.classList.remove('open');
  mobileMenu.setAttribute('aria-hidden', 'true');
  menuToggle.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');
}

menuToggle.addEventListener('click', () => {
  const open = !mobileMenu.classList.contains('open');
  mobileMenu.classList.toggle('open', open);
  mobileMenu.setAttribute('aria-hidden', String(!open));
  menuToggle.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('menu-open', open);
});
mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

const today = new Date();
const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
const dayAfter = new Date(today); dayAfter.setDate(today.getDate() + 2);
const formatDate = date => date.toISOString().split('T')[0];
checkIn.min = formatDate(today); checkIn.value = formatDate(tomorrow);
checkOut.min = formatDate(tomorrow); checkOut.value = formatDate(dayAfter);
checkIn.addEventListener('change', () => {
  const next = new Date(`${checkIn.value}T12:00:00`); next.setDate(next.getDate() + 1);
  checkOut.min = formatDate(next);
  if (!checkOut.value || checkOut.value <= checkIn.value) checkOut.value = formatDate(next);
});

document.querySelectorAll('[data-open-booking]').forEach(button => button.addEventListener('click', () => {
  if (button.dataset.room) roomSelect.value = button.dataset.room;
  closeMenu();
  modal.showModal();
  document.body.classList.add('modal-open');
}));
document.querySelector('#modalClose').addEventListener('click', () => modal.close());
modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
modal.addEventListener('close', () => document.body.classList.remove('modal-open'));

document.querySelector('#bookingForm').addEventListener('submit', event => {
  event.preventDefault();
  const note = document.querySelector('#formNote');
  note.textContent = `已为您找到 ${roomSelect.value} 的演示房价。正式网站可在此连接酒店预订系统。`;
  note.classList.add('success');
});

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('in-view'); revealObserver.unobserve(entry.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));

const reviews = [...document.querySelectorAll('.review')];
const dots = document.querySelector('#reviewDots');
let reviewIndex = 0;
let reviewTimer;

reviews.forEach((_, index) => {
  const dot = document.createElement('button');
  dot.setAttribute('aria-label', `显示第 ${index + 1} 条评价`);
  dot.addEventListener('click', () => showReview(index));
  dots.appendChild(dot);
});

function showReview(index) {
  reviewIndex = (index + reviews.length) % reviews.length;
  reviews.forEach((review, i) => review.classList.toggle('active', i === reviewIndex));
  [...dots.children].forEach((dot, i) => dot.classList.toggle('active', i === reviewIndex));
  window.clearInterval(reviewTimer);
  reviewTimer = window.setInterval(() => showReview(reviewIndex + 1), 6500);
}

document.querySelector('#prevReview').addEventListener('click', () => showReview(reviewIndex - 1));
document.querySelector('#nextReview').addEventListener('click', () => showReview(reviewIndex + 1));
showReview(0);
