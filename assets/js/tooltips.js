//style-my-tootltips by malihu (http://manos.malihu.gr)
//plugin home http://manos.malihu.gr/style-my-tooltips-jquery-plugin
// tooltip.js
function enableTooltips({
  tipFollowsCursor = true,
  tipDelay = 0,
  tipFadeSpeed = 0,
  attribute = "title",
} = {}) {
  let tooltip = document.getElementById("tooltip");
  if (!tooltip) {
    tooltip = document.createElement("div");
    tooltip.id = "tooltip";
    const inner = document.createElement("div");
    tooltip.appendChild(inner);
    Object.assign(tooltip.style, {
      position: "absolute",
      pointerEvents: "none",
      zIndex: 9999,
    });
    document.body.appendChild(tooltip);
  }
  const innerDiv = tooltip.querySelector("div");

  let tooltipTimeout;
  let currentElement = null;
  let currentPortal = document.body;

  function getTooltipPortal(el) {
    return el.closest("dialog[open]") || document.body;
  }

  function syncTooltipPortal(el) {
    const portal = getTooltipPortal(el);
    if (tooltip.parentElement !== portal) {
      portal.appendChild(tooltip);
    }
    currentPortal = portal;
  }

  function showTooltip(el) {
    const title = el.getAttribute("data-tooltip");
    if (!title) return;
    syncTooltipPortal(el);
    innerDiv.innerHTML = title;
    tooltip.style.transition = "";
    if (tipFadeSpeed) {
      tooltip.style.transition = `opacity ${tipFadeSpeed}ms, transform 0.24s var(--cubic-bezier), visibility 0s linear 0s`;
    }
    requestAnimationFrame(() => {
      tooltip.classList.add("visible");
    });
  }

  function hideTooltip() {
    if (!tooltip) return;
    tooltip.classList.remove("visible");
  }

  function updateTooltipPosition() {
    if (!currentElement) return;

    const elementRect = currentElement.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();

    const portalRect =
      currentPortal === document.body
        ? null
        : currentPortal.getBoundingClientRect();

    let left;
    let top;

    if (portalRect) {
      left =
        elementRect.left -
        portalRect.left +
        (elementRect.width - tooltipRect.width) / 2;

      top = elementRect.top - portalRect.top - tooltipRect.height - 10;
    } else {
      left =
        window.scrollX +
        elementRect.left +
        (elementRect.width - tooltipRect.width) / 2;

      top = window.scrollY + elementRect.top - tooltipRect.height - 10;
    }

    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }

  // aplica tooltip a todos os elementos com o atributo de origem ou tooltip
  document.querySelectorAll(`[${attribute}], [data-tooltip]`).forEach((el) => {
    const title = el.getAttribute("data-tooltip") || el.getAttribute(attribute);
    if (!title) return;

    el.setAttribute("data-tooltip", title);
    if (attribute !== "data-tooltip" && el.hasAttribute(attribute)) {
      el.removeAttribute(attribute);
    }

    el.addEventListener("mouseenter", () => {
      currentElement = el;
      syncTooltipPortal(el);

      tooltipTimeout = setTimeout(() => {
        if (currentElement === el) {
          showTooltip(el);

          requestAnimationFrame(() => {
            updateTooltipPosition();
          });
        }
      }, tipDelay);
    });

    el.addEventListener("mouseleave", () => {
      clearTimeout(tooltipTimeout);
      hideTooltip();
      currentElement = null;
    });
  });
}

// inicialização automática
document.addEventListener("DOMContentLoaded", () => {
  enableTooltips({
    tipFollowsCursor: true,
    tipDelay: 0,
    tipFadeSpeed: 0,
    attribute: "title",
  });
});
