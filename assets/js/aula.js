/* Comportamiento del aula: resolución de enlaces externos y autoevaluaciones. */
(function () {
  "use strict";
  const cfg = window.AULA_CONFIG || {};
  const isValidUrl = (v) => typeof v === "string" && /^https:\/\/\S+$/.test(v.trim());
  const isValidEmail = (v) => typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

  function markPending(el) {
    el.classList.add("is-pending");
    el.setAttribute("aria-disabled", "true");
    el.removeAttribute("href");
    el.textContent += " (enlace pendiente)";
    console.warn("[aula] Enlace sin configurar en assets/js/config.js:", el.dataset.configLink || el.dataset.configMailto);
  }

  document.querySelectorAll("[data-config-link]").forEach((el) => {
    const url = cfg[el.dataset.configLink];
    if (isValidUrl(url)) el.href = url.trim(); else markPending(el);
  });

  document.querySelectorAll("[data-config-mailto]").forEach((el) => {
    const mail = cfg[el.dataset.configMailto];
    if (isValidEmail(mail)) el.href = "mailto:" + mail.trim() + "?subject=" + encodeURIComponent("[Glastonbury] ");
    else markPending(el);
  });

  document.querySelectorAll("[data-config-text]").forEach((el) => {
    const value = cfg[el.dataset.configText];
    el.textContent = value && String(value).trim() ? String(value).trim() : "(pendiente de configurar)";
  });

  // ---------- Autoevaluaciones ----------
  document.querySelectorAll("form.quiz").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const questions = form.querySelectorAll("fieldset.q");
      let correct = 0, answered = 0;
      questions.forEach((fs) => {
        const chosen = fs.querySelector("input:checked");
        const fb = fs.querySelector(".fb");
        fb.className = "fb";
        if (!chosen) { fb.textContent = "Selecciona una respuesta."; return; }
        answered++;
        const ok = chosen.value === fs.dataset.correct;
        if (ok) correct++;
        fb.classList.add(ok ? "ok" : "bad");
        fb.textContent = (ok ? "Correcto. " : "Incorrecto. ") + fs.dataset.feedback;
      });
      const score = form.querySelector(".score");
      score.textContent = answered < questions.length
        ? `Te faltan ${questions.length - answered} pregunta(s) por responder.`
        : `Resultado: ${correct} de ${questions.length} respuestas correctas.`;
    });
  });
})();
