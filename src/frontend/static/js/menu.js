const mealCards = document.querySelectorAll('.meal-card');
const menuDate = document.getElementById('menu-date');

function refreshMenuStatus() {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  menuDate.textContent = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(now);

  mealCards.forEach((card) => {
    const startsAt = Number(card.dataset.start) * 60;
    const endsAt = Number(card.dataset.end) * 60;
    const isServing = currentMinutes >= startsAt && currentMinutes < endsAt;

    card.classList.toggle('is-serving', isServing);
    card.querySelector('.serving-badge').hidden = !isServing;
  });
}

refreshMenuStatus();
window.setInterval(refreshMenuStatus, 60_000);
