const sections = document.querySelectorAll('.section');
const navLinks = document.querySelectorAll('.nav__link');
const termsModal = document.getElementById('terms-modal');
const termsScroll = document.getElementById('terms-scroll');
const agreeBtn = document.getElementById('agree-btn');
const adultBtn = document.getElementById('adult-btn');
const signupBtn = document.getElementById('signup-btn');
const underConstruction = document.getElementById('under-construction');
const profileImage = document.getElementById('profile-image');
const bannerImage = document.getElementById('banner-image');
const bannerPlaceholder = document.querySelector('.banner__placeholder');
const profilePlaceholder = document.querySelector('.profile__placeholder');
const exclusiveButtons = document.querySelectorAll('.sidebar__button[data-exclusive]');
const exclusiveContent = document.getElementById('exclusive-content');
const exclusiveUnderConstruction = document.getElementById('exclusive-under-construction');
const exclusiveSupport = document.getElementById('exclusive-support');
const exclusiveBack = document.getElementById('exclusive-back');
const imagesGrid = document.getElementById('images-grid');
const videosGrid = document.getElementById('videos-grid');
const mediaViewer = document.getElementById('media-viewer');
const mediaViewerBody = document.getElementById('media-viewer-body');
const collapseViewer = document.getElementById('collapse-viewer');
const adminLock = document.getElementById('admin-lock');
const adminContent = document.getElementById('admin-content');
const adminSubmit = document.getElementById('admin-submit');
const adminCode = document.getElementById('admin-code');
const adminError = document.getElementById('admin-error');
const adminLibrary = document.getElementById('admin-library');
const supportForm = document.getElementById('support-form');
const supportSubmit = document.getElementById('support-submit');
const supportStatus = document.getElementById('support-status');

const DB_NAME = 'sloanex-db';
const DB_VERSION = 1;
let dbInstance;
const profileBannerUrls = new Set();
const galleryUrls = new Set();

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('uploads')) {
        db.createObjectStore('uploads', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getDb() {
  if (!dbInstance) {
    dbInstance = await openDb();
  }
  return dbInstance;
}

async function setSetting(key, value) {
  const db = await getDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('settings', 'readwrite');
    tx.objectStore('settings').put({ key, value });
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

async function getSetting(key) {
  const db = await getDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('settings', 'readonly');
    const request = tx.objectStore('settings').get(key);
    request.onsuccess = () => resolve(request.result?.value ?? null);
    request.onerror = () => reject(request.error);
  });
}

async function addUpload(entry) {
  const db = await getDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('uploads', 'readwrite');
    tx.objectStore('uploads').put(entry);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

async function deleteUpload(id) {
  const db = await getDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('uploads', 'readwrite');
    tx.objectStore('uploads').delete(id);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

async function getUploads() {
  const db = await getDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('uploads', 'readonly');
    const request = tx.objectStore('uploads').getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

function showSection(sectionId) {
  sections.forEach((section) => {
    section.classList.toggle('section--active', section.id === sectionId);
  });
}

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    showSection(link.dataset.section);
  });
});

function updateAgreementButtons() {
  const scrolledToBottom =
    termsScroll.scrollTop + termsScroll.clientHeight >= termsScroll.scrollHeight - 10;
  if (scrolledToBottom) {
    agreeBtn.disabled = false;
    adultBtn.disabled = false;
  }
}

termsScroll.addEventListener('scroll', updateAgreementButtons);

let agreed = false;
let adultConfirmed = false;

function toggleAgreement(button, stateSetter) {
  button.addEventListener('click', () => {
    button.classList.remove('button--purple');
    button.classList.add('button--pink');
    stateSetter();
    if (agreed && adultConfirmed) {
      termsModal.classList.add('hidden');
    }
  });
}

toggleAgreement(agreeBtn, () => {
  agreed = true;
});

toggleAgreement(adultBtn, () => {
  adultConfirmed = true;
});

signupBtn.addEventListener('click', () => {
  underConstruction.classList.remove('hidden');
});

underConstruction.addEventListener('click', () => {
  underConstruction.classList.add('hidden');
});

function setButtonActive(button, active) {
  if (active) {
    button.classList.remove('button--purple');
    button.classList.add('button--pink');
  } else {
    button.classList.remove('button--pink');
    button.classList.add('button--purple');
  }
}

exclusiveButtons.forEach((button) => {
  button.addEventListener('click', () => {
    exclusiveButtons.forEach((item) => setButtonActive(item, false));
    setButtonActive(button, true);
    const target = button.dataset.exclusive;
    exclusiveContent.classList.toggle('hidden', target !== 'content');
    exclusiveUnderConstruction.classList.toggle(
      'hidden',
      !['account', 'subscription'].includes(target)
    );
    exclusiveSupport.classList.toggle('hidden', target !== 'support');
    exclusiveBack.classList.toggle('hidden', !['account', 'subscription'].includes(target));
    if (target === 'content') {
      exclusiveBack.classList.add('hidden');
    }
  });
});

