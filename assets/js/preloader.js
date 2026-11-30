(function () {
  const preloader = document.createElement("div");
  preloader.id = "custom-preloader";
  preloader.innerHTML = '<div class="spinner"></div>';
  document.body.appendChild(preloader);

  const style = document.createElement("style");
  style.innerHTML = `
    html:has(#custom-preloader),
    body:has(#custom-preloader) {
      margin: 0;
      overflow: hidden;
    }

    #custom-preloader {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: var(--clr-loader-bg);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 9999;
    }

    #custom-preloader .spinner {
        width: 28px;
        height: 28px;
        background-color: var(--clr-loader-icon);
        -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Ccircle cx='100' cy='20' r='20'/%3E%3Ccircle cx='170' cy='60' r='20'/%3E%3Ccircle cx='170' cy='140' r='20'/%3E%3Ccircle cx='100' cy='180' r='20'/%3E%3Ccircle cx='30' cy='140' r='20'/%3E%3Ccircle cx='30' cy='60' r='20'/%3E%3C/svg%3E") no-repeat center / contain;
        mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Ccircle cx='100' cy='20' r='20'/%3E%3Ccircle cx='170' cy='60' r='20'/%3E%3Ccircle cx='170' cy='140' r='20'/%3E%3Ccircle cx='100' cy='180' r='20'/%3E%3Ccircle cx='30' cy='140' r='20'/%3E%3Ccircle cx='30' cy='60' r='20'/%3E%3C/svg%3E") no-repeat center / contain;
        animation: spin 2s linear infinite;
        transform-origin: 50% 50%;
    }
  `;
  document.head.appendChild(style);

  function isInternalResourceUrl(url) {
    if (!url) return false;

    try {
      const parsedUrl = new URL(url, window.location.href);
      return (
        parsedUrl.origin === window.location.origin ||
        parsedUrl.protocol === "data:" ||
        parsedUrl.protocol === "blob:"
      );
    } catch {
      return false;
    }
  }

  function waitForImage(img) {
    const src = img.currentSrc || img.getAttribute("src") || "";
    if (
      !isInternalResourceUrl(src) ||
      img.complete ||
      String(img.loading || "").toLowerCase() === "lazy"
    ) {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      function finish() {
        img.removeEventListener("load", finish);
        img.removeEventListener("error", finish);
        resolve();
      }

      img.addEventListener("load", finish, { once: true });
      img.addEventListener("error", finish, { once: true });

      if (img.complete) {
        finish();
      }
    });
  }

  function waitForIframe(iframe) {
    const src = iframe.getAttribute("src") || "";
    if (!isInternalResourceUrl(src)) {
      return Promise.resolve();
    }

    try {
      const frameDocument = iframe.contentDocument;
      if (frameDocument && frameDocument.readyState === "complete") {
        return Promise.resolve();
      }
    } catch {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      function finish() {
        iframe.removeEventListener("load", finish);
        iframe.removeEventListener("error", finish);
        resolve();
      }

      iframe.addEventListener("load", finish, { once: true });
      iframe.addEventListener("error", finish, { once: true });

      try {
        const frameDocument = iframe.contentDocument;
        if (frameDocument && frameDocument.readyState === "complete") {
          finish();
        }
      } catch {
        finish();
      }
    });
  }

  function waitForInternalContent() {
    const imagePromises = Array.from(document.images).map(waitForImage);
    const iframePromises = Array.from(document.querySelectorAll("iframe")).map(
      waitForIframe,
    );

    return Promise.all([...imagePromises, ...iframePromises]);
  }

  function hidePreloader() {
    preloader.style.opacity = "0";
    preloader.style.transition = "opacity var(--transition-time-normal) ease";
    preloader.style.transitionDelay = "0.4s";
    setTimeout(() => {
      if (preloader.parentNode) preloader.parentNode.removeChild(preloader);
      if (style.parentNode) style.parentNode.removeChild(style);
    }, 500);
  }

  function init() {
    waitForInternalContent().finally(hidePreloader);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    setTimeout(() => {
      window.requestAnimationFrame(init);
    }, 0);
  }
})();
