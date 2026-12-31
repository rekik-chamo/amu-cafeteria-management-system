(function initializeStorekeeperData(global) {
  const storageKey = 'amu-cafeteria-storekeeper-v1';

  function localDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  const today = localDateString(new Date());
  const sampleItems = [
    { name: 'Rice', unit: 'kg', lowStockLevel: 10 },
    { name: 'Cooking oil', unit: 'litres', lowStockLevel: 5 },
    { name: 'Lentils', unit: 'kg', lowStockLevel: 8 },
  ];
  const sampleTransactions = [
    { item: 'Rice', type: 'received', quantity: 42, date: today, recordedBy: 'Store keeper' },
    { item: 'Rice', type: 'issued', quantity: 8, date: today, recordedBy: 'Kitchen' },
    { item: 'Cooking oil', type: 'received', quantity: 18, date: today, recordedBy: 'Store keeper' },
    { item: 'Cooking oil', type: 'issued', quantity: 14, date: today, recordedBy: 'Kitchen' },
    { item: 'Lentils', type: 'received', quantity: 12, date: today, recordedBy: 'Store keeper' },
  ];

  let savedData = null;
  try {
    savedData = JSON.parse(global.localStorage.getItem(storageKey) || 'null');
  } catch {
    savedData = null;
  }

  const items = Array.isArray(savedData?.items) ? savedData.items : sampleItems;
  const transactions = Array.isArray(savedData?.transactions) ? savedData.transactions : sampleTransactions;

  function save() {
    try {
      global.localStorage.setItem(storageKey, JSON.stringify({ items, transactions }));
    } catch {
      // The in-memory lists still work if storage is unavailable.
    }
  }

  global.StorekeeperData = {
    items,
    transactions,
    localDateString,
    remaining(itemName) {
      return transactions.reduce((remainingQuantity, transaction) => {
        if (transaction.item !== itemName) return remainingQuantity;
        return remainingQuantity + (transaction.type === 'received' ? transaction.quantity : -transaction.quantity);
      }, 0);
    },
    recordTransaction(item, type, quantity, recordedBy = 'Store keeper') {
      transactions.push({
        item: item.name,
        type,
        quantity,
        date: localDateString(new Date()),
        recordedBy,
      });
      save();
    },
    formatQuantity(quantity) {
      return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(quantity);
    },
    showMessage(message) {
      const node = document.getElementById('page-message');
      if (!node) return;
      node.textContent = message;
      node.hidden = false;
      global.clearTimeout(global.StorekeeperData.messageTimer);
      global.StorekeeperData.messageTimer = global.setTimeout(() => {
        node.hidden = true;
        node.textContent = '';
      }, 4500);
    },
    save,
  };

  if (!savedData) save();
}(window));