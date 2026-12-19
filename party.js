const games = [
  ['chickens','Chicken Dodger','A wall of chickens is coming down the pier. Jump, find a gap or give your friend a little nudge into the lake.','A wall of chickens closes in on the players at the end of a pier.'],
  ['fight','Color Fight','Every tile you step on turns your color. Steal a friend’s tile to take five points from them and add five to your score.','Players turn the keys of a toy keyboard into trails of pink, yellow, green and blue.'],
  ['hill','King of the Hill','Hold the gold summit to keep your clock running. A well-timed slap sends a challenger tumbling back down.','Six plush rivals scramble up the terraces of a toy castle.'],
  ['fishing','Fishing','Cast your line and reel in a fish. Now get it to a box on shore before someone knocks it out of your hands.','A raccoon in a top hat carries a fish along a lantern-lit pier.'],
  ['soccer','Soccer','Pick a side and chase the ball. When you see an opening, give it a slap and put one past the keeper.','Players crowd the goal as a giant soccer ball bounces off a green player’s head.'],
  ['asteroids','Asteroids','Break up the biggest rocks for points. Dodge the pieces before they come flying back at you.','A raccoon pilots a little blue ship through a cloud of asteroids.'],
  ['race','Race','Three laps, four gates and a pack of tiny riders. Follow the arrows and take the inside line.','Two plush riders on toy horses race past striped market stalls.']
];
const get = id => document.getElementById(id);
const gallery = get('gallery');
const opener = get('open-shot');
const remaining = new Set(games.keys());
let current = 0;
const choices = games.map(([file, name], index) => {
  const button = document.createElement('button');
  button.setAttribute('aria-label', name);
  const image = new Image(1120, 630);
  image.alt = '';
  image.loading = 'lazy';
  image.src = 'media/'+file+'.webp';
  button.append(image);
  button.addEventListener('click', () => draw(index));
  get('thumbs').append(button);
  return button;
});
function draw(index) {
  current = (index + games.length) % games.length;
  remaining.delete(current);
  const [file, name, rule, description] = games[current];
  opener.href = 'media/'+file+'.webp';
  opener.setAttribute('aria-label', 'Enlarge '+name+' screenshot');
  get('shot').src = opener.href;
  get('shot').alt = description;
  get('name').textContent = name;
  get('rule').textContent = rule;
  get('counter').textContent = 'Featured game '+(current+1)+' of '+games.length;
  choices.forEach((b, i) => b.setAttribute('aria-pressed', String(i === current)));
  if (gallery.open) showScreenshot();
}
function stir() {
  // Like the game's bowl, put the marbles back only after the last draw.
  if (!remaining.size) {
    for (const i of games.keys()) remaining.add(i);
  }
  const options = [...remaining].filter(i => i !== current);
  draw(options[Math.floor(Math.random() * options.length)]);
}
function showScreenshot() {
  get('enlarged').src = opener.href;
  get('enlarged').alt = get('shot').alt;
  get('slide-title').textContent = games[current][1];
  get('position').textContent = (current+1)+' / '+games.length;
}
draw(0);
document.querySelector('.picker').hidden = false;
document.querySelector('.back').addEventListener('click', () => draw(current - 1));
document.querySelector('.next').addEventListener('click', () => draw(current + 1));
document.querySelector('.shuffle').addEventListener('click', stir);
document.querySelectorAll('.status').forEach(link => link.addEventListener('click', () => {
  get('release').open = true;
}));
opener.addEventListener('click', event => {
  if (!gallery.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  showScreenshot();
  gallery.showModal();
});
gallery.querySelector('.previous').addEventListener('click', () => draw(current - 1));
gallery.querySelector('.forward').addEventListener('click', () => draw(current + 1));
for (const region of [gallery, get('games')]) {
  region.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    draw(current + (event.key === 'ArrowRight' ? 1 : -1));
    if (get('thumbs').contains(event.target)) choices[current].focus({preventScroll:true});
  });
}
let touch;
get('enlarged').addEventListener('touchstart', event => {
  touch = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
get('enlarged').addEventListener('touchend', event => {
  if (!touch) return;
  const dx = event.changedTouches[0].clientX - touch.clientX;
  const dy = event.changedTouches[0].clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) > Math.max(45, Math.abs(dy)*1.5)) draw(current + (dx < 0 ? 1 : -1));
});
const cinema = get('cinema');
const film = cinema.querySelector('video');
get('watch').addEventListener('click', event => {
  if (!cinema.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  cinema.showModal();
  film.play().catch(() => { /* Native controls allow playback if autoplay was declined. */ });
});
for (const dialog of [gallery, cinema]) {
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close();
  });
}
cinema.addEventListener('close', () => {
  film.pause();
  film.currentTime = 0;
  cinema.querySelector('details').open = false;
  get('watch').focus({ preventScroll: true });
});
