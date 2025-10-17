# File Explorer Navigation Feature

## Overview

As of version 0.1.3, when you switch directories, the VSCode/Positron file explorer automatically navigates to show the corresponding folder!

## How It Works

### Before (v0.1.2 and earlier)
When switching directories:
- ✅ R working directory changed (via `setwd()`)
- ❌ File explorer stayed where it was
- 😐 User had to manually navigate in file explorer

### Now (v0.1.3+)
When switching directories:
- ✅ R working directory changes (via `setwd()`)
- ✅ **File explorer automatically navigates to the folder**
- 😊 Complete context switch - both R and UI

## Commands with File Explorer Navigation

All these commands now navigate the file explorer:

### 1. Switch Script ↔ Data Directory (`Ctrl+Shift+S`)
- Switches R working directory
- **Navigates file explorer to corresponding folder**

### 2. Go to Data Directory
- Changes R to data directory
- **Shows data folder in explorer**

### 3. Go to Script Directory
- Changes R to script directory
- **Shows script folder in explorer**

### 4. Select Project
- Already had this feature
- Now consistent across all commands

## Implementation Details

### Multiple Strategies for Compatibility

The extension tries 3 strategies in order:

#### Strategy 1: `revealInExplorer` (Preferred)
```typescript
await vscode.commands.executeCommand('revealInExplorer', uri);
```
- Most reliable method
- Works in VSCode and Positron
- Shows the folder in the file tree

#### Strategy 2: Open File in Directory (Fallback)
```typescript
// Find an R file (or any file) in the directory
// Open it briefly to reveal the directory
// Close the preview tab
```
- Works when `revealInExplorer` isn't available
- Clever workaround for some environments
- Automatically closes the opened file

#### Strategy 3: Focus Explorer (Last Resort)
```typescript
await vscode.commands.executeCommand('workbench.files.action.focusFilesExplorer');
```
- Just focuses the file explorer panel
- User still in the right context
- Better than nothing!

### Debug Logging

Check the Debug Console to see which strategy succeeded:

```
[Positron Sandbox] Revealed in explorer using revealInExplorer
```

Or:

```
[Positron Sandbox] revealInExplorer failed, trying alternative...
[Positron Sandbox] Revealed by opening file in directory
```

## User Experience Flow

### Example: Switching from Script to Data

**Before (without file explorer navigation)**:
1. You're in: `r_script_sandbox/project1/analysis/`
2. File explorer shows: `r_script_sandbox/project1/analysis/`
3. Press `Ctrl+Shift+S`
4. R working directory changes to: `data_sandbox/project1/analysis/`
5. File explorer still shows: `r_script_sandbox/project1/analysis/` ← Confusing!
6. You manually navigate explorer to `data_sandbox/...`

**Now (with file explorer navigation)**:
1. You're in: `r_script_sandbox/project1/analysis/`
2. File explorer shows: `r_script_sandbox/project1/analysis/`
3. Press `Ctrl+Shift+S`
4. R working directory changes to: `data_sandbox/project1/analysis/`
5. **File explorer automatically shows: `data_sandbox/project1/analysis/`** ← Perfect!
6. Everything in sync!

## Benefits

### 1. Reduced Cognitive Load
- Don't have to remember which sandbox you're in
- Visual confirmation of the switch
- File explorer matches R environment

### 2. Faster Workflow
- No manual navigation needed
- See files in current directory immediately
- One action does everything

### 3. Fewer Mistakes
- Can't accidentally save to wrong directory
- Visual cues prevent confusion
- File path always visible in explorer

### 4. Better Context
- See what files exist in current location
- Easy to verify sync worked
- Can immediately create/edit files

## Testing the Feature

### Test 1: Basic Switch

1. Open file in script sandbox
2. Note file explorer location
3. Press `Ctrl+Shift+S`
4. **Verify**:
   - R console shows `setwd(...)` to data directory
   - **File explorer shows data sandbox folder**
   - Notification confirms switch

5. Press `Ctrl+Shift+S` again
6. **Verify**:
   - R console shows `setwd(...)` to script directory
   - **File explorer shows script sandbox folder**
   - Back where you started

### Test 2: Nested Directories

1. Open file in `r_script_sandbox/project1/analysis/`
2. Press `Ctrl+Shift+S`
3. **Verify**: Explorer shows `data_sandbox/project1/analysis/`
4. Check the folder structure is highlighted correctly

### Test 3: Root Directory

1. Open file in `r_script_sandbox/` (root)
2. Press `Ctrl+Shift+S`
3. **Verify**: Explorer shows `data_sandbox/` (root)

### Test 4: Verify Debug Logs

1. Open Debug Console (View → Debug Console)
2. Switch directories
3. Look for:
   ```
   [Positron Sandbox] Revealed in explorer using revealInExplorer
   ```
4. Confirms which strategy worked

## Troubleshooting

### File Explorer Doesn't Navigate

**Check Debug Console** for messages:

**If you see**:
```
[Positron Sandbox] Revealed in explorer using revealInExplorer
```
→ Should be working! Check if file explorer panel is visible

**If you see**:
```
[Positron Sandbox] All reveal strategies failed: ...
```
→ This is a Positron/VSCode API limitation
→ File explorer navigation may not be available in your environment

**Workarounds**:
1. Manually navigate file explorer (still works)
2. Use the folder path shown in notification
3. Look at R working directory: `getwd()`

### Explorer Shows Wrong Folder

**Possible causes**:
1. Multiple folders open in workspace
2. Delay in UI update
3. Different file explorer panel focused

**Solutions**:
1. Wait a moment - UI updates can be async
2. Click file explorer to ensure it's focused
3. Try the command again

### Explorer Opens File Instead of Just Folder

This is **Strategy 2** in action (fallback method):
- Opens a file to reveal the directory
- Automatically closes it after 500ms
- Normal behavior when `revealInExplorer` unavailable

## Configuration

### No Configuration Needed!

The feature works automatically with all directory switching commands.

### Disable (if desired)

Currently no setting to disable. If you prefer no file explorer navigation, you can:
1. Ignore the explorer navigation
2. Keep working in R console only
3. File a feature request for a setting

## Comparison with RStudio

### RStudio (ADDINS.PNNL)
```r
switch_data_script_wd()
# → Changes R working directory
# → Navigates Files pane via rstudioapi::filesPaneNavigate()
```

### Positron (This Extension)
```typescript
Ctrl+Shift+S
// → Changes R working directory
// → Navigates file explorer via multiple VSCode API calls
```

**Result**: Same user experience, different implementation!

## Technical Notes

### Why Multiple Strategies?

VSCode/Positron extensions run in different contexts:
- `revealInExplorer` - Not always available
- File opening - Works in more contexts
- Focus explorer - Always available

Using all three ensures maximum compatibility.

### Performance

- All strategies are async (non-blocking)
- Failures are caught and logged (don't break command)
- No user-visible delays

### Future Improvements

Potential enhancements:
- Option to disable file explorer navigation
- Remember last successful strategy
- Expand folder tree automatically
- Highlight specific files in destination

## Summary

File explorer navigation makes directory switching **seamless**:
- ✅ R working directory changes
- ✅ File explorer navigates automatically
- ✅ Visual confirmation of switch
- ✅ Complete context change
- ✅ No manual navigation needed

**Update**: Just reload Extension Development Host to get this feature!

```
Ctrl+Shift+P → "Reload Window"
```

Then try `Ctrl+Shift+S` - your file explorer should navigate with you! 🎉
