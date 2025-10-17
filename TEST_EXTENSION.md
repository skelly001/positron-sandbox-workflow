# How to Test the Extension

## Quick Start: Development Mode

### Step 1: Open Extension Project
```bash
# In terminal or PowerShell
code "C:/Users/kell343/dev/positron-sandbox-workflow"
```

Or manually:
- File → Open Folder
- Select: `C:\Users\kell343\dev\positron-sandbox-workflow`
- Click "Select Folder"

### Step 2: Launch Extension Development Host

**Press F5** (or Run → Start Debugging)

What happens:
1. ✅ VSCode/Positron compiles the extension (if needed)
2. ✅ Opens a new window titled `[Extension Development Host]`
3. ✅ Loads your extension in that window
4. ✅ Shows Debug Console in original window

### Step 3: Verify Extension Loaded

In the **original window** (Debug Console):
Look for:
```
Positron Sandbox Workflow extension is now active
```

If you see this → ✅ Extension loaded successfully!

### Step 4: Test Commands

**In the Extension Development Host window** (the NEW window):

1. Open the test R file:
   - File → Open Folder
   - Navigate to: `C:\Users\kell343\dev\r_script_sandbox2_vscode_test`
   - Open: `project1/analysis/test_script.R`

2. Open Command Palette (`Ctrl+Shift+P`)

3. Type: "Sandbox"

4. You should see:
   ```
   Sandbox: Switch Script ↔ Data Directory
   Sandbox: Synchronize Folder Structure
   Sandbox: Select Project
   Sandbox: Go to Data Directory
   Sandbox: Go to Script Directory
   ```

5. Try a command:
   - Select "Sandbox: Synchronize Folder Structure"
   - Should see notification about sync

### Step 5: Test Keyboard Shortcut

With `test_script.R` open:
- Press `Ctrl+Shift+Y`
- Should trigger folder sync

## Common Confusion Points

### "I pressed F5 but don't see the extension in Extensions tab"

**Answer**: The extension won't appear in the Extensions tab of the Extension Development Host window. Instead:
- ✅ Commands appear in Command Palette (Ctrl+Shift+P)
- ✅ Keyboard shortcuts work
- ✅ Debug Console shows it's active

The Extensions tab only shows *installed* extensions, not the one being debugged.

### "Where is the Extension Development Host window?"

**Answer**: It's a completely new VSCode/Positron window that opens when you press F5.

Look for:
- Window title: `[Extension Development Host]`
- Usually opens on top of your current window
- Has a different color theme (slightly purple tint)

### "I see errors in Debug Console"

**Answer**: Check common errors:

**Error**: `Cannot find module '@posit-dev/positron'`
- **Fix**: The extension handles this gracefully (it's optional)
- Should still work, just won't use Positron-specific features

**Error**: `Activating extension failed`
- **Fix**: Check `out/extension.js` exists
- Run: `npm run compile` again

**Error**: TypeScript errors
- **Fix**: Check `src/extension.ts` for syntax errors
- Verify: `tsconfig.json` is correct

## Visual Guide

### What You Should See:

**Original Window (where you pressed F5)**:
```
┌─────────────────────────────────────┐
│  VSCode/Positron                    │
│  positron-sandbox-workflow/         │
│                                      │
│  [Shows your source code]           │
│                                      │
│  Debug Console (bottom):            │
│  > Positron Sandbox Workflow is... │
└─────────────────────────────────────┘
```

**Extension Development Host Window (new window)**:
```
┌─────────────────────────────────────┐
│  [Extension Development Host]       │
│  r_script_sandbox2_vscode_test/     │
│                                      │
│  [Use extension here]               │
│                                      │
│  Ctrl+Shift+P → See commands        │
└─────────────────────────────────────┘
```

## Verification Checklist

After pressing F5:

- [ ] New window opened with `[Extension Development Host]` in title
- [ ] Original window shows Debug Console at bottom
- [ ] Debug Console shows "extension is now active" message
- [ ] In Extension Development Host: Ctrl+Shift+P shows "Sandbox" commands
- [ ] Can open R files in Extension Development Host
- [ ] Commands execute without errors

## If Something Goes Wrong

### Extension doesn't activate

1. Check you have an R file open (`.R` extension)
2. Look in Debug Console for errors
3. Verify compilation: `ls out/extension.js`

### Commands don't appear

1. Make sure you're in Extension Development Host window
2. Try closing and reopening Command Palette
3. Open an R file first (activates extension)

### Can't see Extension Development Host

1. Check taskbar for new VSCode window
2. Try Alt+Tab to find it
3. Check if it opened on another monitor

## Alternative: Package and Install

If F5 doesn't work, try installing as VSIX:

```bash
# 1. Create package
npm run package

# 2. Install in VSCode
# Extensions view → ... menu → Install from VSIX
# Select: positron-sandbox-workflow-0.1.0.vsix

# 3. Reload VSCode
# Ctrl+Shift+P → "Reload Window"
```

Now it's permanently installed (shows in Extensions tab).

## Success Indicators

You know it's working when:

✅ Commands appear in Command Palette
✅ Keyboard shortcuts work (Ctrl+Shift+S, Ctrl+Shift+Y)
✅ Executing commands shows notifications
✅ R working directory changes when switching
✅ Folder sync creates directories

## Next Steps

Once verified it loads:
1. Follow TESTING_GUIDE.md for comprehensive tests
2. Try all commands
3. Test keyboard shortcuts
4. Verify configuration settings work

## Quick Command Test

In Extension Development Host, try:

```
1. Ctrl+Shift+P → "Sandbox: Synchronize Folder Structure"
   Expected: Success notification

2. Ctrl+Shift+P → "Sandbox: Select Project"
   Expected: QuickPick shows projects

3. Ctrl+Shift+S (with R file open)
   Expected: Switches directories
```

If all three work → ✅ Extension is fully functional!
