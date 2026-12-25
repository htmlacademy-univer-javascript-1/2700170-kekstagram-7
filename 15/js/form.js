import noUiSlider from '../node_modules/nouislider/dist/nouislider.mjs';
import { sendData } from './api.js';

const uploadForm = document.querySelector('.img-upload__form');
const uploadInput = uploadForm.querySelector('.img-upload__input');
const uploadOverlay = uploadForm.querySelector('.img-upload__overlay');
const cancelButton = uploadForm.querySelector('.img-upload__cancel');
const submitButton = uploadForm.querySelector('.img-upload__submit');
const successTemplate = document.querySelector('#success');
const errorTemplate = document.querySelector('#error');
const body = document.body;
const hashtagsInput = uploadForm.querySelector('.text__hashtags');
const descriptionInput = uploadForm.querySelector('.text__description');
const scaleSmallerButton = uploadForm.querySelector('.scale__control--smaller');
const scaleBiggerButton = uploadForm.querySelector('.scale__control--bigger');
const scaleValueInput = uploadForm.querySelector('.scale__control--value');
const previewImage = uploadForm.querySelector('.img-upload__preview img');
const DEFAULT_PREVIEW_IMAGE = previewImage.src;
let previewImageUrl = null;
const effectsList = uploadForm.querySelector('.effects__list');
const effectLevel = uploadForm.querySelector('.effect-level');
const effectLevelValue = uploadForm.querySelector('.effect-level__value');
const effectLevelSlider = uploadForm.querySelector('.effect-level__slider');

const EFFECTS = {
  none: {
    style: 'none',
    min: 0,
    max: 1,
    step: 0.1
  },
  chrome: {
    style: 'grayscale',
    min: 0,
    max: 1,
    step: 0.1
  },
  sepia: {
    style: 'sepia',
    min: 0,
    max: 1,
    step: 0.1
  },
  marvin: {
    style: 'invert',
    min: 0,
    max: 100,
    step: 1,
    unit: '%'
  },
  phobos: {
    style: 'blur',
    min: 0,
    max: 3,
    step: 0.1,
    unit: 'px'
  },
  heat: {
    style: 'brightness',
    min: 1,
    max: 3,
    step: 0.1
  }
};

noUiSlider.create(effectLevelSlider, {
  range: {
    min: 0,
    max: 1
  },
  start: 1,
  step: 0.1,
  connect: 'lower'
});

const applyEffect = () => {
  const selectedEffect = uploadForm.querySelector('.effects__radio:checked').value;
  const effect = EFFECTS[selectedEffect];

  if (selectedEffect === 'none') {
    previewImage.style.filter = 'none';
    effectLevel.classList.add('hidden');
    effectLevelValue.value = '';
    return;
  }

  effectLevel.classList.remove('hidden');

  const value = effect.max;
  effectLevelValue.value = value;
  previewImage.style.filter = `${effect.style}(${value}${effect.unit || ''})`;

  effectLevelSlider.noUiSlider.updateOptions({
    range: {
      min: effect.min,
      max: effect.max
    },
    step: effect.step
  });

  effectLevelSlider.noUiSlider.set(effect.max);
};

effectLevelSlider.noUiSlider.on('update', (values, handle) => {
  const selectedEffect = uploadForm.querySelector('.effects__radio:checked').value;

  if (selectedEffect === 'none') {
    return;
  }

  const effect = EFFECTS[selectedEffect];
  const value = Number(values[handle]);

  effectLevelValue.value = value;
  previewImage.style.filter = `${effect.style}(${value}${effect.unit || ''})`;
});

const SCALE_STEP = 25;
const MIN_SCALE = 25;
const MAX_SCALE = 100;

let currentScale = parseInt(scaleValueInput.value, 10);

const updateScale = () => {
  scaleValueInput.value = `${currentScale}%`;
  previewImage.style.transform = `scale(${currentScale / 100})`;
};

const onScaleSmallerButtonClick = () => {
  currentScale = Math.max(MIN_SCALE, currentScale - SCALE_STEP);
  updateScale();
};

const onScaleBiggerButtonClick = () => {
  currentScale = Math.min(MAX_SCALE, currentScale + SCALE_STEP);
  updateScale();
};

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorClass: 'has-danger',
  successClass: 'has-success',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextTag: 'div',
  errorTextClass: 'pristine-error'
});

