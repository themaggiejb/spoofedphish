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

let endingStarted = false;

// Call this right after XP changes.
// before = XP before the change, after = XP now.
function checkEnding(before, after) {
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
