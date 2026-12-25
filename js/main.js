import { renderPictures } from './pictures.js';
import { getData } from './api.js';
import { initFilters } from './filters.js';
import './form.js';

getData()
  .then((photos) => {
    renderPictures(photos);
    initFilters(photos);
  })
  .catch(() => {
    const errorMessage = document.createElement('div');
    errorMessage.classList.add('data-error');
    errorMessage.textContent = 'Не удалось загрузить фотографии. Попробуйте обновить страницу.';
    document.body.append(errorMessage);
  });
