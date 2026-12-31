const storeData = window.StorekeeperData;
const checkoutForm = document.getElementById('checkout-form');
const checkoutSelect = document.getElementById('checkout-item');
const checkoutQuantity = document.getElementById('checkout-quantity');
const checkoutError = document.getElementById('checkout-error');

function getItem(name) {
  return storeData.items.find((item) => item.name === name);
}

function renderItemOptions() {
  const selectedName = checkoutSelect.value;
  checkoutSelect.replaceChildren(new Option('Choose an item', ''));
  storeData.items.forEach((item) => checkoutSelect.add(new Option(item.name, item.name)));
  if (storeData.items.some((item) => item.name === selectedName)) checkoutSelect.value = selectedName;
  updateAvailability();
}

function updateAvailability() {
  const item = getItem(checkoutSelect.value);
  document.getElementById('checkout-availability').textContent = item
    ? `Remaining: ${storeData.formatQuantity(storeData.remaining(item.name))} ${item.unit}`
    : '';
}

function renderCheckouts() {
  const today = storeData.localDateString(new Date());
  const checkouts = storeData.transactions.filter((transaction) => (
    transaction.type === 'issued' && transaction.date === today
  )).reverse();
  const list = document.getElementById('checkout-list');
  list.replaceChildren();
  document.getElementById('checkout-count').textContent = `${checkouts.length} ${checkouts.length === 1 ? 'check-out' : 'check-outs'}`;
  document.getElementById('empty-checkouts').hidden = checkouts.length > 0;
  checkouts.forEach((transaction) => {
    const card = document.createElement('article');
    card.className = 'checkout-card';
    const details = document.createElement('div');
    const name = document.createElement('h4');
    name.textContent = transaction.item;
    const meta = document.createElement('p');
    meta.className = 'checkout-meta';
    meta.textContent = `Recorded by ${transaction.recordedBy}`;
    details.append(name, meta);
    const amount = document.createElement('span');
    amount.className = 'checkout-amount';
    amount.textContent = `−${storeData.formatQuantity(transaction.quantity)} ${getItem(transaction.item)?.unit ?? ''}`;
    card.append(details, amount);
    list.append(card);
  });
}

checkoutSelect.addEventListener('change', () => {
  checkoutError.textContent = '';
  updateAvailability();
});

checkoutForm.addEventListener('submit', (event) => {
  event.preventDefault();
  checkoutError.textContent = '';
  const form = new FormData(checkoutForm);
  const item = getItem(String(form.get('item') ?? ''));
  const quantityValue = String(form.get('quantity') ?? '').trim();
  const quantity = Number(quantityValue);
  if (!item) {
    checkoutError.textContent = 'Choose an item to check out.';
    checkoutSelect.focus();
    return;
  }
  if (!quantityValue || !Number.isFinite(quantity) || quantity <= 0) {
    checkoutError.textContent = 'Enter a quantity greater than zero.';
    checkoutQuantity.focus();
    return;
  }
  const remaining = storeData.remaining(item.name);
  if (quantity > remaining) {
    checkoutError.textContent = `Only ${storeData.formatQuantity(remaining)} ${item.unit} remain. Reduce the checkout quantity.`;
    checkoutQuantity.focus();
    return;
  }
  storeData.recordTransaction(item, 'issued', quantity);
  checkoutForm.reset();
  renderItemOptions();
  renderCheckouts();
  storeData.showMessage(`${storeData.formatQuantity(quantity)} ${item.unit} of ${item.name} checked out.`);
});

renderItemOptions();
renderCheckouts();