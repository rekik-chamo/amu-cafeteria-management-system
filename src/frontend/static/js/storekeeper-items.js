const storeData = window.StorekeeperData;
const itemsList = document.getElementById('items-list');
const receiveDialog = document.getElementById('receive-dialog');
const receiveForm = document.getElementById('receive-form');
const receiveQuantity = document.getElementById('receive-quantity');
const receiveError = document.getElementById('receive-error');
const receiveItemLabel = document.getElementById('receive-item-label');
let itemBeingReceived = null;

function renderItems() {
  itemsList.replaceChildren();
  document.getElementById('item-count').textContent = `${storeData.items.length} ${storeData.items.length === 1 ? 'item' : 'items'}`;
  document.getElementById('empty-items').hidden = storeData.items.length > 0;
  storeData.items.forEach((item) => {
    const remaining = storeData.remaining(item.name);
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
    amount.textContent = `${storeData.formatQuantity(remaining)} ${item.unit}`;
    const badge = document.createElement('span');
    badge.className = `stock-status${isLow ? ' is-low' : ''}`;
    badge.textContent = isLow ? 'Low stock' : 'In stock';
    quantity.append(amount, badge);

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

function openReceiveDialog(item) {
  itemBeingReceived = item;
  receiveItemLabel.textContent = `${item.name} · current stock ${storeData.formatQuantity(storeData.remaining(item.name))} ${item.unit}`;
  receiveQuantity.value = '';
  receiveError.textContent = '';
  receiveDialog.showModal();
  receiveQuantity.focus();
}

receiveForm.addEventListener('submit', (event) => {
  event.preventDefault();
  receiveError.textContent = '';
  const quantityValue = receiveQuantity.value.trim();
  const quantity = Number(quantityValue);
  if (!quantityValue || !Number.isFinite(quantity) || quantity <= 0) {
    receiveError.textContent = 'Enter a quantity greater than zero.';
    receiveQuantity.focus();
    return;
  }
  if (!itemBeingReceived) return;
  const itemName = itemBeingReceived.name;
  storeData.recordTransaction(itemBeingReceived, 'received', quantity);
  receiveDialog.close();
  itemBeingReceived = null;
  renderItems();
  storeData.showMessage(`${storeData.formatQuantity(quantity)} received for ${itemName}.`);
});

document.getElementById('cancel-receive').addEventListener('click', () => receiveDialog.close());
receiveDialog.addEventListener('close', () => { itemBeingReceived = null; });

renderItems();