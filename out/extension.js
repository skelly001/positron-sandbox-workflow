"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
// Try to import Positron API (optional)
let positronApi = undefined;
try {
    const positron = require('@posit-dev/positron');
    positronApi = positron.tryAcquirePositronApi();
}
catch (e) {
    console.log('Positron API not available, will use fallback methods');
}
// Track last switched location for toggle functionality
let lastSwitchedTo = null;
/**
 * Get configuration values for script and data paths
 */
function getConfig() {
    const config = vscode.workspace.getConfiguration('positron.sandbox');
    let scriptPath = config.get('scriptPath', '');
    let dataPath = config.get('dataPath', '');
    // Fallback to environment variables if not set in config
    if (!scriptPath) {
        scriptPath = process.env.SCRIPT_PATH || '';
    }
    if (!dataPath) {
        dataPath = process.env.DATA_PATH || '';
    }
    return { scriptPath, dataPath };
}
/**
 * Validate that required paths are configured
 */
function validateConfig() {
    const { scriptPath, dataPath } = getConfig();
    if (!scriptPath || !dataPath) {
        vscode.window.showErrorMessage('Please configure Script Path and Data Path in VSCode settings or environment variables');
        return false;
    }
    if (!fs.existsSync(scriptPath)) {
        vscode.window.showErrorMessage(`Script path does not exist: ${scriptPath}`);
        return false;
    }
    if (!fs.existsSync(dataPath)) {
        vscode.window.showErrorMessage(`Data path does not exist: ${dataPath}`);
        return false;
    }
    return true;
}
/**
 * Normalize path for comparison (handle Windows/Unix differences)
 */
function normalizePath(p) {
    // Convert to lowercase for case-insensitive comparison on Windows
    // Replace backslashes with forward slashes for consistent comparison
    // Remove trailing slashes
    return path.normalize(p).toLowerCase().replace(/\\/g, '/').replace(/\/+$/, '');
}
/**
 * Determine if a path is in the script sandbox
 */
function isScriptPath(filePath) {
    const { scriptPath } = getConfig();
    const normalizedFile = normalizePath(filePath);
    const normalizedScript = normalizePath(scriptPath);
    return normalizedFile.startsWith(normalizedScript);
}
/**
 * Determine if a path is in the data sandbox
 */
function isDataPath(filePath) {
    const { dataPath } = getConfig();
    const normalizedFile = normalizePath(filePath);
    const normalizedData = normalizePath(dataPath);
    return normalizedFile.startsWith(normalizedData);
}
/**
 * Get the relative path from script or data root
 */
function getRelativePath(filePath) {
    const { scriptPath, dataPath } = getConfig();
    if (isScriptPath(filePath)) {
        const rel = path.relative(scriptPath, filePath);
        // If file is in root of sandbox, relative path is empty string
        // Return '.' to represent root directory
        return rel || '.';
    }
    else if (isDataPath(filePath)) {
        const rel = path.relative(dataPath, filePath);
        return rel || '.';
    }
    return '';
}
/**
 * Get the corresponding path in the other sandbox
 */
function getCorrespondingPath(filePath) {
    const { scriptPath, dataPath } = getConfig();
    const relativePath = getRelativePath(filePath);
    if (!relativePath) {
        return null;
    }
    if (isScriptPath(filePath)) {
        // If relativePath is '.', file is in root, so return root of data sandbox
        if (relativePath === '.') {
            return dataPath;
        }
        return path.join(dataPath, relativePath);
    }
    else if (isDataPath(filePath)) {
        if (relativePath === '.') {
            return scriptPath;
        }
        return path.join(scriptPath, relativePath);
    }
    return null;
}
/**
 * Execute R code in the Positron console
 */
async function executeRCode(code) {
    if (positronApi && positronApi.runtime) {
        try {
            await positronApi.runtime.executeCode('r', code, true);
        }
        catch (e) {
            console.error('Error executing R code with Positron API:', e);
            // Fallback: try to use terminal
            executeInTerminal(code);
        }
    }
    else {
        // Fallback: use terminal
        executeInTerminal(code);
    }
}
/**
 * Fallback: Execute R code in terminal
 */
function executeInTerminal(code) {
    const terminal = vscode.window.activeTerminal || vscode.window.createTerminal('R');
    terminal.show();
    terminal.sendText(code);
}
/**
 * Reveal a directory in VSCode's file explorer
 * Uses multiple strategies for maximum compatibility
 */
