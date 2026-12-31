const data = window.AMUAdminData;
const weeklyForm = document.getElementById('weekly-menu-form');
const changeForm = document.getElementById('menu-change-form');

document.getElementById('weekly-day').replaceChildren(...data.daysOfWeek.map((day) => new Option(day, day)));
document.getElementById('weekly-meal').replaceChildren(...data.mealTypes.map((meal) => new Option(meal.name, meal.id)));
document.getElementById('change-meal').replaceChildren(...data.mealTypes.map((meal) => new Option(meal.name, meal.id)));
document.getElementById('change-date').value = data.today;

function renderWeeklyMenu() {
  const list = document.getElementById('weekly-menu-list');
  list.replaceChildren();
  data.daysOfWeek.forEach((day) => {
    const card = document.createElement('article');
    card.className = 'weekday-menu';
    const heading = document.createElement('h4');
    heading.textContent = day;
    card.append(heading);
    data.mealTypes.forEach((meal) => {
      const entry = data.weeklyMenu.find((item) => item.day === day && item.mealTypeId === meal.id);
      const row = document.createElement('div');
      row.className = 'weekday-meal';
      const label = document.createElement('strong');
      label.textContent = meal.name;
      const food = document.createElement('span');
      food.textContent = entry?.food ?? 'Not set';
      row.append(label, food);
      card.append(row);
    });
    list.append(card);
  });
}

function renderChanges() {
  const list = document.getElementById('menu-changes-list');
  const sortedChanges = [...data.menuChanges].sort((a, b) => a.date.localeCompare(b.date));
  list.replaceChildren();
  document.getElementById('no-menu-changes').hidden = sortedChanges.length > 0;
  sortedChanges.forEach((change) => {
    const row = document.createElement('article');
    row.className = 'change-row';
    const details = document.createElement('div');
    const title = document.createElement('h4');
    title.textContent = `${data.formatDate(change.date)} · ${data.mealName(change.mealTypeId)}`;
    const food = document.createElement('p');
    food.textContent = change.food;
    details.append(title, food);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'text-button';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${data.mealName(change.mealTypeId)} change for ${data.formatDate(change.date)}`);
    remove.addEventListener('click', () => {
      const index = data.menuChanges.findIndex((entry) => entry.id === change.id);
      if (index >= 0) data.menuChanges.splice(index, 1);
      renderChanges();
      data.showMessage('Temporary menu change removed.');
    });
    row.append(details, remove);
    list.append(row);
  });
}

weeklyForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const error = document.getElementById('weekly-menu-error');
  error.textContent = '';
  const form = new FormData(weeklyForm);
  const day = String(form.get('day'));
  const mealTypeId = String(form.get('mealTypeId'));
  const food = String(form.get('food')).trim();
  if (!food) {
    error.textContent = 'Enter food for this menu entry.';
    document.getElementById('weekly-food').focus();
    return;
  }
  const entry = data.weeklyMenu.find((item) => item.day === day && item.mealTypeId === mealTypeId);
  if (entry) entry.food = food;
  else data.weeklyMenu.push({ day, mealTypeId, food });
  renderWeeklyMenu();
  weeklyForm.reset();
  data.showMessage(`${day} ${data.mealName(mealTypeId).toLowerCase()} menu saved.`);
});

changeForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const error = document.getElementById('menu-change-error');
  error.textContent = '';
  const form = new FormData(changeForm);
  const date = String(form.get('date'));
  const mealTypeId = String(form.get('mealTypeId'));
  const food = String(form.get('food')).trim();
  if (!date || !food) {
    error.textContent = 'Choose a date and enter temporary food.';
    return;
  }
  if (data.menuChanges.some((entry) => entry.date === date && entry.mealTypeId === mealTypeId)) {
    error.textContent = 'A temporary change already exists for that date and meal.';
    document.getElementById('change-date').focus();
    return;
  }
  data.menuChanges.push({ id: `change-${Date.now()}`, date, mealTypeId, food });
  renderChanges();
  changeForm.reset();
  document.getElementById('change-date').value = data.today;
  data.showMessage(`Temporary ${data.mealName(mealTypeId).toLowerCase()} change added.`);
});

renderWeeklyMenu();
renderChanges();