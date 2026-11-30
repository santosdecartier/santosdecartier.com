function duplicateMarqueeContent(marquee) {
  const marqueeContent = marquee.querySelector(".marquee-content");
  if (!marqueeContent || marqueeContent.dataset.marqueeDuplicated === "true")
    return;

  const items = Array.from(marqueeContent.children);
  if (!items.length) return;

  const marqueeWidth = marquee.clientWidth;
  const originalWidth = marqueeContent.scrollWidth;
  const gap = parseFloat(getComputedStyle(marqueeContent).columnGap) || 0;
  const minimumWidth = marqueeWidth + originalWidth + gap;

  while (marqueeContent.scrollWidth < minimumWidth) {
    const duplicates = document.createDocumentFragment();

    items.forEach((item) => {
      duplicates.appendChild(item.cloneNode(true));
    });

    marqueeContent.appendChild(duplicates);
  }

  marqueeContent.style.setProperty(
    "--marquee-distance",
    `${originalWidth + gap}px`,
  );
  marqueeContent.dataset.marqueeDuplicated = "true";
}

function enableGrabScroll(slider) {
  let dragging = false;
  let pointerId = null;
  let startX = 0;
  let startScroll = 0;
  let moved = false;
  let suppressClick = false;

  slider.querySelectorAll("img, a").forEach((el) => {
    el.draggable = false;
  });

  slider.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    dragging = true;
    pointerId = e.pointerId;
    startX = e.clientX;
    startScroll = slider.scrollLeft;
    moved = false;
    suppressClick = false;
  });

  slider.addEventListener("dragstart", (e) => e.preventDefault());

  slider.addEventListener("pointermove", (e) => {
    if (!dragging || e.pointerId !== pointerId) return;
    if (!moved && Math.abs(e.clientX - startX) > 4) {
      moved = true;
      slider.setPointerCapture(pointerId);
    }
    if (!moved) return;
    e.preventDefault();
    slider.scrollLeft = startScroll - (e.clientX - startX);
  });

  slider.addEventListener(
    "click",
    (e) => {
      if (!suppressClick) return;
      e.preventDefault();
      e.stopPropagation();
      suppressClick = false;
    },
    true,
  );

  const stopDrag = () => {
    dragging = false;
    pointerId = null;
    moved = false;
  };

  slider.addEventListener("pointerup", () => {
    suppressClick = moved;
    stopDrag();
    setTimeout(() => {
      suppressClick = false;
    }, 0);
  });
  slider.addEventListener("pointercancel", stopDrag);
  slider.addEventListener("lostpointercapture", stopDrag);
}

document.querySelectorAll(".marquee").forEach(duplicateMarqueeContent);
document.querySelectorAll(".scrollX-content").forEach(enableGrabScroll);
