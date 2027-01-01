/* Boot: load data, gate (PIN, first launch, 4 AM Mode), route, offline support. */
(function(){
  S.load();
  UI.needNight = S.isNight();
  var NIGHT_OK = ['night', 'calm/sigh/night', 'sos', 'game', 'heavy'];
  UI.gate = function(parts){
    var p = parts.join('/');
    if (S.d.pin && !UI.unlocked) return 'lock';
    if (!S.d.onboarded) return 'onboard';
    if (UI.needNight && NIGHT_OK.indexOf(p) < 0) return 'night';
    return null;
  };
  var last = UI.path();
  window.addEventListener('hashchange', function(){
    var p = UI.path(), a = last.split('/')[0], b = p.split('/')[0], keep = (a === 'sos' && b === 'game') || (a === 'game' && b === 'sos');
    if (!keep && p !== last) UI.flow = {}; last = p; UI.render();
  });
  var hiddenAt = 0;
  document.addEventListener('visibilitychange', function(){
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (!hiddenAt) return; var away = Date.now() - hiddenAt, again = false; hiddenAt = 0;
    if (S.d.pin && away > 6e4) { UI.unlocked = false; again = true; }
    if (away > 10 * 6e4 && S.isNight() && !UI.needNight) { UI.needNight = true; again = true; }
    if (S.isLow() !== (document.body.dataset.theme === 'low') && UI.path() === 'today') again = true;
    if (window.P) P.health();
    if (again) { UI.capture(); UI.render(); }
  });
  UI.render();
  if (window.P && P.standalone() && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function(){});
  if (window.P) setTimeout(P.health, 1500);
  if (!S.d.pin) RW.check();
  /* When a new version takes over, reload once if nothing is in progress. */
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', function(){
    if (UI.updating) return; UI.updating = true;
    if (['today', 'calm', 'social', 'unlearn', 'reset', 'profile', 'badges'].indexOf(UI.path()) > -1 && !document.querySelector('.sheet')) location.reload();
    else UI.toast('Aura updated. Reopen it to see what\'s new.');
  });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(function(){});
})();
