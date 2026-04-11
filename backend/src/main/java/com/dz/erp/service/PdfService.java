package com.dz.erp.service;

import com.dz.erp.entity.*;
import com.lowagie.text.*;
import com.lowagie.text.pdf.*;
import com.lowagie.text.pdf.draw.LineSeparator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Objects;

@Slf4j
@Service
@RequiredArgsConstructor
public class PdfService {

    private static final Font TITLE_FONT = new Font(Font.HELVETICA, 16, Font.BOLD);
    private static final Font LABEL_FONT = new Font(Font.HELVETICA, 9, Font.NORMAL);
    private static final Font VALUE_FONT = new Font(Font.HELVETICA, 9, Font.BOLD);
    private static final Font TABLE_HEADER = new Font(Font.HELVETICA, 8, Font.BOLD);
    private static final Font TABLE_CELL = new Font(Font.HELVETICA, 8, Font.NORMAL);

    public byte[] generateInvoicePdf(Invoice invoice) throws Exception {
        if (invoice == null) throw new IllegalArgumentException("Facture null");
        if (invoice.getItems() == null) invoice.setItems(List.of());

        Document document = new Document(PageSize.A4, 36, 36, 50, 36);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        PdfWriter writer = PdfWriter.getInstance(document, out);
        document.open();

        // Filigrane
        PdfContentByte cb = writer.getDirectContentUnder();
        cb.beginText();
        cb.setFontAndSize(BaseFont.createFont(BaseFont.HELVETICA_BOLD, BaseFont.WINANSI, false), 80);
        cb.setGrayFill(0.9f);
        cb.showTextAligned(Element.ALIGN_CENTER, "FACTURE", 297, 400, 45);
        cb.endText();

        addCompanyHeader(document);

        // Infos
        PdfPTable infoTable = new PdfPTable(2);
        infoTable.setWidthPercentage(100);
        infoTable.setSpacingBefore(10);
        infoTable.addCell(createCell("Numéro:", LABEL_FONT, Element.ALIGN_RIGHT));
        infoTable.addCell(createCell(Objects.toString(invoice.getInvoiceNumber(), "N/A"), VALUE_FONT, Element.ALIGN_LEFT));
        infoTable.addCell(createCell("Date:", LABEL_FONT, Element.ALIGN_RIGHT));
        infoTable.addCell(createCell(invoice.getIssueDate() != null ? invoice.getIssueDate().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")) : "N/A", VALUE_FONT, Element.ALIGN_LEFT));
        infoTable.addCell(createCell("Échéance:", LABEL_FONT, Element.ALIGN_RIGHT));
        infoTable.addCell(createCell(invoice.getDueDate() != null ? invoice.getDueDate().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")) : "N/A", VALUE_FONT, Element.ALIGN_LEFT));
        document.add(infoTable);

        // Client
        document.add(Chunk.NEWLINE);
        Contact c = invoice.getContact();
        String clientInfo = (c != null) ? c.getFirstName() + " " + c.getLastName() + " - " + c.getEmail() : "Client non spécifié";
        document.add(new Paragraph("Client: " + clientInfo, LABEL_FONT));

        // Tableau
        document.add(Chunk.NEWLINE);
        PdfPTable itemsTable = new PdfPTable(new float[]{40, 15, 15, 15, 15});
        itemsTable.setWidthPercentage(100);
        itemsTable.setSpacingBefore(10);
        itemsTable.addCell(createHeaderCell("Désignation"));
        itemsTable.addCell(createHeaderCell("Qté"));
        itemsTable.addCell(createHeaderCell("Unité"));
        itemsTable.addCell(createHeaderCell("P.U."));
        itemsTable.addCell(createHeaderCell("Total"));

        for (InvoiceItem item : invoice.getItems()) {
            itemsTable.addCell(createCell(Objects.toString(item.getDescription(), "-"), TABLE_CELL, Element.ALIGN_LEFT));
            itemsTable.addCell(createCell(String.valueOf(item.getQuantity()), TABLE_CELL, Element.ALIGN_CENTER));
            itemsTable.addCell(createCell(Objects.toString(item.getUnit(), "unité"), TABLE_CELL, Element.ALIGN_CENTER));
            itemsTable.addCell(createCell(formatDZD(item.getUnitPrice()), TABLE_CELL, Element.ALIGN_RIGHT));
            itemsTable.addCell(createCell(formatDZD(item.getTotal()), TABLE_CELL, Element.ALIGN_RIGHT));
        }
        document.add(itemsTable);

        // Totaux
        document.add(Chunk.NEWLINE);
        PdfPTable totalsTable = new PdfPTable(2);
        totalsTable.setWidthPercentage(50);
        totalsTable.setHorizontalAlignment(Element.ALIGN_RIGHT);
        totalsTable.addCell(createCell("Sous-total:", LABEL_FONT, Element.ALIGN_RIGHT));
        totalsTable.addCell(createCell(formatDZD(invoice.getSubtotal()), VALUE_FONT, Element.ALIGN_RIGHT));
        totalsTable.addCell(createCell("TVA:", LABEL_FONT, Element.ALIGN_RIGHT));
        totalsTable.addCell(createCell(formatDZD(invoice.getTaxAmount()), VALUE_FONT, Element.ALIGN_RIGHT));
        totalsTable.addCell(createCell("TOTAL TTC:", new Font(Font.HELVETICA, 10, Font.BOLD), Element.ALIGN_RIGHT));
        totalsTable.addCell(createCell(formatDZD(invoice.getTotal()), new Font(Font.HELVETICA, 10, Font.BOLD), Element.ALIGN_RIGHT));
        document.add(totalsTable);

        // Footer
        document.add(Chunk.NEWLINE);
        Paragraph footer = new Paragraph("Document généré électroniquement - Sans signature manuscrite", new Font(Font.HELVETICA, 7, Font.ITALIC));
        footer.setAlignment(Element.ALIGN_CENTER);
        document.add(footer);

        document.close();
        log.info("✅ PDF généré : {}", invoice.getInvoiceNumber());
        return out.toByteArray();
    }

    private void addCompanyHeader(Document doc) throws Exception {
        PdfPTable header = new PdfPTable(2);
        header.setWidthPercentage(100);
        header.getDefaultCell().setBorder(Rectangle.NO_BORDER);

        PdfPCell logoCell = new PdfPCell();
        logoCell.setBorder(Rectangle.NO_BORDER);
        logoCell.addElement(new Paragraph("ENTREPRISE DZ\nServices Numériques\nTiaret, Algérie", LABEL_FONT));
        header.addCell(logoCell);

        PdfPCell legalCell = new PdfPCell();
        legalCell.setBorder(Rectangle.NO_BORDER);
        legalCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        legalCell.addElement(new Paragraph("NIF: 000000000000000\nRC: 16/00-0000000\nAIS: 000000000000\nNIS: 000000000000000", LABEL_FONT));
        header.addCell(legalCell);

        doc.add(header);
        LineSeparator line = new LineSeparator(1, 100, null, Element.ALIGN_CENTER, 0);
        doc.add(line);
    }

    private PdfPCell createCell(String text, Font font, int align) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setHorizontalAlignment(align);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        cell.setBorder(Rectangle.NO_BORDER);
        cell.setPadding(3);
        return cell;
    }

    private PdfPCell createHeaderCell(String text) {
        PdfPCell cell = createCell(text, TABLE_HEADER, Element.ALIGN_CENTER);
        cell.setGrayFill(0.9f);
        cell.setBorder(Rectangle.BOX);
        cell.setPadding(4);
        return cell;
    }

    private String formatDZD(BigDecimal amount) {
        if (amount == null) return "0 DA";
        return String.format("%,d DA", amount.setScale(0, BigDecimal.ROUND_HALF_UP).longValue());
    }
}
