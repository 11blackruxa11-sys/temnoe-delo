import { cases, licenseLink, photoCredit, progressKey } from './field-cases.js';

const cards = document.querySelectorAll('#cityCatalogGrid [data-city]');
function applyProgress() {
  for (const card of cards) {
    const link = card.querySelector('.city-catalog-action');
    try {
      const state = JSON.parse(localStorage.getItem(progressKey(card.dataset.city)));
      const label = state?.done ? 'Открыть протокол' : state?.anchor ? 'Продолжить дело' : 'Открыть дело';
      link.textContent = label;
      link.setAttribute('aria-label', label + ' · ' + cases[card.dataset.city].city);
    } catch {
      // The archive remains playable with local storage disabled.
    }
  }
}
applyProgress();
window.addEventListener('pageshow', applyProgress);

const details = document.createElement('details');
details.className = 'city-catalog-credits';
const heading = document.createElement('summary');
heading.textContent = 'Источники фотографий для осмотра';
const list = document.createElement('ul');
for (const entry of Object.values(cases)) {
  const item = document.createElement('li');
  const source = document.createElement('a');
  source.href = photoCredit(entry);
  source.textContent = entry.place;
  const license = document.createElement('a');
  license.href = licenseLink(entry.license);
  license.textContent = entry.license;
  item.append(source, ' · ' + entry.author + ' · ', license);
  list.append(item);
}
const edits = document.createElement('p');
edits.textContent = 'Фотографии в заданиях осмотра взяты с Wikimedia Commons. Обложки и игровые локации представляют собой фотореконструкции.';
details.append(heading, list, edits);
document.querySelector('.city-catalog-end')?.append(details);
