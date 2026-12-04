const idiomasSuportados = new Set(["pt", "en"]);
let idiomaAtual = "pt";

function normalizarIdioma(idioma) {
  return idiomasSuportados.has(idioma) ? idioma : "pt";
}

function lerIdiomaDaURL() {
  const parametros = new URLSearchParams(window.location.search);
  return normalizarIdioma(parametros.get("lang"));
}

function alternarIdioma(idioma, { updateUrl = true } = {}) {
  idiomaAtual = normalizarIdioma(idioma);
  document.documentElement.lang = idiomaAtual === "en" ? "en" : "pt-BR";

  document.querySelectorAll("[data-resume-lang]").forEach((resume) => {
    resume.hidden = resume.dataset.resumeLang !== idiomaAtual;
  });

  document.querySelectorAll(".language-option").forEach((button) => {
    const ativo = button.dataset.lang === idiomaAtual;
    button.classList.toggle("is-active", ativo);
    button.setAttribute("aria-pressed", String(ativo));
  });

  const label = document.getElementById("resume-label");
  if (label) {
    label.textContent =
      idiomaAtual === "en" ? label.dataset.enLabel : label.dataset.ptLabel;
  }

  const botaoPdf = document.getElementById("gerar-pdf");
  if (botaoPdf) {
  botaoPdf.dataset.pdfUrl =
    idiomaAtual === "en"
      ? botaoPdf.dataset.enPdfUrl
      : botaoPdf.dataset.ptPdfUrl;
  botaoPdf.dataset.pdfFileName =
    idiomaAtual === "en"
      ? botaoPdf.dataset.enPdfFileName
      : botaoPdf.dataset.ptPdfFileName;
  botaoPdf.textContent =
    idiomaAtual === "en"
      ? botaoPdf.dataset.enPdfButtonText
      : botaoPdf.dataset.ptPdfButtonText;
  }

  if (updateUrl) {
    const url = new URL(window.location.href);
    url.searchParams.set("lang", idiomaAtual);
    window.history.replaceState({}, "", url);
  }
}

document.querySelectorAll(".language-option").forEach((button) => {
  button.addEventListener("click", () => {
    alternarIdioma(button.dataset.lang);
  });
});

alternarIdioma(lerIdiomaDaURL(), { updateUrl: false });

function atualizarHora() {
  const agora = new Date();
  const horas = String(agora.getHours()).padStart(2, "0");
  const minutos = String(agora.getMinutes()).padStart(2, "0");
  const segundos = String(agora.getSeconds()).padStart(2, "0");
  const horaFormatada = `${horas}:${minutos}:${segundos}`;
  const elementoHora = document.getElementById("hora-atual");
  if (elementoHora) elementoHora.textContent = horaFormatada;
}

setInterval(atualizarHora, 1000);
atualizarHora();

async function gerarPDF() {
  const botaoPdf = document.getElementById("gerar-pdf");
  if (!botaoPdf) return;
  const pdfUrl = botaoPdf.dataset.pdfUrl;
  const pdfFileName = botaoPdf.dataset.pdfFileName;

  try {
    const response = await fetch(pdfUrl, {
      method: "HEAD",
      cache: "no-store",
    });

    if (response.ok) {
      const link = document.createElement("a");
      link.href = `${pdfUrl}?v=${Date.now()}`;
      link.download = pdfFileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      return;
    }
  } catch (error) {
    console.warn("PDF pregerado indisponível, usando impressão.", error);
  }

  window.focus();
  window.print();
}
