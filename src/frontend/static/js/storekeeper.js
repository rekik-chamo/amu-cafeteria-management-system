const items = [
  { name: 'Rice', unit: 'kg', lowStockLevel: 10 },
  { name: 'Cooking oil', unit: 'litres', lowStockLevel: 5 },
  { name: 'Lentils', unit: 'kg', lowStockLevel: 8 },
];

const today = getLocalDateString(new Date());
const transactions = [
  { item: 'Rice', type: 'received', quantity: 42, date: today, recordedBy: 'Store keeper' },
  { item: 'Rice', type: 'issued', quantity: 8, date: today, recordedBy: 'Kitchen' },
  { item: 'Cooking oil', type: 'received', quantity: 18, date: today, recordedBy: 'Store keeper' },
  { item: 'Cooking oil', type: 'issued', quantity: 14, date: today, recordedBy: 'Kitchen' },
  { item: 'Lentils', type: 'received', quantity: 12, date: today, recordedBy: 'Store keeper' },
];

const views = [...document.querySelectorAll('.view')];
const navButtons = [...document.querySelectorAll('.nav-button')];
const itemsList = document.getElementById('items-list');
const itemCount = document.getElementById('item-count');
const emptyItems = document.getElementById('empty-items');
const pageMessage = document.getElementById('page-message');
const addItemForm = document.getElementById('add-item-form');
const addError = document.getElementById('add-error');
const checkoutForm = document.getElementById('checkout-form');
const checkoutError = document.getElementById('checkout-error');
const checkoutSelect = document.getElementById('checkout-item');
const checkoutQuantity = document.getElementById('checkout-quantity');
const checkoutAvailability = document.getElementById('checkout-availability');
const checkoutList = document.getElementById('checkout-list');
const checkoutCount = document.getElementById('checkout-count');
const emptyCheckouts = document.getElementById('empty-checkouts');
const receiveDialog = document.getElementById('receive-dialog');
const receiveForm = document.getElementById('receive-form');
const receiveQuantity = document.getElementById('receive-quantity');
const receiveError = document.getElementById('receive-error');
const receiveItemLabel = document.getElementById('receive-item-label');
let itemBeingReceived = null;

function getLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getRemaining(itemName) {
  return transactions.reduce((remaining, transaction) => {
    if (transaction.item !== itemName) return remaining;
    return remaining + (transaction.type === 'received' ? transaction.quantity : -transaction.quantity);
  }, 0);
}

function formatQuantity(quantity) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(quantity);
}

function recordTransaction(item, type, quantity) {
  transactions.push({
    item: item.name,
    type,
    quantity,
    date: getLocalDateString(new Date()),
    recordedBy: 'Store keeper',
  });
}

function showPageMessage(message) {
  pageMessage.textContent = message;
  pageMessage.hidden = false;
  window.setTimeout(() => {
    pageMessage.hidden = true;
    pageMessage.textContent = '';
  }, 4500);
}

function renderItems() {
  itemsList.replaceChildren();
  itemCount.textContent = `${items.length} ${items.length === 1 ? 'item' : 'items'}`;
  emptyItems.hidden = items.length > 0;

  items.forEach((item) => {
    const remaining = getRemaining(item.name);
    const isLow = remaining <= item.lowStockLevel;
    const card = document.createElement('article');
    card.className = 'item-card';

    const details = document.createElement('div');
    const name = document.createElement('h3');
    name.className = 'item-name';
    name.textContent = item.name;
    const unit = document.createElement('p');
    unit.className = 'item-unit';
    unit.textContent = `Unit: ${item.unit}`;
    details.append(name, unit);

    const quantity = document.createElement('p');
    quantity.className = 'item-quantity';
    const amount = document.createElement('span');
    amount.className = 'quantity-value';
    amount.textContent = `${formatQuantity(remaining)} ${item.unit}`;
    const status = document.createElement('span');
    status.className = `stock-status${isLow ? ' is-low' : ''}`;
    status.textContent = isLow ? 'Low stock' : 'In stock';
    quantity.append(amount, status);

    const receiveButton = document.createElement('button');
    receiveButton.type = 'button';
    receiveButton.className = 'button';
    receiveButton.textContent = 'Receive';
    receiveButton.setAttribute('aria-label', `Receive ${item.name}`);
    receiveButton.addEventListener('click', () => openReceiveDialog(item));

    card.append(details, quantity, receiveButton);
    itemsList.append(card);
  });
}

function renderCheckoutItems() {
  const selectedName = checkoutSelect.value;
  checkoutSelect.replaceChildren(new Option('Choose an item', ''));
  items.forEach((item) => {
    const option = new Option(item.name, item.name);
    checkoutSelect.add(option);
  });
  if (items.some((item) => item.name === selectedName)) checkoutSelect.value = selectedName;
  updateCheckoutAvailability();
}

function renderCheckouts() {
  const todayCheckouts = transactions.filter((transaction) => (
    transaction.type === 'issued' && transaction.date === getLocalDateString(new Date())
  )).reverse();

  checkoutList.replaceChildren();
  checkoutCount.textContent = `${todayCheckouts.length} ${todayCheckouts.length === 1 ? 'check-out' : 'check-outs'}`;
  emptyCheckouts.hidden = todayCheckouts.length > 0;

  todayCheckouts.forEach((transaction) => {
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
    amount.textContent = `−${formatQuantity(transaction.quantity)} ${getItem(transaction.item)?.unit ?? ''}`;
    card.append(details, amount);
    checkoutList.append(card);
  });
}

