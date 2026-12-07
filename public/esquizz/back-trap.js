/* No passo 23, o Voltar não desfaz o quiz. Antes da oferta abrir, o lead
   permanece no passo 23. Depois que a oferta abre, o Voltar vai para
   /backredirect. */
(function () {
  var leaving = false;
  var holding = false;
  var wasOnE23 = false;

  function isLast() {
    if (/^\/quiz\/e23\/?$/.test(location.pathname || "")) return true;
    return !!(
      document.documentElement &&
      document.documentElement.getAttribute("data-vireon-step") === "23" &&
      /\/quiz(?:\/|$)/.test(location.pathname || "")
    );
  }

  function pitchOpen() {
    if (document.querySelector("[data-testid='sales-root']")) return true;
    var cookie = document.cookie || "";
    return cookie.split(";").some(function (part) {
      return part.trim() === "vireon_pitch=1";
    });
  }

  function guarded() {
    return !!(history.state && history.state.vireonBack === 1);
  }

  function hold() {
    try {
      history.pushState({ vireonBack: 1 }, "", location.pathname + location.search + location.hash);
    } catch (e) {}
  }

  function ensureGuard() {
    if (leaving || !isLast()) return;
    wasOnE23 = true;
    if (pitchOpen()) return;
    if (guarded()) return;
    hold();
  }

  function leave() {
    if (leaving) return;
    leaving = true;
    try { sessionStorage.setItem("vireon_backredirect", "1"); } catch (e) {}
    try { sessionStorage.setItem("vireon_quiz_base", "/quiz"); } catch (e2) {}
    location.href = "/backredirect" + (location.search || "") + (location.hash || "");
  }

  function reholdDeferred() {
    if (holding) return;
    holding = true;
    setTimeout(function () {
      holding = false;
      if (leaving || !isLast()) return;
      if (pitchOpen()) {
        leave();
        return;
      }
      ensureGuard();
    }, 0);
  }

  function onBack() {
    if (leaving) return;
    if (!isLast()) {
      if (wasOnE23 && !pitchOpen()) {
        try { history.forward(); } catch (e) {}
        setTimeout(ensureGuard, 50);
      }
      return;
    }
    if (pitchOpen()) {
      leave();
      return;
    }
    reholdDeferred();
  }

  window.addEventListener("popstate", onBack);
  window.addEventListener("pageshow", function () {
    leaving = false;
    ensureGuard();
  });
  window.addEventListener("vireon:quiz_step", function (event) {
    if (event.detail && event.detail.quiz_step === 23) {
      ensureGuard();
    } else if (event.detail && typeof event.detail.quiz_step === "number") {
      wasOnE23 = false;
    }
  });
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) ensureGuard();
  });

  ensureGuard();
  setTimeout(ensureGuard, 0);
  setTimeout(ensureGuard, 200);
  setTimeout(ensureGuard, 600);
  setInterval(function () {
    if (isLast()) ensureGuard();
  }, 300);
})();
