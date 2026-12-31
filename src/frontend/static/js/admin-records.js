const data = window.AMUAdminData;
const recordsTabs = [...document.querySelectorAll('.subtabs [role="tab"]')];

function showRecordsTab(tab) {
  recordsTabs.forEach((currentTab) => {
    const selected = currentTab === tab;
    currentTab.classList.toggle('is-active', selected);
    currentTab.setAttribute('aria-selected', String(selected));
    currentTab.tabIndex = selected ? 0 : -1;
    document.getElementById(currentTab.getAttribute('aria-controls')).hidden = !selected;
  });
}

recordsTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => showRecordsTab(tab));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    let target = index;
    if (event.key === 'ArrowLeft') target = (index - 1 + recordsTabs.length) % recordsTabs.length;
    if (event.key === 'ArrowRight') target = (index + 1) % recordsTabs.length;
    if (event.key === 'Home') target = 0;
    if (event.key === 'End') target = recordsTabs.length - 1;
    recordsTabs[target].focus();
    showRecordsTab(recordsTabs[target]);
  });
});

document.getElementById('records-meal').replaceChildren(
  new Option('All meals', ''),
  ...data.mealTypes.map((meal) => new Option(meal.name, meal.id)),
);

function renderMealRecords(records) {
  const body = document.getElementById('meal-records-body');
  body.replaceChildren();
  document.getElementById('no-records').hidden = records.length > 0;
  records.forEach((record) => {
    const student = data.students.find((entry) => entry.id === record.studentId);
    const row = document.createElement('tr');
    [student?.fullName ?? 'Unknown student', student?.studentId ?? '—', data.mealName(record.mealTypeId), data.formatDate(record.date), record.time, record.approvedBy]
      .forEach((value) => {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
      });
    body.append(row);
  });
}

function renderMealTimeInputs() {
  const container = document.getElementById('meal-times-fields');
  container.replaceChildren();
  data.mealTypes.forEach((meal) => {
    const row = document.createElement('section');
    row.className = 'meal-time-row';
    row.dataset.mealId = meal.id;
    const heading = document.createElement('h4');
    heading.textContent = meal.name;
    const fields = document.createElement('div');
    fields.className = 'two-column-fields';

    [['startTime', 'Starts', meal.startTime], ['endTime', 'Ends', meal.endTime]].forEach(([fieldName, labelText, value]) => {
      const field = document.createElement('div');
      field.className = 'field';
      const label = document.createElement('label');
      label.htmlFor = `meal-${meal.id}-${fieldName}`;
      label.textContent = labelText;
      const input = document.createElement('input');
      input.id = `meal-${meal.id}-${fieldName}`;
      input.name = fieldName;
      input.type = 'time';
      input.value = value;
      input.required = true;
      field.append(label, input);
      fields.append(field);
    });
    row.append(heading, fields);
    container.append(row);
  });
}

function initializeSemester() {
  const semester = data.semesters.find((entry) => entry.active) ?? data.semesters[0];
  document.getElementById('semester-name').value = semester.name;
  document.getElementById('semester-start').value = semester.startDate;
  document.getElementById('semester-end').value = semester.endDate;
  document.getElementById('registration-open').value = semester.registrationOpens;
  document.getElementById('registration-close').value = semester.registrationCloses;
}

document.getElementById('records-filter-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const date = document.getElementById('records-date').value;
  const mealTypeId = document.getElementById('records-meal').value;
  renderMealRecords(data.mealRecords.filter((record) => (
    (!date || record.date === date) && (!mealTypeId || record.mealTypeId === mealTypeId)
  )));
});

document.getElementById('clear-record-filters').addEventListener('click', () => {
  document.getElementById('records-filter-form').reset();
  renderMealRecords(data.mealRecords);
});

document.getElementById('settings-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const error = document.getElementById('settings-error');
  error.textContent = '';
  const form = new FormData(event.currentTarget);
  const semesterValues = {
    name: String(form.get('name')).trim(),
    startDate: String(form.get('startDate')),
    endDate: String(form.get('endDate')),
    registrationOpens: String(form.get('registrationOpens')),
    registrationCloses: String(form.get('registrationCloses')),
  };

  if (!semesterValues.name) error.textContent = 'Enter a semester name.';
  else if (!semesterValues.startDate || !semesterValues.endDate || semesterValues.endDate <= semesterValues.startDate) {
    error.textContent = 'Semester end date must be after its start date.';
  } else if (!semesterValues.registrationOpens || !semesterValues.registrationCloses || semesterValues.registrationCloses <= semesterValues.registrationOpens) {
    error.textContent = 'Registration must close after it opens.';
  }
  if (error.textContent) return;

  const proposedTimes = data.mealTypes.map((meal) => {
    const row = document.querySelector(`.meal-time-row[data-meal-id="${meal.id}"]`);
    return {
      meal,
      startTime: row.querySelector('[name="startTime"]').value,
      endTime: row.querySelector('[name="endTime"]').value,
    };
  });
  const invalidMeal = proposedTimes.find(({ startTime, endTime }) => !startTime || !endTime || endTime <= startTime);
  if (invalidMeal) {
    error.textContent = `${invalidMeal.meal.name} end time must be after its start time.`;
    return;
  }
  const orderedTimes = [...proposedTimes].sort((a, b) => a.startTime.localeCompare(b.startTime));
  for (let index = 1; index < orderedTimes.length; index += 1) {
    if (orderedTimes[index].startTime < orderedTimes[index - 1].endTime) {
      error.textContent = `${orderedTimes[index - 1].meal.name} and ${orderedTimes[index].meal.name} times overlap.`;
      return;
    }
  }

  let semester = data.semesters.find((entry) => entry.active);
  if (!semester) {
    semester = { id: 'semester-current', active: true };
    data.semesters.push(semester);
  }
  Object.assign(semester, semesterValues, { active: true });
  proposedTimes.forEach(({ meal, startTime, endTime }) => {
    meal.startTime = startTime;
    meal.endTime = endTime;
  });
  data.showMessage('Semester and meal-time settings saved.');
});

renderMealRecords(data.mealRecords);
renderMealTimeInputs();
initializeSemester();