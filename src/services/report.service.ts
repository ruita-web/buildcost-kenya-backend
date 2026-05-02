import PDFDocument from 'pdfkit';
import { EstimateResult, EstimateInput } from '../types/estimate';
import logger from '../config/logger';

export class ReportService {
  static async generatePremiumReport(input: EstimateInput, result: EstimateResult): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50 });
        const buffers: any[] = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
          const pdfData = Buffer.concat(buffers);
          resolve(pdfData);
        });

        // Header
        doc.fontSize(25).text('BuildCost Kenya', { align: 'center' });
        doc.fontSize(16).text('Premium Construction Estimate Report', { align: 'center' });
        doc.moveDown();
        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown();

        // Project Summary
        doc.fontSize(14).text('Project Summary', { underline: true });
        doc.fontSize(12).text(`Location: ${input.county}`);
        doc.text(`House Type: ${input.house_type}`);
        doc.text(`Size: ${input.sqm} SQM`);
        doc.text(`Finish Level: ${input.finish_level}`);
        doc.moveDown();

        // Total Cost
        doc.fontSize(16).fillColor('red').text(`Total Estimated Cost: KES ${result.total_cost.toLocaleString()}`, { align: 'right' });
        doc.fillColor('black');
        doc.moveDown();

        // Cost Breakdown
        doc.fontSize(14).text('Cost Breakdown', { underline: true });
        Object.entries(result.breakdown).forEach(([key, value]) => {
          doc.fontSize(12).text(`${key.replace('_', ' ').toUpperCase()}: KES ${value.toLocaleString()}`);
        });
        doc.moveDown();

        // Material Quantities
        doc.fontSize(14).text('Estimated Material Quantities', { underline: true });
        result.materials.forEach((m) => {
          doc.fontSize(12).text(`${m.item}: ${m.quantity} ${m.unit} (Approx. KES ${m.estimated_cost.toLocaleString()})`);
        });
        doc.moveDown();

        // Timeline
        doc.fontSize(14).text('Estimated Timeline', { underline: true });
        doc.fontSize(12).text(`Expected Completion: ${result.timeline_weeks} Weeks`);
        doc.moveDown();

        // Footer
        doc.fontSize(10).text('Disclaimer: This is an estimate based on current market rates. Actual costs may vary.', { align: 'center', color: 'grey' });

        doc.end();
      } catch (error: any) {
        logger.error(`PDF Generation Error: ${error.message}`);
        reject(error);
      }
    });
  }
}
