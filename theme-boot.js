// Synchrones Theme-Boot vor dem ersten Paint (kein Inline-Skript -> CSP script-src 'self')
try {
  var q = new URLSearchParams(location.search).get('theme');
  var t = (q === 'pastel' || q === 'night') ? q : (localStorage.getItem('gs-theme') || 'pastel');
  document.documentElement.dataset.theme = t;
  var cs = document.querySelector('meta[name="color-scheme"]');
  var tc = document.querySelector('meta[name="theme-color"]');
  if (cs) cs.content = t === 'pastel' ? 'light' : 'dark';
  if (tc) tc.content = t === 'pastel' ? '#f8f7ff' : '#0a1929';
} catch (e) {
  document.documentElement.dataset.theme = 'pastel';
}
