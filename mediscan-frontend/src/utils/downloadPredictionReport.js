import api from "../services/api";

function filenameFromDisposition(header) {
  if (!header) return null;

  const utf8Match = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (utf8Match?.[1]) return decodeURIComponent(utf8Match[1]);

  const basicMatch = /filename="?([^";]+)"?/i.exec(header);
  return basicMatch?.[1] || null;
}

export default async function downloadPredictionReport(id, fallbackName) {
  const response = await api.get(`/predictions/${id}/report`, {
    responseType: "blob",
  });

  const blob = new Blob([response.data], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const filename =
    filenameFromDisposition(response.headers?.["content-disposition"]) ||
    fallbackName ||
    `MediScan-Report-${String(id).slice(-6)}.pdf`;

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
