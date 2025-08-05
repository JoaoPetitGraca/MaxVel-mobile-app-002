import * as FileSystem from 'expo-file-system';

const reportsDir = FileSystem.documentDirectory + 'reports/';
const reportsFileUri = reportsDir + 'local_reports.json';
const logFileUri = reportsDir + 'debug_log.txt';

// Ensure the directory exists
const ensureDirExists = async () => {
  const dirInfo = await FileSystem.getInfoAsync(reportsDir);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(reportsDir, { intermediates: true });
  }
};

export const saveReport = async (report) => {
  await ensureDirExists();

  let reports = [];
  try {
    const fileContent = await FileSystem.readAsStringAsync(reportsFileUri);
    reports = JSON.parse(fileContent);
  } catch (e) {
    // File probably doesn't exist yet, which is fine.
  }

  reports.push(report);
  await FileSystem.writeAsStringAsync(reportsFileUri, JSON.stringify(reports, null, 2));
};

export const logDebugMessage = async (message) => {
  await ensureDirExists();
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}\n`;

  try {
    await FileSystem.appendAsStringAsync(logFileUri, logMessage, {
      encoding: FileSystem.EncodingType.UTF8,
    });
  } catch (error) {
    // If append fails (e.g., on first run), write the file instead.
    await FileSystem.writeAsStringAsync(logFileUri, logMessage, {
        encoding: FileSystem.EncodingType.UTF8,
    });
  }
};
