// backend\utils\excelParser.js

const XLSX = require("xlsx");

function parseExcelFile(filePath) {
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const sheet = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
    defval: ""
  });

  return sheet;
}

module.exports = { parseExcelFile };