exclusiveBack.addEventListener('click', () => {
  setButtonActive(exclusiveBack, true);
  setTimeout(() => {
    setButtonActive(exclusiveBack, false);
    exclusiveContent.classList.remove('hidden');
    exclusiveUnderConstruction.classList.add('hidden');
    exclusiveSupport.classList.add('hidden');
    exclusiveBack.classList.add('hidden');
  }, 150);
});

function attachMediaViewer(container) {
  container.addEventListener('click', (event) => {
    const target = event.target.closest('[data-media-id]');
    if (!target) return;
    const mediaType = target.dataset.mediaType;
    const src = target.dataset.mediaSrc;
    mediaViewerBody.innerHTML = '';
    if (mediaType === 'image') {
      const img = document.createElement('img');
      img.src = src;
      img.alt = 'Expanded image';
      mediaViewerBody.appendChild(img);
    } else {
      const video = document.createElement('video');
      video.src = src;
      video.controls = true;
      mediaViewerBody.appendChild(video);
      video.play();
    }
    mediaViewer.classList.remove('hidden');
  });
}

collapseViewer.addEventListener('click', () => {
  setButtonActive(collapseViewer, true);
  setTimeout(() => {
    setButtonActive(collapseViewer, false);
    mediaViewer.classList.add('hidden');
    mediaViewerBody.innerHTML = '';
  }, 150);
});

attachMediaViewer(imagesGrid);
attachMediaViewer(videosGrid);

function createObjectUrl(blob, targetSet) {
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  targetSet.add(url);
  return url;
}

function revokeUrls(set) {
  set.forEach((url) => URL.revokeObjectURL(url));
  set.clear();
}

function renderProfileBanner(profileBlob, bannerBlob) {
  revokeUrls(profileBannerUrls);
  const profileUrl = createObjectUrl(profileBlob, profileBannerUrls);
  const bannerUrl = createObjectUrl(bannerBlob, profileBannerUrls);
  if (profileUrl) {
    profileImage.src = profileUrl;
    profileImage.style.display = 'block';
    profilePlaceholder.classList.add('hidden');
  }
  if (bannerUrl) {
    bannerImage.src = bannerUrl;
    bannerImage.style.display = 'block';
    bannerPlaceholder.classList.add('hidden');
  }
}

function createMediaCard(entry, withActions) {
  const item = document.createElement('div');
  item.className = withActions ? 'library-item' : 'media-item';
  item.dataset.mediaId = entry.id;
  item.dataset.mediaType = entry.type;
  const media = entry.type === 'image' ? document.createElement('img') : document.createElement('video');
  const objectUrl = createObjectUrl(entry.blob, galleryUrls);
  media.src = objectUrl;
  if (entry.type === 'video') {
    media.controls = false;
  }
  item.dataset.mediaSrc = objectUrl;
  item.appendChild(media);

  if (withActions) {
    const actions = document.createElement('div');
    actions.className = 'library-item__actions';
    if (entry.type === 'video') {
      const playButton = document.createElement('button');
      playButton.className = 'button button--purple';
      playButton.textContent = 'Play';
      playButton.addEventListener('click', () => {
        setButtonActive(playButton, true);
        media.controls = true;
        media.play();
      });
      actions.appendChild(playButton);
    }
    const deleteButton = document.createElement('button');
    deleteButton.className = 'button button--purple';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', () => {
      setButtonActive(deleteButton, true);
      showDeleteConfirm(entry, () => setButtonActive(deleteButton, false));
    });
    actions.appendChild(deleteButton);
    item.appendChild(actions);
  }

  return item;
}

function showDeleteConfirm(entry, resetButton) {
  const dialog = document.createElement('div');
  dialog.className = 'confirm-dialog';
  dialog.innerHTML = `
    <strong>Are You Sure You Want To Delete This Content?</strong>
    <label><input type="checkbox" id="confirm-yes" /> Yes</label>
    <label><input type="checkbox" id="confirm-no" /> No</label>
  `;
  document.body.appendChild(dialog);
  const yes = dialog.querySelector('#confirm-yes');
  const no = dialog.querySelector('#confirm-no');

  function cleanup() {
    dialog.remove();
    resetButton?.();
  }

  yes.addEventListener('change', async () => {
    if (yes.checked) {
      await deleteUpload(entry.id);
      if (entry.category === 'profile' || entry.category === 'banner') {
        await setSetting(entry.category, null);
        renderProfileBanner(await getSetting('profile'), await getSetting('banner'));
      }
      await renderUploads();
      cleanup();
    }
  });

  no.addEventListener('change', () => {
    if (no.checked) {
      cleanup();
    }
  });
}

