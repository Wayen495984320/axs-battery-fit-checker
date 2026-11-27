(() => {
  const root = document.getElementById('alltoo-axs-fit-checker');
  if (!root || root.dataset.enhanced) return;
  const controls = root.querySelector('[data-fit-controls]');
  const input = root.querySelector('[data-fit-input]');
  const count = root.querySelector('[data-fit-count]');
  const reset = root.querySelector('[data-fit-reset]');
  const rows = Array.from(root.querySelectorAll('[data-fit-row]'));
  const normalize = value => value.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const items = rows.map(row => ({
    row,
    words: row.getAttribute('data-fit-row').split('|').map(normalize),
  }));

  function showMatches() {
    const query = input.value.trim();
    const key = normalize(query);
    let visible = 0;
    for (const { row, words } of items) {
      const show = !query || (key && words.some(word => word.includes(key)));
      row.hidden = !show;
      if (show) visible += 1;
    }
    count.textContent = visible
      ? visible + (visible === 1 ? ' result' : ' results')
      : 'No model found. Check the model ID or report your setup. Fit remains unknown.';
  }

  input.addEventListener('input', showMatches);
  reset.addEventListener('click', () => {
    input.value = '';
    showMatches();
    input.focus();
  });
  showMatches();
  controls.hidden = false;
  root.dataset.enhanced = 'true';
})();