const isValidHashtag = (value) => {
  if (value.trim() === '') {
    return true;
  }

  const hashtags = value.trim().split(/\s+/);
  const hashtagPattern = /^#[a-zа-яё0-9]{1,19}$/i;

  return hashtags.every((hashtag) => hashtagPattern.test(hashtag));
};

pristine.addValidator(
  hashtagsInput,
  isValidHashtag,
  'Хэштег должен начинаться с # и содержать только буквы и цифры. Максимум 20 символов.'
);

const hasValidHashtagCount = (value) => {
  const hashtags = value.trim().split(/\s+/).filter(Boolean);

  return hashtags.length <= 5;
};

pristine.addValidator(
  hashtagsInput,
  hasValidHashtagCount,
  'Нельзя указывать больше пяти хэштегов.'
);

const hasUniqueHashtags = (value) => {
  const hashtags = value.trim().toLowerCase().split(/\s+/).filter(Boolean);

  return new Set(hashtags).size === hashtags.length;
};

pristine.addValidator(
  hashtagsInput,
  hasUniqueHashtags,
  'Один и тот же хэштег нельзя использовать дважды.'
);

const isValidDescription = (value) => value.length <= 140;

pristine.addValidator(
  descriptionInput,
  isValidDescription,
  'Комментарий не должен быть длиннее 140 символов.'
);

function closeUploadForm() {
  uploadOverlay.classList.add('hidden');
  body.classList.remove('modal-open');
  uploadForm.reset();
  if (previewImageUrl) {
    URL.revokeObjectURL(previewImageUrl);
    previewImageUrl = null;
  }

  previewImage.src = DEFAULT_PREVIEW_IMAGE;

  currentScale = 100;
  updateScale();

  previewImage.style.filter = 'none';
  effectLevel.classList.add('hidden');
  effectLevelSlider.noUiSlider.set(1);
  effectLevelValue.value = '';

  pristine.reset();

  document.removeEventListener('keydown', onDocumentKeydown);
}

function blockSubmitButton() {
  submitButton.disabled = true;
  submitButton.textContent = 'Отправляю...';
}

function unblockSubmitButton() {
  submitButton.disabled = false;
  submitButton.textContent = 'Опубликовать';
}

function showMessage(template) {
  const messageElement = template.content.cloneNode(true);
  const message = messageElement.querySelector('section');
  const messageInner = message.querySelector('div');
  const messageButton = message.querySelector('button');

  const closeMessage = () => {
    message.remove();
    document.removeEventListener('keydown', onMessageKeydown);
  };

  function onMessageKeydown(evt) {
    if (evt.key === 'Escape') {
      closeMessage();
    }
  }

  messageButton.addEventListener('click', closeMessage);

  message.addEventListener('click', (evt) => {
    if (!messageInner.contains(evt.target)) {
      closeMessage();
    }
  });

  document.addEventListener('keydown', onMessageKeydown);
  document.body.append(message);
}

function onDocumentKeydown(evt) {
  if (evt.key === 'Escape' && !document.querySelector('.error, .success')) {
    closeUploadForm();
  }
}

function openUploadForm() {
  uploadOverlay.classList.remove('hidden');
  body.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);
}

function onFileInputChange() {
  const file = uploadInput.files[0];

  if (file) {
    if (previewImageUrl) {
      URL.revokeObjectURL(previewImageUrl);
    }

    previewImageUrl = URL.createObjectURL(file);
    previewImage.src = previewImageUrl;

    openUploadForm();
  }
}

function onCancelButtonClick() {
  closeUploadForm();
}

uploadInput.addEventListener('change', onFileInputChange);
cancelButton.addEventListener('click', onCancelButtonClick);
scaleSmallerButton.addEventListener('click', onScaleSmallerButtonClick);
scaleBiggerButton.addEventListener('click', onScaleBiggerButtonClick);
effectsList.addEventListener('change', applyEffect);

hashtagsInput.addEventListener('keydown', (evt) => {
  evt.stopPropagation();
});

descriptionInput.addEventListener('keydown', (evt) => {
  evt.stopPropagation();
});

uploadForm.addEventListener('submit', (evt) => {
  evt.preventDefault();

  const isValid = pristine.validate();

  if (!isValid) {
    return;
  }

  blockSubmitButton();

  sendData(new FormData(uploadForm))
    .then(() => {
      closeUploadForm();
      showMessage(successTemplate);
    })
    .catch(() => {
      showMessage(errorTemplate);
    })
    .finally(() => {
      unblockSubmitButton();
    });
});


