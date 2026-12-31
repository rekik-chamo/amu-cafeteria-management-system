(function initializeAdminData(global) {
  function localDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const mealTypes = [
    { id: 'breakfast', name: 'Breakfast', startTime: '07:00', endTime: '09:30' },
    { id: 'lunch', name: 'Lunch', startTime: '12:00', endTime: '14:30' },
    { id: 'dinner', name: 'Dinner', startTime: '18:00', endTime: '20:30' },
  ];
  const weeklyFoods = {
    Monday: ['Omelette, bread and fruit', 'Rice, lentil curry and salad', 'Chicken stew and flatbread'],
    Tuesday: ['Porridge and fresh bread', 'Pasta with tomato sauce', 'Bean stew and injera'],
    Wednesday: ['Scrambled eggs and toast', 'Vegetable rice and salad', 'Beef tibs and flatbread'],
    Thursday: ['Ful medames and bread', 'Chicken stew and rice', 'Lentil soup and injera'],
    Friday: ['Tea, eggs and bread', 'Fish with potatoes and greens', 'Vegetable curry and rice'],
    Saturday: ['Oat porridge and fruit', 'Beef stew and injera', 'Pasta with garden salad'],
    Sunday: ['Pancakes and seasonal fruit', 'Roast chicken and vegetables', 'Chickpea curry and flatbread'],
  };
  const today = localDateString(new Date());
  const year = new Date().getFullYear();
  const tables = {
    users: [
      { id: 'user-admin-1', username: 'admin', password: 'sample-password', role: 'admin', active: true },
      { id: 'user-checker-1', username: 'amina.checker', password: 'sample-password', role: 'checker', active: true },
      { id: 'user-store-1', username: 'samuel.store', password: 'sample-password', role: 'storekeeper', active: true },
      { id: 'user-checker-2', username: 'inactive.checker', password: 'sample-password', role: 'checker', active: false },
    ],
    staffProfiles: [
      { userId: 'user-checker-1', fullName: 'Amina Hassan', phoneNumber: '+251911234567' },
      { userId: 'user-store-1', fullName: 'Samuel Bekele', phoneNumber: '+251922345678' },
      { userId: 'user-checker-2', fullName: 'Marta Ali', phoneNumber: '+251933456789' },
    ],
    students: [
      { id: 'stu-1001', studentId: 'AMU/2024/001', fullName: 'Hana Mohammed' },
      { id: 'stu-1002', studentId: 'AMU/2023/114', fullName: 'Dawit Tesfaye' },
      { id: 'stu-1003', studentId: 'AMU/2025/032', fullName: 'Selam Girma' },
      { id: 'stu-1004', studentId: 'AMU/2022/208', fullName: 'Yusuf Ahmed' },
    ],
    semesters: [
      { id: 'semester-current', name: `${year}/${year + 1} Academic Year — Semester 1`, startDate: `${year}-09-01`, endDate: `${year + 1}-01-31`, registrationOpens: `${year}-08-20`, registrationCloses: `${year}-09-20`, active: true },
    ],
    registrations: [
      { studentId: 'stu-1001', semesterId: 'semester-current', type: 'cafe' },
      { studentId: 'stu-1002', semesterId: 'semester-current', type: 'cafe' },
      { studentId: 'stu-1003', semesterId: 'semester-current', type: 'non-cafe' },
      { studentId: 'stu-1004', semesterId: 'semester-current', type: 'cafe' },
    ],
    mealTypes,
    weeklyMenu: daysOfWeek.flatMap((day) => mealTypes.map((meal, index) => ({
      day,
      mealTypeId: meal.id,
      food: weeklyFoods[day][index],
    }))),
    menuChanges: [
      { id: 'change-sample-1', date: today, mealTypeId: 'lunch', food: 'Special vegetable pilaf and salad' },
    ],
    mealRecords: [
      { id: 'record-1', studentId: 'stu-1001', mealTypeId: 'breakfast', date: today, time: '07:42', approvedBy: 'Amina Hassan' },
      { id: 'record-2', studentId: 'stu-1002', mealTypeId: 'breakfast', date: today, time: '08:05', approvedBy: 'Amina Hassan' },
      { id: 'record-3', studentId: 'stu-1003', mealTypeId: 'lunch', date: today, time: '12:31', approvedBy: 'Amina Hassan' },
      { id: 'record-4', studentId: 'stu-1004', mealTypeId: 'lunch', date: today, time: '12:48', approvedBy: 'Amina Hassan' },
      { id: 'record-5', studentId: 'stu-1001', mealTypeId: 'dinner', date: today, time: '18:16', approvedBy: 'Amina Hassan' },
      { id: 'record-6', studentId: 'stu-1002', mealTypeId: 'lunch', date: localDateString(new Date(Date.now() - 86_400_000)), time: '12:21', approvedBy: 'Amina Hassan' },
    ],
    stockItems: [
      { id: 'stock-rice', name: 'Rice', unit: 'kg', lowStockLevel: 20 },
      { id: 'stock-oil', name: 'Cooking oil', unit: 'litres', lowStockLevel: 12 },
      { id: 'stock-lentils', name: 'Lentils', unit: 'kg', lowStockLevel: 15 },
      { id: 'stock-flour', name: 'Flour', unit: 'kg', lowStockLevel: 10 },
    ],
    stockTransactions: [
      { itemId: 'stock-rice', type: 'received', quantity: 50 }, { itemId: 'stock-rice', type: 'issued', quantity: 18 },
      { itemId: 'stock-oil', type: 'received', quantity: 30 }, { itemId: 'stock-oil', type: 'issued', quantity: 22 },
      { itemId: 'stock-lentils', type: 'received', quantity: 32 }, { itemId: 'stock-lentils', type: 'issued', quantity: 13 },
      { itemId: 'stock-flour', type: 'received', quantity: 45 }, { itemId: 'stock-flour', type: 'issued', quantity: 21 },
    ],
  };

  global.AMUAdminData = {
    ...tables,
    currentUserId: 'user-admin-1',
    daysOfWeek,
    today,
    localDateString,
    mealName(id) {
      return mealTypes.find((meal) => meal.id === id)?.name ?? id;
    },
    formatDate(dateString) {
      if (!dateString) return '';
      const [dateYear, month, day] = dateString.split('-').map(Number);
      return new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
        .format(new Date(dateYear, month - 1, day));
    },
    formatQuantity(quantity) {
      return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(quantity);
    },
    showMessage(message) {
      const node = document.getElementById('page-message');
      if (!node) return;
      node.textContent = message;
      node.hidden = false;
      window.clearTimeout(global.AMUAdminData.messageTimer);
      global.AMUAdminData.messageTimer = window.setTimeout(() => {
        node.hidden = true;
        node.textContent = '';
      }, 4500);
    },
  };
}(window));