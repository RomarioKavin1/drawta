import { changeWorld, readWorld, resetWorld } from './mock-server';

const frame = document.querySelector('iframe')!;
const reload = (): void => frame.contentWindow?.location.reload();

for (const name of ['loggedOut', 'offline', 'crowd', 'closed'] as const) {
  const box = document.querySelector<HTMLInputElement>(`#${name}`)!;
  box.checked = readWorld()[name];
  box.addEventListener('change', () => {
    changeWorld({ [name]: box.checked });
    // Offline stays on the current screen, so a failed lock can be tried.
    if (name !== 'offline') reload();
  });
}
document.querySelector('#reset')!.addEventListener('click', () => {
  resetWorld();
  location.reload();
});
document.querySelector('#reload')!.addEventListener('click', reload);
document.querySelector<HTMLSelectElement>('#width')!.addEventListener('change', (e) => {
  if (e.target instanceof HTMLSelectElement) frame.style.width = e.target.value;
});