async function revealDirectoryInExplorer(dirPath) {
    try {
        const uri = vscode.Uri.file(dirPath);
        // Strategy 1: Try to reveal in explorer view (most reliable)
        try {
            await vscode.commands.executeCommand('revealInExplorer', uri);
            console.log('[Positron Sandbox] Revealed in explorer using revealInExplorer');
            return;
        }
        catch (e) {
            console.log('[Positron Sandbox] revealInExplorer failed, trying alternative...');
        }
        // Strategy 2: Try to open folder (works in Positron)
        try {
            // Find a file in the directory to reveal
            const files = fs.readdirSync(dirPath);
            if (files.length > 0) {
                // Prefer .R files, otherwise any file
                const rFile = files.find(f => f.endsWith('.R'));
                const fileToReveal = rFile || files[0];
                const filePath = path.join(dirPath, fileToReveal);
                const fileUri = vscode.Uri.file(filePath);
                // Open the file (this will show it in explorer)
                await vscode.window.showTextDocument(fileUri, { preview: true, preserveFocus: true });
                console.log('[Positron Sandbox] Revealed by opening file in directory');
                // Close the preview tab after a moment
                setTimeout(async () => {
                    await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
                }, 500);
                return;
            }
        }
        catch (e) {
            console.log('[Positron Sandbox] Could not reveal by opening file:', e);
        }
        // Strategy 3: Focus explorer view and let user navigate
        try {
            await vscode.commands.executeCommand('workbench.files.action.focusFilesExplorer');
            console.log('[Positron Sandbox] Focused file explorer view');
        }
        catch (e) {
            console.log('[Positron Sandbox] Could not focus explorer');
        }
    }
    catch (e) {
        console.error('[Positron Sandbox] All reveal strategies failed:', e);
    }
}
/**
 * Switch between script and data directories
 */
async function switchDirectory() {
    if (!validateConfig()) {
        return;
    }
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showWarningMessage('No active file open');
        return;
    }
    const currentFile = editor.document.uri.fsPath;
    const currentDir = path.dirname(currentFile);
    // Debug logging
    const { scriptPath, dataPath } = getConfig();
    console.log('[Positron Sandbox] ===== Switch Directory Debug =====');
    console.log('[Positron Sandbox] Current file:', currentFile);
    console.log('[Positron Sandbox] Current dir:', currentDir);
    console.log('[Positron Sandbox] Last switched to:', lastSwitchedTo);
    console.log('[Positron Sandbox] Is script path?', isScriptPath(currentFile));
    console.log('[Positron Sandbox] Is data path?', isDataPath(currentFile));
    let targetPath;
    let direction;
    // Determine where to switch based on:
    // 1. If we just switched to data, switch back to script
    // 2. If we just switched to script, switch back to data
    // 3. Otherwise, use file location to determine
    if (lastSwitchedTo === 'data') {
        // Was in data, go back to script
        const relativePath = getRelativePath(currentDir);
        targetPath = relativePath === '.' ? scriptPath : path.join(scriptPath, relativePath);
        direction = 'data → script';
        lastSwitchedTo = 'script';
    }
    else if (lastSwitchedTo === 'script') {
        // Was in script, go back to data
        const relativePath = getRelativePath(currentDir);
        targetPath = relativePath === '.' ? dataPath : path.join(dataPath, relativePath);
        direction = 'script → data';
        lastSwitchedTo = 'data';
    }
    else {
        // First switch - use file location
        const correspondingPath = getCorrespondingPath(currentDir);
        if (!correspondingPath) {
            vscode.window.showWarningMessage(`Current file is not in script or data sandbox.\nFile: ${currentDir}\nScript: ${scriptPath}\nData: ${dataPath}`);
            return;
        }
        targetPath = correspondingPath;
        direction = isScriptPath(currentFile) ? 'script → data' : 'data → script';
        lastSwitchedTo = isScriptPath(currentFile) ? 'data' : 'script';
    }
    console.log('[Positron Sandbox] Target path:', targetPath);
    console.log('[Positron Sandbox] Direction:', direction);
    // Set working directory in R
    const normalizedPath = targetPath.replace(/\\/g, '/');
    await executeRCode(`setwd("${normalizedPath}")`);
    // Reveal the directory in VSCode file explorer
    await revealDirectoryInExplorer(targetPath);
    vscode.window.showInformationMessage(`✓ Switched directory: ${direction}\n${targetPath}`);
}
/**
 * Synchronize folder structure
 */
