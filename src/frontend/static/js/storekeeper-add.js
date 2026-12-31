const storeData = window.StorekeeperData;
const addItemForm = document.getElementById('add-item-form');
const addError = document.getElementById('add-error');

addItemForm.addEventListener('submit', (event) => {
  event.preventDefault();
  addError.textContent = '';
  const form = new FormData(addItemForm);
  const name = String(form.get('name') ?? '').trim();
  const unit = String(form.get('unit') ?? '').trim();
  const lowStockValue = String(form.get('lowStockLevel') ?? '').trim();
  const openingQuantityValue = String(form.get('openingQuantity') ?? '').trim();
  const lowStockLevel = Number(lowStockValue);
  const openingQuantity = Number(openingQuantityValue);

  if (!name || !unit) {
    addError.textContent = 'Enter both an item name and unit.';
    return;
  }
  if (storeData.items.some((item) => item.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    addError.textContent = 'An item with that name already exists. Choose a different name.';
    document.getElementById('item-name').focus();
    return;
  }
  if (!lowStockValue || !Number.isFinite(lowStockLevel) || lowStockLevel < 0) {
    addError.textContent = 'Low-stock level must be zero or more.';
    document.getElementById('low-stock-level').focus();
    return;
  }
  if (!openingQuantityValue || !Number.isFinite(openingQuantity) || openingQuantity < 0) {
    addError.textContent = 'Opening quantity must be zero or more.';
    document.getElementById('opening-quantity').focus();
    return;
  }

  const item = { name, unit, lowStockLevel };
  storeData.items.push(item);
  if (openingQuantity > 0) storeData.recordTransaction(item, 'received', openingQuantity);
  else storeData.save();
  addItemForm.reset();
  document.getElementById('low-stock-level').value = '5';
  document.getElementById('opening-quantity').value = '0';
  storeData.showMessage(openingQuantity > 0
    ? `${name} added. Opening stock recorded as received.`
    : `${name} added to inventory.`);
});