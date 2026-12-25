import { renderPictures } from './pictures.js';

const filtersContainer = document.querySelector('.img-filters');
const filtersForm = filtersContainer.querySelector('.img-filters__form');
const filterButtons = filtersForm.querySelectorAll('.img-filters__button');

const RANDOM_PHOTOS_COUNT = 10;
const RERENDER_DELAY = 500;

const getRandomPhotos = (photos) => {
  const shuffledPhotos = [...photos];

  for (let i = shuffledPhotos.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledPhotos[i], shuffledPhotos[j]] = [shuffledPhotos[j], shuffledPhotos[i]];
  }

  return shuffledPhotos.slice(0, RANDOM_PHOTOS_COUNT);
};

const getDiscussedPhotos = (photos) => [...photos].sort(
  (photoA, photoB) => photoB.comments.length - photoA.comments.length
);

const debounce = (callback, timeoutDelay) => {
  let timeoutId;

  return (...rest) => {
    clearTimeout(timeoutId);

    timeoutId = setTimeout(() => callback(...rest), timeoutDelay);
  };
};

const renderFilteredPictures = (photos) => {
  const picturesContainer = document.querySelector('.pictures');
  picturesContainer.querySelectorAll('.picture').forEach((picture) => picture.remove());

  const activeFilter = filtersForm.querySelector('.img-filters__button--active');

  let filteredPhotos = photos;

  if (activeFilter.id === 'filter-random') {
    filteredPhotos = getRandomPhotos(photos);
  }

  if (activeFilter.id === 'filter-discussed') {
    filteredPhotos = getDiscussedPhotos(photos);
  }

  renderPictures(filteredPhotos);
};

const initFilters = (photos) => {
  filtersContainer.classList.remove('img-filters--inactive');

  filtersForm.addEventListener('click', debounce((evt) => {
    const clickedButton = evt.target.closest('.img-filters__button');

    if (!clickedButton) {
      return;
    }

    filterButtons.forEach((button) => {
      button.classList.remove('img-filters__button--active');
    });

    clickedButton.classList.add('img-filters__button--active');

    renderFilteredPictures(photos);
  }, RERENDER_DELAY));
};

export { initFilters };