async function renderUploads() {
  revokeUrls(galleryUrls);
  const uploads = await getUploads();
  imagesGrid.innerHTML = '';
  videosGrid.innerHTML = '';
  adminLibrary.innerHTML = '';

  uploads.forEach((entry) => {
    const mediaCard = createMediaCard(entry, false);
    if (entry.category === 'images') {
      imagesGrid.appendChild(mediaCard);
    } else if (entry.category === 'videos') {
      videosGrid.appendChild(mediaCard);
    }

    const libraryCard = createMediaCard(entry, true);
    adminLibrary.appendChild(libraryCard);
  });
}

function setupUploadCards() {
  const cards = document.querySelectorAll('.upload-card');
  cards.forEach((card) => {
    const input = card.querySelector('input');
    input.addEventListener('change', () => {
      if (!input.files || input.files.length === 0) return;
      handleFiles(card.dataset.upload, Array.from(input.files), card);
      input.value = '';
    });
  });
}

function resetProgress(card) {
  const bar = card.querySelector('.progress-bar span');
  const text = card.querySelector('.progress-text');
  const timer = card.querySelector('.progress-timer');
  bar.style.width = '0%';
  text.textContent = '0%';
  text.style.color = 'var(--purple)';
  timer.textContent = '0s';
  return { bar, text, timer };
}

function updateProgress(bar, text, percent) {
  bar.style.width = `${percent}%`;
  text.textContent = `${percent}%`;
}

async function handleFiles(category, files, card) {
  const { bar, text, timer } = resetProgress(card);
  let seconds = 0;
  const interval = setInterval(() => {
    seconds += 1;
    timer.textContent = `${seconds}s`;
  }, 1000);

  const uploads = [];
  for (const file of files) {
    const id = `${category}-${crypto.randomUUID()}`;
    uploads.push({
      id,
      blob: file,
      type: file.type.startsWith('video') ? 'video' : 'image',
      category,
    });
  }

  let progress = 0;
  const step = Math.ceil(100 / uploads.length);
  for (const upload of uploads) {
    await addUpload(upload);
    progress = Math.min(100, progress + step);
    updateProgress(bar, text, progress);
  }

  if (category === 'profile' || category === 'banner') {
    const latest = uploads[uploads.length - 1];
    await setSetting(category, latest.blob);
    renderProfileBanner(await getSetting('profile'), await getSetting('banner'));
  }

  clearInterval(interval);
  text.textContent = 'Complete';
  text.style.color = 'var(--green)';
  await renderUploads();
}

function enforceWordLimit(textarea, maxWords) {
  textarea.addEventListener('input', () => {
    const words = textarea.value.trim().split(/\s+/).filter(Boolean);
    if (words.length > maxWords) {
      textarea.value = words.slice(0, maxWords).join(' ');
    }
  });
}

enforceWordLimit(document.getElementById('support-description'), 200);

supportForm.addEventListener('input', () => {
  const filled =
    supportForm.elements['support-name'].value.trim() &&
    supportForm.elements['support-email'].value.trim() &&
    supportForm.elements['support-description'].value.trim();
  supportSubmit.disabled = !filled;
});

supportForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  setButtonActive(supportSubmit, true);
  supportStatus.textContent = 'Sending...';
  try {
    const payload = {
      name: supportForm.elements['support-name'].value.trim(),
      email: supportForm.elements['support-email'].value.trim(),
      description: supportForm.elements['support-description'].value.trim(),
    };
    const response = await fetch('/api/support', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error('Failed to send message.');
    }
    supportStatus.textContent = 'Message sent successfully.';
    supportForm.reset();
    supportSubmit.disabled = true;
  } catch (error) {
    supportStatus.textContent = 'Unable to send message. Please try again later.';
  } finally {
    setButtonActive(supportSubmit, false);
  }
});

const ADMIN_HASH =
  '620ea9e1685335e43243b0e35a2e3fc1acaac2f2ed3c08356bae0a3b54e6ae10';

async function hashCode(value) {
  const data = new TextEncoder().encode(value);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

adminSubmit.addEventListener('click', async () => {
  setButtonActive(adminSubmit, true);
  const code = adminCode.value.trim();
  const hashed = await hashCode(code);
  if (hashed === ADMIN_HASH) {
    sessionStorage.setItem('adminUnlocked', 'true');
    adminLock.classList.add('hidden');
    adminContent.classList.remove('hidden');
    adminError.textContent = '';
  } else {
    adminError.textContent = 'Invalid code.';
  }
  setTimeout(() => setButtonActive(adminSubmit, false), 150);
});

function checkAdminUnlock() {
  if (sessionStorage.getItem('adminUnlocked') === 'true') {
    adminLock.classList.add('hidden');
    adminContent.classList.remove('hidden');
  }
}

async function init() {
  checkAdminUnlock();
  setupUploadCards();
  const profileUrl = await getSetting('profile');
  const bannerUrl = await getSetting('banner');
  renderProfileBanner(profileUrl, bannerUrl);
  await renderUploads();
}

init();