async function syncFolders() {
    if (!validateConfig()) {
        return;
    }
    vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: "Synchronizing folder structure...",
        cancellable: false
    }, async (progress) => {
        try {
            await executeRCode('POSITRON.SANDBOX::synchronize_folder_structure()');
            vscode.window.showInformationMessage('✓ Folder structure synchronized successfully');
        }
        catch (e) {
            vscode.window.showErrorMessage(`Error synchronizing folders: ${e}`);
        }
    });
}
/**
 * Select a project from the script sandbox
 */
async function selectProject() {
    if (!validateConfig()) {
        return;
    }
    const { scriptPath } = getConfig();
    // Get all subdirectories in script sandbox
    const getAllDirs = (dirPath, arrayOfDirs = []) => {
        const entries = fs.readdirSync(dirPath, { withFileTypes: true });
        for (const entry of entries) {
            if (entry.isDirectory() && !entry.name.startsWith('.')) {
                const fullPath = path.join(dirPath, entry.name);
                const relativePath = path.relative(scriptPath, fullPath);
                arrayOfDirs.push(relativePath);
                getAllDirs(fullPath, arrayOfDirs);
            }
        }
        return arrayOfDirs;
    };
    const dirs = getAllDirs(scriptPath);
    if (dirs.length === 0) {
        vscode.window.showInformationMessage('No projects found in script sandbox');
        return;
    }
    const selected = await vscode.window.showQuickPick(dirs, {
        placeHolder: 'Select a project directory'
    });
    if (selected) {
        const targetPath = path.join(scriptPath, selected);
        const normalizedPath = targetPath.replace(/\\/g, '/');
        // Set working directory in R
        await executeRCode(`setwd("${normalizedPath}")`);
        // Open folder in explorer
        const uri = vscode.Uri.file(targetPath);
        await vscode.commands.executeCommand('revealInExplorer', uri);
        vscode.window.showInformationMessage(`✓ Switched to project: ${selected}`);
    }
}
/**
 * Go to data directory version of current location
 */
async function goToData() {
    if (!validateConfig()) {
        return;
    }
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showWarningMessage('No active file open');
        return;
    }
    const currentFile = editor.document.uri.fsPath;
    const currentDir = path.dirname(currentFile);
    if (!isScriptPath(currentFile)) {
        vscode.window.showWarningMessage('Current file is not in script sandbox');
        return;
    }
    const { dataPath } = getConfig();
    const relativePath = getRelativePath(currentDir);
    const targetPath = relativePath === '.' ? dataPath : path.join(dataPath, relativePath);
    const normalizedPath = targetPath.replace(/\\/g, '/');
    await executeRCode(`setwd("${normalizedPath}")`);
    await revealDirectoryInExplorer(targetPath);
    vscode.window.showInformationMessage(`✓ Changed to data directory: ${targetPath}`);
}
/**
 * Open both script and data folders in workspace as a multi-root workspace
 */
