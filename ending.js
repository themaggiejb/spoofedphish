// ending.js
// Shared rules for the good and bad endings.
// Add <script src="ending.js"></script> to every page BEFORE that page's own <script>.

const WIN_XP = 100;          // reaching this much XP gives the good ending
const ENDING_DELAY = 2500;  // ms to let the happy/sad animation play before redirecting
const ENDING_PAGES = { good: 'good_ending.html', bad: 'bad_ending.html' };

// Once the game is over, every page sends the player to their ending until they reset
(function () {
  let ending = null;
  try {
    ending = localStorage.getItem('ending');
  } catch (e) {}
  if (ending && ENDING_PAGES[ending]) {
    location.replace(ENDING_PAGES[ending]);
  }
})();

// ---------- Sounds ----------
// Put these .wav files in the same folder as the pages.
const SOUNDS = {
  click: 'click.wav',
  gain: 'xp_gain.wav',
  lost: 'xp_lost.wav',
  happy: 'nice.wav',  // plays with the happy animation
  sad: 'stop.wav'     // plays with the sad animation
};

// Start loading the files right away so they play without a delay
Object.keys(SOUNDS).forEach(function (name) {
  new Audio(SOUNDS[name]);
});

function playSound(name) {
  const audio = new Audio(SOUNDS[name]); // a new Audio each time lets sounds overlap
  audio.play().catch(function () {});
}

// Click sound for every button and link on the page
document.addEventListener('click', function (e) {
  const el = e.target.closest('button, a');
  if (!el) return;

  playSound('click');

  // Give the click sound a moment to play before following a link
  if (el.tagName === 'A' && el.href) {
    e.preventDefault();
    setTimeout(function () {
      location.href = el.href;
    }, 200);
  }
});

document.addEventListener('DOMContentLoaded', function () {
  // Play a sound with every happy/sad animation (pages that have a playOnce function)
  if (typeof playOnce === 'function') {
    const originalPlayOnce = playOnce;
    window.playOnce = function (src) {
      if (src.indexOf('happy_animation') !== -1) {
        playSound('happy');
      } else if (src.indexOf('sad_animation') !== -1) {
        playSound('sad');
      }
      originalPlayOnce(src);
    };
  }

  // Background music: if the browser blocks autoplay, start it on the first click, key press or tap
  document.querySelectorAll('audio[autoplay]').forEach(function (audio) {
    audio.play().catch(function () {
      const events = ['click', 'keydown', 'touchstart'];
      function start() {
        audio.play().catch(function () {});
        events.forEach(function (type) {
          document.removeEventListener(type, start);
        });
      }
      events.forEach(function (type) {
        document.addEventListener(type, start);
      });
    });
  });
});

let endingStarted = false;

// Call this right after XP changes.
// before = XP before the change, after = XP now.
function checkEnding(before, after) {
  // This runs on every XP change, so it also plays the XP sounds
  if (after > before) {
    playSound('gain');
  } else if (after < before) {
    playSound('lost');
  }

  if (endingStarted) return;

  let ending = null;
  if (after >= WIN_XP) {
    ending = 'good';
  } else if (after <= 0 && before > 0) {
    // XP starts at 0, so the bad ending only happens when XP falls to 0 after being above it
    ending = 'bad';
  }
  if (!ending) return;

  endingStarted = true;
  try {
    localStorage.setItem('ending', ending);
  } catch (e) {}

  setTimeout(function () {
    location.href = ENDING_PAGES[ending];
  }, ENDING_DELAY);
}
