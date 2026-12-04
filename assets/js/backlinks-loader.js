/**
 * Carrega dados de backlinks dinamicamente pelo JS
 */

let backlinksData = null;

// Raiz do site e URL dos dados, resolvidas a partir deste script
// (funciona em qualquer subpágina e no subcaminho do GitHub Pages).
const backlinksScriptSrc = document.currentScript
  ? document.currentScript.src
  : null;
const siteRoot = backlinksScriptSrc
  ? new URL("../../", backlinksScriptSrc).href
  : "";

function resolveSiteAsset(path) {
  if (siteRoot && typeof path === "string" && /^\/(?!\/)/.test(path)) {
    return new URL(path.slice(1), siteRoot).href;
  }
  return path;
}

async function loadBacklinksData() {
  if (backlinksData !== null) {
    return backlinksData;
  }

  try {
    const response = await fetch(
      siteRoot ? siteRoot + "assets/data/backlinks-data.json" : "assets/data/backlinks-data.json",
    );
    if (!response.ok) {
      return {};
    }
    backlinksData = await response.json();
    return backlinksData;
  } catch (error) {
    console.warn("Erro ao carregar dados de backlinks:", error);
    return {};
  }
}

async function initBacklinks() {
  const backlinksSection = document.getElementById("backlinks_section");
  if (!backlinksSection) {
    return;
  }

  const backlinksContainer = backlinksSection.querySelector(
    ".backlinks-container",
  );
  if (!backlinksContainer) {
    return;
  }

  const data = await loadBacklinksData();
  if (!data || Object.keys(data).length === 0) {
    return;
  }

  const backlinks = backlinksContainer.querySelectorAll(".backlink");

  backlinks.forEach((backlink) => {
    const link = backlink.querySelector(".backlink__link");
    const previewDiv = backlink.querySelector(".backlink__preview");

    if (!link || !previewDiv) {
      return;
    }

    const backlinkUrl = link.getAttribute("data-backlink-url");
    const backlinkData = data[backlinkUrl];

    if (!backlinkData) {
      return;
    }

    let isPreviewLoaded = false;

    const loadPreview = () => {
      if (!isPreviewLoaded) {
        // Injetar conteúdo no preview existente
        let html = "";

        if (backlinkData.previewImage) {
          html += `<img class="backlink__preview-image" src="${resolveSiteAsset(backlinkData.previewImage)}" alt="" loading="lazy" decoding="async">`;
        }

        if (backlinkData.preview) {
          html += `<div class="backlink__preview-text">${backlinkData.preview}</div>`;
        }

        previewDiv.innerHTML = html;
        isPreviewLoaded = true;
      }
    };

    const unloadPreview = () => {
      if (isPreviewLoaded) {
        setTimeout(() => {
          if (!isPreviewLoaded) return;
          previewDiv.innerHTML = "";
        }, 250);
        isPreviewLoaded = false;
      }
    };

    link.addEventListener("mouseenter", loadPreview);
    link.addEventListener("mouseleave", unloadPreview);
    link.addEventListener("focus", loadPreview);
    link.addEventListener("blur", unloadPreview);
  });
}

// Executar quando DOM estiver pronta
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initBacklinks);
} else {
  initBacklinks();
}
