const data = window.AMUAdminData;
const accountTabs = [...document.querySelectorAll('.subtabs [role="tab"]')];
const addAccountForm = document.getElementById('add-account-form');
const editAccountForm = document.getElementById('edit-account-form');

function showAccountTab(tab) {
  accountTabs.forEach((currentTab) => {
    const selected = currentTab === tab;
    currentTab.classList.toggle('is-active', selected);
    currentTab.setAttribute('aria-selected', String(selected));
    currentTab.tabIndex = selected ? 0 : -1;
    document.getElementById(currentTab.getAttribute('aria-controls')).hidden = !selected;
  });
}

accountTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => showAccountTab(tab));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    let target = index;
    if (event.key === 'ArrowLeft') target = (index - 1 + accountTabs.length) % accountTabs.length;
    if (event.key === 'ArrowRight') target = (index + 1) % accountTabs.length;
    if (event.key === 'Home') target = 0;
    if (event.key === 'End') target = accountTabs.length - 1;
    accountTabs[target].focus();
    showAccountTab(accountTabs[target]);
  });
});

function isProfileRequired(role) {
  return role === 'checker' || role === 'storekeeper';
}

function normalizedPhone(phoneNumber) {
  return phoneNumber.replace(/\D/g, '');
}

function validateAccount({ userId = null, username, role, fullName, phoneNumber, password, passwordRequired = false }) {
  if (!username.trim()) return 'Enter a username.';
  if (data.users.some((user) => user.id !== userId && user.username.toLocaleLowerCase() === username.trim().toLocaleLowerCase())) {
    return 'That username is already in use.';
  }
  if (passwordRequired && !password) return 'Enter a password of at least 8 characters.';
  if (password && password.length < 8) return 'Password must be at least 8 characters.';
  if (isProfileRequired(role) && !fullName.trim()) return 'Full name is required for checker and storekeeper accounts.';
  if (isProfileRequired(role) && !phoneNumber.trim()) return 'Phone number is required for checker and storekeeper accounts.';
  if (phoneNumber.trim() && data.staffProfiles.some((profile) => (
    profile.userId !== userId && normalizedPhone(profile.phoneNumber) === normalizedPhone(phoneNumber.trim())
  ))) return 'That phone number is already in use.';
  return '';
}

function saveProfile(userId, fullName, phoneNumber) {
  const index = data.staffProfiles.findIndex((profile) => profile.userId === userId);
  if (!fullName.trim() && !phoneNumber.trim()) {
    if (index >= 0) data.staffProfiles.splice(index, 1);
    return;
  }
  const profile = { userId, fullName: fullName.trim(), phoneNumber: phoneNumber.trim() };
  if (index >= 0) data.staffProfiles[index] = profile;
  else data.staffProfiles.push(profile);
}

function renderAccounts() {
  const query = document.getElementById('account-search').value.trim().toLocaleLowerCase();
  const list = document.getElementById('account-list');
  list.replaceChildren();
  const matches = data.users.filter((user) => {
    const profile = data.staffProfiles.find((entry) => entry.userId === user.id);
    return [user.username, user.role, profile?.fullName, profile?.phoneNumber]
      .some((value) => String(value ?? '').toLocaleLowerCase().includes(query));
  });
  document.getElementById('no-accounts-found').hidden = matches.length > 0;
  matches.forEach((user) => {
    const profile = data.staffProfiles.find((entry) => entry.userId === user.id);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'account-row';
    button.setAttribute('aria-pressed', document.getElementById('edit-user-id').value === user.id ? 'true' : 'false');
    const summary = document.createElement('span');
    summary.className = 'account-summary';
    const username = document.createElement('h4');
    username.textContent = user.username;
    const details = document.createElement('p');
    details.textContent = [user.role, profile?.fullName, profile?.phoneNumber].filter(Boolean).join(' · ');
    summary.append(username, details);
    const status = document.createElement('span');
    status.className = `account-status${user.active ? '' : ' is-inactive'}`;
    status.textContent = user.active ? 'Active' : 'Inactive';
    button.append(summary, status);
    button.addEventListener('click', () => selectAccount(user.id));
    list.append(button);
  });
}