function getItem(itemName) {
  return items.find((item) => item.name === itemName);
}

function updateCheckoutAvailability() {
  const selectedItem = getItem(checkoutSelect.value);
  checkoutAvailability.textContent = selectedItem
    ? `Remaining: ${formatQuantity(getRemaining(selectedItem.name))} ${selectedItem.unit}`
    : '';
}

function refreshViews() {
  renderItems();
  renderCheckoutItems();
  renderCheckouts();
}

function openReceiveDialog(item) {
  itemBeingReceived = item;
  receiveItemLabel.textContent = `${item.name} · current stock ${formatQuantity(getRemaining(item.name))} ${item.unit}`;
  receiveQuantity.value = '';
  receiveError.textContent = '';
  receiveDialog.showModal();
  receiveQuantity.focus();
}

navButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const selectedView = button.dataset.view;
    views.forEach((view) => {
      view.hidden = view.id !== selectedView;
    });
    navButtons.forEach((navButton) => {
      const isActive = navButton === button;
      navButton.classList.toggle('is-active', isActive);
      if (isActive) navButton.setAttribute('aria-current', 'page');
      else navButton.removeAttribute('aria-current');
    });
    pageMessage.hidden = true;
    document.querySelector('.store-page').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

addItemForm.addEventListener('submit', (event) => {
  event.preventDefault();
  addError.textContent = '';

  const formData = new FormData(addItemForm);
  const name = String(formData.get('name')).trim();
  const unit = String(formData.get('unit')).trim();
  const lowStockValue = String(formData.get('lowStockLevel')).trim();
  const openingValue = String(formData.get('openingQuantity')).trim();
  const lowStockLevel = Number(lowStockValue);
  const openingQuantity = Number(openingValue);

  if (!name || !unit) {
    addError.textContent = 'Enter both an item name and unit.';
    return;
  }
  if (items.some((item) => item.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    addError.textContent = 'An item with that name already exists. Choose a different name.';
    document.getElementById('item-name').focus();
    return;
  }
  if (!lowStockValue || !Number.isFinite(lowStockLevel) || lowStockLevel < 0) {
    addError.textContent = 'Low-stock level must be zero or more.';
    document.getElementById('low-stock-level').focus();
    return;
  }
  if (!openingValue || !Number.isFinite(openingQuantity) || openingQuantity < 0) {
    addError.textContent = 'Opening quantity must be zero or more.';
    document.getElementById('opening-quantity').focus();
    return;
  }

  const newItem = { name, unit, lowStockLevel };
  items.push(newItem);
  if (openingQuantity > 0) recordTransaction(newItem, 'received', openingQuantity);
  addItemForm.reset();
  document.getElementById('low-stock-level').value = '5';
  document.getElementById('opening-quantity').value = '0';
  refreshViews();
  showPageMessage(openingQuantity > 0
    ? `${name} added. Opening stock recorded as received.`
    : `${name} added to inventory.`);
});

checkoutSelect.addEventListener('change', () => {
  checkoutError.textContent = '';
  updateCheckoutAvailability();
});

checkoutForm.addEventListener('submit', (event) => {
  event.preventDefault();
  checkoutError.textContent = '';
  const item = getItem(checkoutSelect.value);
  const quantity = Number(checkoutQuantity.value);

  if (!item) {
    checkoutError.textContent = 'Choose an item to check out.';
    checkoutSelect.focus();
    return;
  }
  if (!Number.isFinite(quantity) || quantity <= 0) {
    checkoutError.textContent = 'Enter a quantity greater than zero.';
    checkoutQuantity.focus();
    return;
  }
  const remaining = getRemaining(item.name);
  if (quantity > remaining) {
    checkoutError.textContent = `Only ${formatQuantity(remaining)} ${item.unit} remain. Reduce the checkout quantity.`;
    checkoutQuantity.focus();
    return;
  }

  recordTransaction(item, 'issued', quantity);
  checkoutForm.reset();
  refreshViews();
  showPageMessage(`${formatQuantity(quantity)} ${item.unit} of ${item.name} checked out.`);
});

receiveForm.addEventListener('submit', (event) => {
  event.preventDefault();
  receiveError.textContent = '';
  const quantity = Number(receiveQuantity.value);

  if (!Number.isFinite(quantity) || quantity <= 0) {
    receiveError.textContent = 'Enter a quantity greater than zero.';
    receiveQuantity.focus();
    return;
  }
  if (!itemBeingReceived) return;

  recordTransaction(itemBeingReceived, 'received', quantity);
  const receivedItemName = itemBeingReceived.name;
  receiveDialog.close();
  itemBeingReceived = null;
  refreshViews();
  showPageMessage(`${formatQuantity(quantity)} received for ${receivedItemName}.`);
});

document.getElementById('cancel-receive').addEventListener('click', () => {
  receiveDialog.close();
  itemBeingReceived = null;
});

receiveDialog.addEventListener('close', () => {
  itemBeingReceived = null;
});

refreshViews();