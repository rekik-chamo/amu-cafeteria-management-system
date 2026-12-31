const students = {
  '2024001': {
    id: '2024001',
    name: 'Amina Yusuf',
    mealStatus: 'eligible',
    photo: '../static/images/students/2024001.jpg'
  },
  '2024002': {
    id: '2024002',
    name: 'David Okafor',
    mealStatus: 'served',
    servedAt: '12:18 PM',
    photo: '../static/images/students/2024002.jpg'
  },
  '2024003': {
    id: '2024003',
    name: 'Maryam Bello',
    mealStatus: 'eligible',
    photo: '../static/images/students/2024003.jpg'
  }
};

const checkForm = document.getElementById('student-check-form');
const studentIdInput = document.getElementById('student-id');
const resultDialog = document.getElementById('result-dialog');
const resultRegion = document.getElementById('result-region');
const cameraButton = document.getElementById('start-camera');
const cameraError = document.getElementById('camera-error');
const cameraReader = document.getElementById('reader');
const duplicateClearMs = 3000;
let qrScanner = null;
let lastScannedCode = null;
let lastCodeSeenAt = 0;

async function getStudent(id) {
  // Replace this sample lookup with a fetch() call when the backend is ready.
  return students[id] ?? null;
}

function makeElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function getInitials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toLocaleUpperCase())
    .join('');
}

function makePhoto(student) {
  const wrap = makeElement('div', 'student-photo-wrap');
  const image = makeElement('img', 'student-photo');
  const placeholder = makeElement('div', 'photo-placeholder', student.photo ? getInitials(student.name) : '?');

  image.alt = student.name;
  image.hidden = true;
  placeholder.hidden = false;
  placeholder.setAttribute('role', 'img');
  placeholder.setAttribute('aria-label', `Photo unavailable for ${student.name}`);

  image.addEventListener('load', () => {
    image.hidden = false;
    placeholder.hidden = true;
  });
  image.addEventListener('error', () => {
    image.removeAttribute('src');
    image.hidden = true;
    placeholder.hidden = false;
  });

  wrap.append(image, placeholder);
  if (student.photo) image.src = student.photo;
  return wrap;
}

function makeActionButton(text, onClick) {
  const button = makeElement('button', 'pill-button', text);
  button.type = 'button';
  button.addEventListener('click', onClick);
  return button;
}

function appendStudentDetails(card, student, id) {
  const details = makeElement('div', 'student-details');
  const name = makeElement('p', '', `Student: ${student ? student.name : 'Unknown student'}`);
  const studentId = makeElement('p', '', `ID: ${id}`);
  details.append(name, studentId);
  card.append(details);
}

function openResultDialog() {
  resultDialog.tabIndex = -1;
  resultDialog.showModal();
  resultDialog.focus();
}

function showCameraError(message) {
  cameraError.textContent = message;
  cameraError.hidden = false;
}

function chooseRearCamera(cameras) {
  return cameras.find((camera) => /back|rear|environment/i.test(camera.label)) || null;
}

function handleScanFailure() {
  if (resultDialog.open || !lastScannedCode) return;
  if (Date.now() - lastCodeSeenAt >= duplicateClearMs) {
    lastScannedCode = null;
  }
}

function handleScanSuccess(decodedText) {
  if (resultDialog.open) return;

  lastCodeSeenAt = Date.now();
  if (decodedText === lastScannedCode) return;

  lastScannedCode = decodedText;
  studentIdInput.value = decodedText;
  checkForm.requestSubmit();
}

async function startCamera() {
  cameraError.hidden = true;
  cameraError.textContent = '';
  cameraButton.disabled = true;
  cameraButton.textContent = 'Starting camera…';

  try {
    if (!window.Html5Qrcode) {
      throw new Error('The camera scanner could not be loaded. Check your internet connection and reload the page.');
    }

    if (!qrScanner) {
      qrScanner = new Html5Qrcode(cameraReader.id, {
        formatsToSupport: [
          Html5QrcodeSupportedFormats.QR_CODE,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.ITF,
          Html5QrcodeSupportedFormats.CODABAR
        ]
      });
    }

    const cameras = await Html5Qrcode.getCameras();
    const rearCamera = chooseRearCamera(cameras);
    const cameraConfig = rearCamera
      ? { deviceId: { exact: rearCamera.id } }
      : { facingMode: 'environment' };

    await qrScanner.start(
      cameraConfig,
      {
        fps: 10,
        qrbox: { width: 240, height: 160 }
      },
      handleScanSuccess,
      handleScanFailure
    );
    cameraButton.textContent = 'Camera is on';
  } catch (error) {
    cameraButton.disabled = false;
    cameraButton.textContent = 'Start camera';
    const detail = error?.message || 'Camera permission was denied or no usable camera was found.';
    showCameraError(`Unable to start the camera. ${detail} Allow camera access and use localhost or HTTPS.`);
  }
}

function renderStudentResult(student, id) {
  const card = makeElement('article', 'result-card');
  card.append(makePhoto(student));
  appendStudentDetails(card, student, id);

  if (student.mealStatus === 'eligible') {
    const title = makeElement('h2', 'result-title', 'Eligible');
    title.id = 'result-title';
    card.append(title);

    const approveButton = makeActionButton('Approve meal', () => {
      student.mealStatus = 'served';
      student.servedAt = new Intl.DateTimeFormat(undefined, {
        hour: 'numeric',
        minute: '2-digit'
      }).format(new Date());
      resultDialog.close();
    });
    card.append(approveButton);
    resultRegion.replaceChildren(card);
    openResultDialog();
    return;
  } else {
    card.classList.add('is-error');
    const title = makeElement('h2', 'result-title', 'Already served');
    title.id = 'result-title';
    const status = makeElement('p', 'result-status', `This student's meal was served at ${student.servedAt || 'an earlier time'}.`);
    card.append(title, status);
  }

  const nextButton = makeActionButton('Scan next student', () => resultDialog.close());
  card.append(nextButton);
  resultRegion.replaceChildren(card);
  openResultDialog(nextButton);
}

function renderNotRegistered(id) {
  const card = makeElement('article', 'result-card is-error');
  card.append(makePhoto({ name: 'Unknown student' }));
  appendStudentDetails(card, null, id);
  const title = makeElement('h2', 'result-title', 'Not registered');
  title.id = 'result-title';
  card.append(title);
  const nextButton = makeActionButton('Scan next student', () => resultDialog.close());
  card.append(nextButton);
  resultRegion.replaceChildren(card);
  openResultDialog(nextButton);
}

resultDialog.addEventListener('close', () => {
  resultRegion.replaceChildren();
  studentIdInput.value = '';
  studentIdInput.focus();
});

resultDialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  resultDialog.close();
});

resultDialog.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && resultDialog.open) {
    event.preventDefault();
    resultDialog.close();
  }
});

checkForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const id = studentIdInput.value.trim();

  resultRegion.replaceChildren();
  if (!id) {
    studentIdInput.focus();
    return;
  }

  const student = await getStudent(id);
  if (!student) {
    renderNotRegistered(id);
  } else {
    renderStudentResult(student, id);
  }
});

cameraButton.addEventListener('click', startCamera);

studentIdInput.focus();