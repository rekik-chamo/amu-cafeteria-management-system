const data = window.AMUAdminData;
const today = data.localDateString(new Date());

document.getElementById('dashboard-date').textContent = new Intl.DateTimeFormat(undefined, {
  weekday: 'short', month: 'short', day: 'numeric',
}).format(new Date());

const todayRecords = data.mealRecords.filter((record) => record.date === today);
document.getElementById('meals-served-total').textContent = String(todayRecords.length);
const mealsServedList = document.getElementById('meals-served-list');
data.mealTypes.forEach((meal) => {
  const row = document.createElement('div');
  row.className = 'metric-row';
  const label = document.createElement('span');
  label.textContent = meal.name;
  const count = document.createElement('strong');
  count.textContent = String(todayRecords.filter((record) => record.mealTypeId === meal.id).length);
  row.append(label, count);
  mealsServedList.append(row);
});

const activeSemester = data.semesters.find((semester) => semester.active) ?? data.semesters[0];
const cafeRegistrations = data.registrations.filter((registration) => (
  activeSemester && registration.semesterId === activeSemester.id && registration.type.toLowerCase() === 'cafe'
));
document.getElementById('registration-total').textContent = String(cafeRegistrations.length);
document.getElementById('semester-caption').textContent = activeSemester?.name ?? 'No active semester';

const remainingStock = (item) => data.stockTransactions.reduce((remaining, transaction) => {
  if (transaction.itemId !== item.id) return remaining;
  return remaining + (transaction.type === 'received' ? transaction.quantity : -transaction.quantity);
}, 0);
const lowStockItems = data.stockItems.filter((item) => remainingStock(item) <= item.lowStockLevel);
document.getElementById('low-stock-total').textContent = String(lowStockItems.length);
document.getElementById('no-low-stock').hidden = lowStockItems.length > 0;
lowStockItems.forEach((item) => {
  const row = document.createElement('div');
  row.className = 'low-stock-row';
  const name = document.createElement('span');
  name.textContent = item.name;
  const amount = document.createElement('span');
  amount.className = 'low-stock-amount';
  amount.textContent = `${data.formatQuantity(remainingStock(item))} ${item.unit}`;
  row.append(name, amount);
  document.getElementById('low-stock-list').append(row);
});