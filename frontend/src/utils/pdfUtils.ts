import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const downloadInvoicePdf = async (invoiceNumber: string, elementId: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;
  
  const canvas = await html2canvas(element, { scale: 2, useCORS: true });
  const imgData = canvas.toDataURL('image/png');
  
  const pdf = new jsPDF('p', 'mm', 'a4');
  const imgWidth = 210;
  const pageHeight = 297;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  
  pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
  pdf.save(`${invoiceNumber}.pdf`);
};

// Alternative : appel direct au backend (recommandé pour template officiel)
export const downloadFromBackend = async (invoiceId: number, token: string) => {
  const response = await fetch(`http://localhost:8080/api/invoices/${invoiceId}/pdf`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Erreur génération PDF');
  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `FACTURE-${invoiceId}.pdf`;
  a.click();
  window.URL.revokeObjectURL(url);
};
