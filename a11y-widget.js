// Shared accessibility widget — injects the toggle button/panel and wires up
// text size, high contrast, and stop-animations controls. Included on every page.
(function () {
  document.body.insertAdjacentHTML('beforeend',
    '<button type="button" class="a11y-toggle" id="a11y-toggle" aria-haspopup="true" aria-expanded="false" aria-controls="a11y-panel" aria-label="Accessibility options" title="Accessibility options">♿</button>' +
    '<div class="a11y-panel" id="a11y-panel" role="region" aria-label="Accessibility options" hidden>' +
      '<h2>Accessibility options</h2>' +
      '<button type="button" id="a11y-text-lg" aria-pressed="false">A+ Larger text</button>' +
      '<button type="button" id="a11y-text-xl" aria-pressed="false">A++ Largest text</button>' +
      '<button type="button" id="a11y-contrast" aria-pressed="false">High contrast</button>' +
      '<button type="button" id="a11y-stop-motion" aria-pressed="false">Stop animations</button>' +
      '<button type="button" id="a11y-reset">Reset all</button>' +
    '</div>'
  );

  var root = document.documentElement;
  var toggle = document.getElementById('a11y-toggle');
  var panel = document.getElementById('a11y-panel');
  var STORAGE_KEY = 'yolandagilad-a11y';
  var textButtons = {
    'a11y-text-lg': 'a11y-text-lg',
    'a11y-text-xl': 'a11y-text-xl'
  };
  var toggleIds = ['a11y-contrast', 'a11y-stop-motion'];

  function loadState() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function applyState(state) {
    root.classList.remove('a11y-text-lg', 'a11y-text-xl');
    if (state.textSize) root.classList.add(state.textSize);
    root.classList.toggle('a11y-contrast', !!state.contrast);
    root.classList.toggle('a11y-stop-motion', !!state.stopMotion);

    Object.keys(textButtons).forEach(function (id) {
      var btn = document.getElementById(id);
      btn.setAttribute('aria-pressed', state.textSize === id ? 'true' : 'false');
    });
    document.getElementById('a11y-contrast').setAttribute('aria-pressed', state.contrast ? 'true' : 'false');
    document.getElementById('a11y-stop-motion').setAttribute('aria-pressed', state.stopMotion ? 'true' : 'false');
  }

  var state = loadState();
  applyState(state);

  toggle.addEventListener('click', function () {
    var isHidden = panel.hasAttribute('hidden');
    if (isHidden) {
      panel.removeAttribute('hidden');
    } else {
      panel.setAttribute('hidden', '');
    }
    toggle.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
  });

  Object.keys(textButtons).forEach(function (id) {
    document.getElementById(id).addEventListener('click', function () {
      state.textSize = state.textSize === id ? null : id;
      saveState(state);
      applyState(state);
    });
  });

  toggleIds.forEach(function (id) {
    document.getElementById(id).addEventListener('click', function () {
      var key = id === 'a11y-contrast' ? 'contrast' : 'stopMotion';
      state[key] = !state[key];
      saveState(state);
      applyState(state);
    });
  });

  document.getElementById('a11y-reset').addEventListener('click', function () {
    state = {};
    saveState(state);
    applyState(state);
  });

  document.addEventListener('click', function (e) {
    if (!panel.contains(e.target) && e.target !== toggle && !panel.hasAttribute('hidden')) {
      panel.setAttribute('hidden', '');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hasAttribute('hidden')) {
      panel.setAttribute('hidden', '');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    }
  });
})();
