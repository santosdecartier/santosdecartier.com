(function () {
  const DECEMBER = 11;
  const scriptBase = document.currentScript
    ? document.currentScript.src
    : window.location.href;

  const effects = [
    {
      month: DECEMBER,
      scriptPath: new URL("snow.js", scriptBase).href,
      isReady: () => typeof window.snowEffect === "function",
      run: () => window.snowEffect(),
    },
  ];

  const currentMonth = new Date().getMonth();

  function loadScript(scriptPath) {
    return new Promise((resolve, reject) => {
      const existingScript = document.querySelector(
        `script[src="${scriptPath}"]`,
      );

      if (existingScript) {
        existingScript.addEventListener("load", resolve, { once: true });
        existingScript.addEventListener("error", reject, { once: true });
        return;
      }

      const script = document.createElement("script");
      script.src = scriptPath;
      script.defer = true;
      script.dataset.seasonalEffect = "true";
      script.addEventListener("load", resolve, { once: true });
      script.addEventListener("error", reject, { once: true });
      document.head.appendChild(script);
    });
  }

  function runEffect(effect) {
    if (effect.isReady()) {
      effect.run();
      return;
    }

    loadScript(effect.scriptPath)
      .then(() => {
        if (effect.isReady()) {
          effect.run();
        }
      })
      .catch(() => {});
  }

  effects.filter((effect) => effect.month === currentMonth).forEach(runEffect);
})();
