(() => {
  const notify =
    window.siteNotification?.show || window.siteNotify || (() => {});

  document.body.addEventListener("click", (event) => {
    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    const copiavel = target.closest(".copiavel, code");

    if (!copiavel) {
      return;
    }

    const texto = copiavel.matches("code")
      ? copiavel.textContent
      : (copiavel.querySelector("code")?.textContent ?? copiavel.textContent);

    navigator.clipboard
      .writeText(texto.trim())
      .then(() => notify("Copiado! ദ്ദി(˶>⩊<˵)"))
      .catch(() => notify("Erro ao copiar. (ᗒᗣᗕ)՞", true));
  });
})();
