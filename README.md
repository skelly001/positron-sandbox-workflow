# Positron Sandbox Workflow

A VSCode/Positron extension for collaborative data science with dual-sandbox workflow.

## 🚀 Quick Start

**New to this extension?** → See **[HOW_TO_RUN.md](HOW_TO_RUN.md)** for a simple guide on how to load and test the extension.

**TL;DR**:
1. Open this folder in VSCode: `code positron-sandbox-workflow`
2. Press **F5**
3. Use commands in the new window that opens

## Features

- **Switch Directories**: Quickly toggle between script sandbox (git-tracked) and data sandbox (OneDrive-shared)
  - **New in v0.1.5**: Multi-root workspace support - view both sandboxes side-by-side!
- **Dual Workspace View**: Open corresponding script and data folders in workspace simultaneously
- **Folder Sync**: Automatically maintain identical folder structures between sandboxes
- **Project Selection**: Navigate to different projects via command palette
- **Keyboard Shortcuts**: Fast switching with customizable keybindings

## Requirements

- **VSCode** or **Positron IDE**
- **R** with the `POSITRON.SANDBOX` package installed
- **Required R packages**: glue, stringr, crayon, this.path, rprojroot

## Installation

### 1. Install the R Package

```r
# Install dependencies
install.packages(c("glue", "stringr", "crayon", "this.path", "rprojroot"))

# Install POSITRON.SANDBOX package
devtools::install_local("path/to/POSITRON.SANDBOX")
```

### 2. Install the VSCode Extension

Option A: Install from VSIX file (recommended for testing)
1. Download the `.vsix` file
2. Open VSCode/Positron
3. Go to Extensions view (Ctrl+Shift+X)
4. Click `...` menu → `Install from VSIX...`
5. Select the downloaded file

Option B: Build from source
```bash
cd positron-sandbox-workflow
npm install
npm run compile
npm run package
```

### 3. Configure Paths

Add to your VSCode `settings.json`:

```json
{
  "positron.sandbox.scriptPath": "C:/Users/username/dev/r_script_sandbox",
  "positron.sandbox.dataPath": "C:/Users/username/OneDrive - PNNL/Documents/data_sandbox"
}
```

Or set environment variables in `.Renviron`:
```
SCRIPT_PATH=C:/Users/username/dev/r_script_sandbox
DATA_PATH=C:/Users/username/OneDrive - PNNL/Documents/data_sandbox
```

## Usage

### Commands

Open the Command Palette (Ctrl+Shift+P) and search for:

- **Sandbox: Switch Script ↔ Data Directory** - Toggle between corresponding directories
- **Sandbox: Open Both Script & Data Folders in Workspace** - View both sandboxes side-by-side
- **Sandbox: Synchronize Folder Structure** - Mirror folder structure from script to data
- **Sandbox: Select Project** - Choose a project from the script sandbox
- **Sandbox: Go to Data Directory** - Navigate to data version of current location
- **Sandbox: Go to Script Directory** - Navigate to script version of current location

### Keyboard Shortcuts

- `Ctrl+Alt+D` (Mac: `Cmd+Alt+D`) - Switch between script and data directories
- `Ctrl+Alt+B` (Mac: `Cmd+Alt+B`) - Open both script & data folders in workspace
- `Ctrl+Alt+Y` (Mac: `Cmd+Alt+Y`) - Synchronize folder structure

## Workflow Example

### Option 1: Directory Switching (Traditional)
1. **Start in script sandbox**: Work on your R script in `r_script_sandbox/project1/analysis/`
2. **Run synchronization**: Press `Ctrl+Alt+Y` to ensure matching folders exist
3. **Switch to data**: Press `Ctrl+Alt+D` to jump to `data_sandbox/project1/analysis/`
4. **Work is saved**: Output files go to data sandbox, code stays in script sandbox
5. **Switch back**: Press `Ctrl+Alt+D` again to return to script sandbox

### Option 2: Multi-Root Workspace (New in v0.1.5)
1. **Start in script sandbox**: Work on your R script in `r_script_sandbox/project1/analysis/`
2. **Open both folders**: Press `Ctrl+Alt+B` to add both sandboxes to workspace
3. **View side-by-side**: See both script and data folders in the file explorer
4. **Navigate freely**: Click between folders without switching working directory
5. **Switch when needed**: Use `Ctrl+Alt+D` to change R working directory

## How It Works

The extension:
1. Detects your current file location
2. Calculates the corresponding path in the other sandbox
3. Executes R code to change the working directory
4. Shows notifications for feedback

The workflow separates concerns:
- **Script Sandbox**: R code, tracked by git, shared via GitHub
- **Data Sandbox**: Output files, shared via OneDrive, ignored by git

Both maintain identical folder structures, making navigation seamless.

## Comparison with RStudio ADDINS.PNNL

| Feature | RStudio Version | Positron Version |
|---------|----------------|------------------|
| Directory switching | ✓ `switch_data_script_wd()` | ✓ Command palette + shortcut |
| Folder sync | ✓ `synchronize_folder_structure()` | ✓ Same function, VSCode UI |
| Project selection | ✓ Shiny GUI | ✓ VSCode QuickPick |
| File pane navigation | ✓ `rstudioapi::filesPaneNavigate()` | ⚠️ Limited (OS reveal only) |
| Current file detection | ✓ `rstudioapi::getSourceEditorContext()` | ✓ VSCode API |
| Keyboard shortcuts | ✓ RStudio addins | ✓ VSCode keybindings |

## Troubleshooting

### "POSITRON.SANDBOX package not found"
Install the R package: `devtools::install_local("path/to/POSITRON.SANDBOX")`

### "Script path does not exist"
Check your settings.json and ensure paths use forward slashes

### "No active file open"
Some commands require an open R file. Open a .R file first.

### Extension doesn't load
Check the Output panel (View → Output → Positron Sandbox Workflow) for errors

## Development

```bash
# Install dependencies
npm install

# Compile TypeScript
npm run compile

# Watch mode (auto-compile on changes)
npm run watch

# Package extension
npm run package
```

## License

Artistic-2.0

## Authors

PNNL Data Science Team