async function openBothFolders() {
    if (!validateConfig()) {
        return;
    }
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showWarningMessage('No active file open');
        return;
    }
    const currentFile = editor.document.uri.fsPath;
    const currentDir = path.dirname(currentFile);
    const { scriptPath, dataPath } = getConfig();
    // Determine the relative path from the file
    const relativePath = getRelativePath(currentDir);
    // Calculate both script and data paths for the current location
    const scriptFolder = relativePath === '.' ? scriptPath : path.join(scriptPath, relativePath);
    const dataFolder = relativePath === '.' ? dataPath : path.join(dataPath, relativePath);
    console.log('[Positron Sandbox] Adding folders to workspace:');
    console.log('[Positron Sandbox]   Script:', scriptFolder);
    console.log('[Positron Sandbox]   Data:', dataFolder);
    // Get current workspace folders
    const currentFolders = vscode.workspace.workspaceFolders || [];
    // Create workspace folder entries
    const scriptUri = vscode.Uri.file(scriptFolder);
    const dataUri = vscode.Uri.file(dataFolder);
    // Generate names for the folders
    const scriptName = relativePath === '.' ? 'Script Sandbox' : `Scripts: ${relativePath}`;
    const dataName = relativePath === '.' ? 'Data Sandbox' : `Data: ${relativePath}`;
    // Check if folders are already in workspace
    let scriptFolderIndex = -1;
    let dataFolderIndex = -1;
    currentFolders.forEach((f, index) => {
        const normalizedPath = normalizePath(f.uri.fsPath);
        if (normalizedPath === normalizePath(scriptFolder)) {
            scriptFolderIndex = index;
        }
        if (normalizedPath === normalizePath(dataFolder)) {
            dataFolderIndex = index;
        }
    });
    const scriptExists = scriptFolderIndex !== -1;
    const dataExists = dataFolderIndex !== -1;
    let changes = [];
    // If script folder exists but needs renaming
    if (scriptExists && currentFolders[scriptFolderIndex].name !== scriptName) {
        vscode.workspace.updateWorkspaceFolders(scriptFolderIndex, 1, { uri: scriptUri, name: scriptName });
        changes.push(`renamed script folder to "${scriptName}"`);
        console.log('[Positron Sandbox] Renamed script folder:', scriptName);
    }
    // If data folder exists but needs renaming
    if (dataExists && currentFolders[dataFolderIndex].name !== dataName) {
        vscode.workspace.updateWorkspaceFolders(dataFolderIndex, 1, { uri: dataUri, name: dataName });
        changes.push(`renamed data folder to "${dataName}"`);
        console.log('[Positron Sandbox] Renamed data folder:', dataName);
    }
    // Add script folder if it doesn't exist
    if (!scriptExists) {
        const success = vscode.workspace.updateWorkspaceFolders(currentFolders.length, 0, { uri: scriptUri, name: scriptName });
        if (success) {
            changes.push('added script folder');
            console.log('[Positron Sandbox] Added script folder:', scriptName);
        }
    }
    // Add data folder if it doesn't exist
    if (!dataExists) {
        const updatedFolders = vscode.workspace.workspaceFolders || [];
        const success = vscode.workspace.updateWorkspaceFolders(updatedFolders.length, 0, { uri: dataUri, name: dataName });
        if (success) {
            changes.push('added data folder');
            console.log('[Positron Sandbox] Added data folder:', dataName);
        }
    }
    if (changes.length > 0) {
        vscode.window.showInformationMessage(`✓ Workspace updated: ${changes.join(', ')}`);
    }
    else {
        vscode.window.showInformationMessage('Both folders already in workspace with correct names');
    }
}
/**
 * Go to script directory version of current location
 */
async function goToScript() {
    if (!validateConfig()) {
        return;
    }
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showWarningMessage('No active file open');
        return;
    }
    const currentFile = editor.document.uri.fsPath;
    const currentDir = path.dirname(currentFile);
    if (!isDataPath(currentFile)) {
        vscode.window.showWarningMessage('Current file is not in data sandbox');
        return;
    }
    const { scriptPath } = getConfig();
    const relativePath = getRelativePath(currentDir);
    const targetPath = relativePath === '.' ? scriptPath : path.join(scriptPath, relativePath);
    const normalizedPath = targetPath.replace(/\\/g, '/');
    await executeRCode(`setwd("${normalizedPath}")`);
    await revealDirectoryInExplorer(targetPath);
    vscode.window.showInformationMessage(`✓ Changed to script directory: ${targetPath}`);
}
/**
 * Activate the extension
 */
function activate(context) {
    console.log('Positron Sandbox Workflow extension is now active');
    // Reset toggle state when active editor changes (user switches files)
    context.subscriptions.push(vscode.window.onDidChangeActiveTextEditor(() => {
        lastSwitchedTo = null;
        console.log('[Positron Sandbox] Active editor changed, reset toggle state');
    }));
    // Register commands
    context.subscriptions.push(vscode.commands.registerCommand('positron-sandbox.switchDirectory', switchDirectory));
    context.subscriptions.push(vscode.commands.registerCommand('positron-sandbox.syncFolders', syncFolders));
    context.subscriptions.push(vscode.commands.registerCommand('positron-sandbox.selectProject', selectProject));
    context.subscriptions.push(vscode.commands.registerCommand('positron-sandbox.goToData', goToData));
    context.subscriptions.push(vscode.commands.registerCommand('positron-sandbox.goToScript', goToScript));
    context.subscriptions.push(vscode.commands.registerCommand('positron-sandbox.openBothFolders', openBothFolders));
}
/**
 * Deactivate the extension
 */
function deactivate() { }
//# sourceMappingURL=extension.js.map