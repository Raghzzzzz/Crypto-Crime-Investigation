import dbService from '../services/dbService.js';
import reportService from '../services/reportService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getReports = async (req, res) => {
  try {
    const reports = await dbService.getReports();
    return successResponse(res, reports, 'Intelligence reports retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_REPORTS');
  }
};

export const generateReport = async (req, res) => {
  try {
    const { caseId, targetAddress, jurisdiction } = req.body;
    const generatedBy = req.user ? req.user.name : 'Senior Investigator M. Ross';
    const userRole = req.user ? req.user.role : 'SENIOR_INVESTIGATOR';

    const document = await reportService.generateCourtReport({
      caseId,
      targetAddress,
      generatedBy,
      userRole,
      jurisdiction
    });

    // Persist to database
    await dbService.createReport(document);

    return successResponse(res, document, 'Court-admissible forensic intelligence report compiled and digitally signed', 201);
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GENERATE_REPORT');
  }
};

export const downloadReportPdf = async (req, res) => {
  try {
    const { id } = req.params;
    const generatedBy = req.user ? req.user.name : 'Senior Investigator M. Ross';
    const userRole = req.user ? req.user.role : 'SENIOR_INVESTIGATOR';

    const reportData = await reportService.generateCourtReport({
      caseId: id,
      generatedBy,
      userRole
    });

    await reportService.generatePdfStream(reportData, res);
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_DOWNLOAD_REPORT_PDF');
  }
};

export default {
  getReports,
  generateReport,
  downloadReportPdf
};
