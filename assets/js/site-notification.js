(() => {
  const HIDE_DELAY = 2000;
  let notificationElement = null;
  let hideTimer = null;

  function ensureNotification() {
    if (notificationElement) {
      return notificationElement;
    }

    notificationElement = document.createElement("div");
    notificationElement.id = "site-notification";
    notificationElement.setAttribute("role", "status");
    notificationElement.setAttribute("aria-live", "polite");
    document.body.appendChild(notificationElement);
    return notificationElement;
  }

  function show(text, isError = false) {
    const element = ensureNotification();

    element.textContent = String(text || "");
    element.classList.toggle("is-error", Boolean(isError));
    element.classList.toggle("is-success", !isError);
    element.classList.remove("show");
    void element.offsetWidth;
    element.classList.add("show");

    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      element.classList.remove("show");
    }, HIDE_DELAY);
  }

  window.siteNotification = {show};
  window.siteNotify = show;
})();
