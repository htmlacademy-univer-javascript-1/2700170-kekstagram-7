import { photos } from './data.js';

const picturesContainer = document.querySelector('.pictures');
const pictureTemplate = document.querySelector('#picture');

const renderPicture = (photo) => {
  const pictureElement = pictureTemplate.content
    .querySelector('.picture')
    .cloneNode(true);

  const image = pictureElement.querySelector('.picture__img');
  image.src = photo.url;
  image.alt = photo.description;

  pictureElement.querySelector('.picture__likes').textContent = photo.likes;
  pictureElement.querySelector('.picture__comments').textContent = photo.comments.length;

  return pictureElement;
};

const renderPictures = () => {
  const fragment = document.createDocumentFragment();

  photos.forEach((photo) => {
    fragment.append(renderPicture(photo));
  });

  picturesContainer.append(fragment);
};

renderPictures();
