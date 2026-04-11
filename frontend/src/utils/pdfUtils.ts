import { message } from 'antd';

/**
 * Télécharge le PDF généré par le backend (template officiel DZ)
 * @param invoiceId ID de la facture
 * @param token JWT token
 */
export const downloadFromBackend = async (invoiceId: number, token: string) => {
  if (!token) { message.error('Token manquant. Reconnectez-vous.'); return; }
  
  message.loading('Génération du PDF...', 1);
  
  try {
    const response = await fetch(`http://localhost:8080/api/invoices/${invoiceId}/pdf`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!response.ok) throw new Error('Erreur serveur lors de la génération');
    
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FACTURE-${invoiceId}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
    message.success('PDF téléchargé avec succès');
  } catch (err) {
    console.error('PDF Error:', err);
    message.error('Impossible de générer le PDF');
  }
};
