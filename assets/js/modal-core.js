// const href = "/assets/css/modal.css";

// if (!document.querySelector(`link[href="${href}"]`)) {
//   const link = document.createElement("link");
//   link.rel = "stylesheet";
//   link.href = href;
//   document.head.appendChild(link);
// }

// ----------------------------------------------
// Modal
// ----------------------------------------------

const modal = document.getElementById("image-modal");

// ----------------------------------------------
// Elementos
// ----------------------------------------------

const modalImage = modal.querySelector("img");
const btnPrev = modal.querySelector("[data-prev]");
const btnNext = modal.querySelector("[data-next]");

const images = [
  ...document.querySelectorAll(".img-wrapper img[data-original-src]"),
];

let currentIndex = 0;

// ----------------------------------------------
// Funções
// ----------------------------------------------

function closeDialog(dialog) {
  if (dialog && dialog.open) {
    dialog.close();
  }
}

function getDialog(target) {
  if (target instanceof HTMLDialogElement) {
    return target;
  }

  if (typeof target !== "string") {
    return null;
  }

  const id = target.replace(/^#/, "");
  const dialog = document.getElementById(id);

  return dialog instanceof HTMLDialogElement ? dialog : null;
}

function openDialog(target) {
  const dialog = getDialog(target);

  if (dialog && !dialog.open) {
    dialog.showModal();
  }

  return dialog;
}

window.siteModal = {
  open: openDialog,
  close(target) {
    const dialog = getDialog(target);
    closeDialog(dialog);
    return dialog;
  },
};

function getImageSrc(img) {
  return img.dataset.originalSrc;
}

function updateImage() {
  const img = images[currentIndex];

  modalImage.src = getImageSrc(img);
  modalImage.alt = img.alt;
}

function updateNavigation() {
  const hasMultipleImages = images.length > 1;

  btnPrev.hidden = !hasMultipleImages;
  btnNext.hidden = !hasMultipleImages;
}

function showNextImage() {
  currentIndex = (currentIndex + 1) % images.length;
  updateImage();
}

function showPrevImage() {
  currentIndex = (currentIndex - 1 + images.length) % images.length;
  updateImage();
}

// ----------------------------------------------
// Eventos
// ----------------------------------------------

images.forEach((img, index) => {
  img.addEventListener("click", () => {
    currentIndex = index;
    updateImage();
    openDialog(modal);
  });
});

btnNext.addEventListener("click", (e) => {
  e.stopPropagation();
  showNextImage();
});

btnPrev.addEventListener("click", (e) => {
  e.stopPropagation();
  showPrevImage();
});

document.addEventListener("click", (event) => {
  const openButton = event.target.closest("[data-modal-open]");
  if (openButton) {
    event.preventDefault();
    openDialog(openButton.dataset.modalOpen);
    return;
  }

  const closeButton = event.target.closest("[data-close]");
  if (!closeButton) {
    return;
  }

  event.preventDefault();

  const dialog = closeButton.closest("dialog");
  if (!dialog) {
    return;
  }

  closeDialog(dialog);
});

document.addEventListener("click", (event) => {
  if (event.target instanceof HTMLDialogElement && event.target.classList.contains("modal")) {
    closeDialog(event.target);
  }
});

document.addEventListener("keydown", (e) => {
  if (!modal.open || images.length <= 1) return;

  switch (e.key) {
    case "ArrowLeft":
      e.preventDefault();
      showPrevImage();
      break;

    case "ArrowRight":
      e.preventDefault();
      showNextImage();
      break;
  }
});

// ----------------------------------------------
// Inicialização
// ----------------------------------------------

updateNavigation();
