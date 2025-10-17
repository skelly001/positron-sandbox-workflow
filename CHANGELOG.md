# Changelog

## [0.1.5] - 2025-10-16

### Added
- **Multi-root workspace support**: New command "Sandbox: Open Both Script & Data Folders in Workspace"
  - Opens corresponding script and data folders side-by-side in workspace
  - Keyboard shortcut: Ctrl+Alt+B (Cmd+Alt+B on Mac)
  - Automatically detects which folders are already in workspace
  - Names folders clearly as "Script: [path]" and "Data: [path]"
  - Solves file explorer navigation issues by showing both sandboxes simultaneously

### Changed
- **Keyboard shortcuts updated** to avoid conflicts with VSCode defaults:
  - Switch Directory: Ctrl+Shift+S → **Ctrl+Alt+D** (Cmd+Alt+D on Mac)
  - Sync Folders: Ctrl+Shift+Y → **Ctrl+Alt+Y** (Cmd+Alt+Y on Mac)
  - Previous shortcuts conflicted with "Save All" when console had focus
  - New shortcuts work consistently regardless of focus location

### Technical Details
- Multi-root workspace implementation uses `vscode.workspace.updateWorkspaceFolders()` API
- Maintains existing workspace folders while adding script/data pairs
- Intelligently avoids duplicate folders in workspace
- Calculates correct relative paths for subdirectories

## [0.1.4] - 2025-10-16

### Fixed
- **Critical**: Fixed toggle functionality for switching directories
  - Extension now tracks last switched location (toggle state)
  - Can now toggle back and forth: script → data → script → data...
  - Previous version failed with "not in data sandbox" after first switch
  - Toggle state resets when you switch to a different file

### Changed
- Switch command now uses stateful toggle instead of file location only
- Better debug logging shows toggle state and decision logic
- More reliable switching behavior matches user expectations

### How It Works
- First switch: Uses file location to determine direction
- Subsequent switches: Toggles between script ↔ data
- Switching files: Resets toggle state automatically

## [0.1.3] - 2025-10-16

### Added
- **File explorer navigation** when switching directories
  - VSCode file explorer now navigates to the corresponding folder
  - Uses multiple strategies for maximum compatibility
  - Strategy 1: `revealInExplorer` command (most reliable)
  - Strategy 2: Opens a file in the directory to reveal it
  - Strategy 3: Focuses file explorer as fallback
- File explorer navigation for all directory commands:
  - Switch Script ↔ Data Directory
  - Go to Data Directory
  - Go to Script Directory

### Changed
- Improved user experience - no need to manually navigate file explorer
- Debug logging shows which reveal strategy succeeded

## [0.1.2] - 2025-10-16

### Fixed
- **Critical**: Fixed error when R file is in root directory of sandbox
  - Previously failed with "Current file is not in script or data sandbox"
  - Now handles root directory files correctly
  - `getRelativePath()` returns '.' for root instead of empty string
  - `getCorrespondingPath()` maps '.' to root of corresponding sandbox

### Added
- Enhanced debug logging with detailed path information
  - Shows normalized paths for easier troubleshooting
  - Logs relative path calculation
  - Clear section headers in debug output
- FIX_NOTES.md explaining root directory issue and solution

### Changed
- Debug logging now more comprehensive and easier to read
- Better organized console output with section headers

## [0.1.1] - 2025-10-16

### Fixed
- **Critical**: Fixed "Current file is not in script or data sandbox" error
  - Path comparison now handles forward/backslash differences
  - Case-insensitive comparison on Windows
  - Properly removes trailing slashes
  - Uses `startsWith()` instead of `includes()` for more accurate matching

### Added
- Debug logging to help troubleshoot path issues
  - Logs current file, configured paths, and comparison results
  - Prefix: `[Positron Sandbox]` for easy filtering
- Better error messages showing actual vs. configured paths
- TROUBLESHOOTING.md guide

### Changed
- Error messages now include path details for easier debugging

## [0.1.0] - 2025-10-16

### Added
- Initial release of Positron Sandbox Workflow extension
- Command: Switch Script ↔ Data Directory (Ctrl+Shift+S)
- Command: Synchronize Folder Structure (Ctrl+Shift+Y)
- Command: Select Project
- Command: Go to Data Directory
- Command: Go to Script Directory
- Configuration: positron.sandbox.scriptPath
- Configuration: positron.sandbox.dataPath
- Full TypeScript implementation with Positron API support
- Graceful fallback to terminal when Positron API unavailable

### Fixed
- Updated dependencies to current, maintained versions
- Replaced deprecated `vsce` with `@vscode/vsce@^2.24.0`
- Updated TypeScript to `^5.3.0`
- Updated Node types to `^20.x`
- Eliminated all security vulnerabilities (npm audit shows 0 vulnerabilities)

### Known Issues
- npm install shows warnings about deprecated `inflight` and `glob` packages
  - These are transitive dependencies of @vscode/vsce
  - Safe to ignore - only affect build process, not runtime
  - Will be resolved when vsce updates its dependencies
  - See BUILD_NOTES.md for details

### Dependencies
- @posit-dev/positron: ^0.1.0 (optional runtime)
- @types/node: ^20.x (dev)
- @types/vscode: ^1.74.0 (dev)
- @vscode/vsce: ^2.24.0 (dev)
- typescript: ^5.3.0 (dev)

### Documentation
- README.md - Extension overview and usage
- BUILD_NOTES.md - Build process and dependency warnings
- CHANGELOG.md - This file

### Companion Package
Works with POSITRON.SANDBOX R package (v0.1.0)

### Testing
Tested with:
- Positron IDE 2025.06.0+
- VSCode 1.74.0+
- Node.js 20.x
- npm 10.x
- Windows 11
