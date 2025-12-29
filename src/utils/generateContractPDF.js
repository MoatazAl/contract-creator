import html2pdf from "html2pdf.js";

export function generateContractPDF() {
  const element = document.getElementById("contractPDF");

  if (!element) {
    console.error("contractPDF not found");
    return;
  }

  const opt = {
    margin: 10,
    filename: "Contract.pdf",
    image: { type: "jpeg", quality: 1 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
  };

  html2pdf().set(opt).from(element).save();
}
