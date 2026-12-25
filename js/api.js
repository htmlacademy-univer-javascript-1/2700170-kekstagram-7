const GET_DATA_URL = 'https://29.javascript.htmlacademy.pro/kekstagram/data';
const SEND_DATA_URL = 'https://29.javascript.htmlacademy.pro/kekstagram';

const getData = () => fetch(GET_DATA_URL)
  .then((response) => {
    if (!response.ok) {
      throw new Error('Не удалось загрузить фотографии');
    }

    return response.json();
  });

const sendData = (body) => fetch(SEND_DATA_URL, {
  method: 'POST',
  body
})
  .then((response) => {
    if (!response.ok) {
      throw new Error('Не удалось отправить фотографию');
    }

    return response;
  });

export { getData, sendData };
