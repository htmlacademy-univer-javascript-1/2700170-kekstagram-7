const uploadForm = document.querySelector('.img-upload__form');
const uploadInput = uploadForm.querySelector('.img-upload__input');
const uploadOverlay = uploadForm.querySelector('.img-upload__overlay');
const cancelButton = uploadForm.querySelector('.img-upload__cancel');
const body = document.body;
const hashtagsInput = uploadForm.querySelector('.text__hashtags');
const descriptionInput = uploadForm.querySelector('.text__description');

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
  document.removeEventListener('keydown', onDocumentKeydown);
}

function onDocumentKeydown(evt) {
  if (evt.key === 'Escape') {
    closeUploadForm();
  }
}

function openUploadForm() {
  uploadOverlay.classList.remove('hidden');
  body.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);
}

function onCancelButtonClick() {
  closeUploadForm();
}

uploadInput.addEventListener('change', openUploadForm);
cancelButton.addEventListener('click', onCancelButtonClick);

hashtagsInput.addEventListener('keydown', (evt) => {
  evt.stopPropagation();
});

descriptionInput.addEventListener('keydown', (evt) => {
  evt.stopPropagation();
});

uploadForm.addEventListener('submit', (evt) => {
  const isValid = pristine.validate();

  if (!isValid) {
    evt.preventDefault();
  }
});