function selectAccount(userId) {
  const user = data.users.find((entry) => entry.id === userId);
  if (!user) return;
  const profile = data.staffProfiles.find((entry) => entry.userId === user.id);
  document.getElementById('edit-user-id').value = user.id;
  document.getElementById('edit-account-title').textContent = user.username;
  document.getElementById('edit-username').value = user.username;
  document.getElementById('edit-role').value = user.role;
  document.getElementById('edit-full-name').value = profile?.fullName ?? '';
  document.getElementById('edit-phone').value = profile?.phoneNumber ?? '';
  document.getElementById('edit-password').value = '';
  document.getElementById('edit-account-error').textContent = '';
  const statusButton = document.getElementById('toggle-account-status');
  statusButton.textContent = user.active ? 'Deactivate account' : 'Reactivate account';
  statusButton.disabled = user.id === data.currentUserId;
  statusButton.setAttribute('aria-label', user.id === data.currentUserId
    ? 'Your signed-in admin account cannot be deactivated'
    : `${user.active ? 'Deactivate' : 'Reactivate'} ${user.username}`);
  document.getElementById('edit-full-name').required = isProfileRequired(user.role);
  document.getElementById('edit-phone').required = isProfileRequired(user.role);
  editAccountForm.hidden = false;
  renderAccounts();
}

document.getElementById('new-role').addEventListener('change', (event) => {
  const required = isProfileRequired(event.currentTarget.value);
  document.getElementById('new-full-name').required = required;
  document.getElementById('new-phone').required = required;
});

addAccountForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const error = document.getElementById('add-account-error');
  error.textContent = '';
  const form = new FormData(addAccountForm);
  const account = {
    username: String(form.get('username')).trim(),
    password: String(form.get('password')),
    role: String(form.get('role')),
    fullName: String(form.get('fullName')).trim(),
    phoneNumber: String(form.get('phoneNumber')).trim(),
  };
  error.textContent = validateAccount({ ...account, passwordRequired: true });
  if (error.textContent) return;
  const id = `user-${Date.now()}`;
  data.users.push({ id, username: account.username, password: account.password, role: account.role, active: true });
  saveProfile(id, account.fullName, account.phoneNumber);
  addAccountForm.reset();
  document.getElementById('new-role').value = 'checker';
  document.getElementById('new-full-name').required = true;
  document.getElementById('new-phone').required = true;
  renderAccounts();
  data.showMessage(`Account ${account.username} created.`);
});

document.getElementById('account-search').addEventListener('input', renderAccounts);
document.getElementById('edit-role').addEventListener('change', (event) => {
  const required = isProfileRequired(event.currentTarget.value);
  document.getElementById('edit-full-name').required = required;
  document.getElementById('edit-phone').required = required;
});

editAccountForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const error = document.getElementById('edit-account-error');
  error.textContent = '';
  const form = new FormData(editAccountForm);
  const userId = String(form.get('userId'));
  const account = {
    username: String(form.get('username')).trim(),
    role: String(form.get('role')),
    fullName: String(form.get('fullName')).trim(),
    phoneNumber: String(form.get('phoneNumber')).trim(),
    password: String(form.get('password')),
  };
  error.textContent = validateAccount({ ...account, userId });
  if (error.textContent) return;
  const user = data.users.find((entry) => entry.id === userId);
  if (!user) return;
  user.username = account.username;
  user.role = account.role;
  if (account.password) user.password = account.password;
  saveProfile(userId, account.fullName, account.phoneNumber);
  document.getElementById('edit-account-title').textContent = user.username;
  renderAccounts();
  data.showMessage(`Account ${account.username} updated.`);
});

document.getElementById('toggle-account-status').addEventListener('click', () => {
  const userId = document.getElementById('edit-user-id').value;
  const user = data.users.find((entry) => entry.id === userId);
  if (!user || user.id === data.currentUserId) return;
  user.active = !user.active;
  selectAccount(user.id);
  data.showMessage(`${user.username} ${user.active ? 'reactivated' : 'deactivated'}.`);
});

document.getElementById('cancel-edit-account').addEventListener('click', () => {
  editAccountForm.hidden = true;
  document.getElementById('edit-user-id').value = '';
  renderAccounts();
});

renderAccounts();