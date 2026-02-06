import { PDFDocument, PDFPage, rgb } from 'pdf-lib';
import { storagePut } from '../storage';

interface AuditReportData {
  fileName: string;
  fileHash: string;
  timestamp: number;
  txHash: string;
  blockNumber: number | null;
  gasUsed: string | null;
  complianceExplanation: string;
  algorithm: string;
}

export async function generateAuditPDF(
  data: AuditReportData,
  userId: number
): Promise<{ url: string; key: string }> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]);
  const { width, height } = page.getSize();

  const fontSize = 11;
  const margin = 50;
  const lineHeight = 20;

  let yPosition = height - margin;

  const drawText = (text: string, x: number = margin, size: number = fontSize) => {
    page.drawText(text, {
      x,
      y: yPosition,
      size,
      color: rgb(0, 0, 0),
    });
    yPosition -= lineHeight;
  };

  const drawTitle = (text: string) => {
    page.drawText(text, {
      x: margin,
      y: yPosition,
      size: 18,
      color: rgb(0.1, 0.3, 0.6),
    });
    yPosition -= 30;
  };

  const drawDivider = () => {
    page.drawLine({
      start: { x: margin, y: yPosition },
      end: { x: width - margin, y: yPosition },
      thickness: 1,
      color: rgb(0.8, 0.8, 0.8),
    });
    yPosition -= 15;
  };

  drawTitle('Trust-Grade Audit Report');
  drawDivider();

  drawText(`Document: ${data.fileName}`, margin, 11);
  yPosition -= 5;

  drawText(`Hash Algorithm: ${data.algorithm}`, margin, 11);
  yPosition -= 5;

  drawText(`Document Hash:`, margin, 11);
  const hashLines = data.fileHash.match(/.{1,64}/g) || [];
  hashLines.forEach((line) => {
    drawText(`  ${line}`, margin + 20, 10);
  });
  yPosition -= 5;

  const date = new Date(data.timestamp * 1000);
  drawText(`Timestamp: ${date.toISOString()}`, margin, 11);
  yPosition -= 5;

  drawText(`Blockchain Transaction: ${data.txHash}`, margin, 11);
  yPosition -= 5;

  if (data.blockNumber) {
    drawText(`Block Number: ${data.blockNumber}`, margin, 11);
    yPosition -= 5;
  }

  if (data.gasUsed) {
    drawText(`Gas Used: ${data.gasUsed}`, margin, 11);
    yPosition -= 5;
  }

  yPosition -= 10;
  drawDivider();

  drawText('Compliance Explanation:', margin, 12);
  yPosition -= 10;

  const words = data.complianceExplanation.split(' ');
  let currentLine = '';
  const maxCharsPerLine = 90;

  words.forEach((word) => {
    if ((currentLine + word).length > maxCharsPerLine) {
      drawText(currentLine.trim(), margin + 20, 10);
      currentLine = word;
    } else {
      currentLine += (currentLine ? ' ' : '') + word;
    }
  });

  if (currentLine) {
    drawText(currentLine.trim(), margin + 20, 10);
  }

  yPosition -= 20;
  drawDivider();

  drawText('Verification Instructions:', margin, 12);
  yPosition -= 10;
  drawText('1. Visit the Trust-Grade Verifier platform', margin + 20, 10);
  yPosition -= 5;
  drawText('2. Navigate to the Public Verification page', margin + 20, 10);
  yPosition -= 5;
  drawText('3. Re-upload the original document', margin + 20, 10);
  yPosition -= 5;
  drawText('4. The system will generate a new hash and compare it with this report', margin + 20, 10);
  yPosition -= 5;
  drawText('5. If hashes match, the document integrity is verified', margin + 20, 10);

  const pdfBytes = await pdfDoc.save();
  const fileName = `audit-report-${data.fileHash.substring(0, 8)}-${Date.now()}.pdf`;
  const fileKey = `audit-reports/${userId}/${fileName}`;

  const result = await storagePut(fileKey, Buffer.from(pdfBytes), 'application/pdf');

  return {
    url: result.url,
    key: result.key,
  };
}
