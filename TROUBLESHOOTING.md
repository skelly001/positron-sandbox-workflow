# Troubleshooting Guide

## "Current file is not in script or data sandbox" Error

### Symptoms
- You have a file open in the script sandbox
- Try to switch directories (Ctrl+Shift+S)
- Get error: "Current file is not in script or data sandbox"

### Root Cause
This was caused by path comparison issues:
- Windows uses backslashes (`\`), configs might use forward slashes (`/`)
- Case sensitivity differences (C: vs c:)
- Trailing slashes in configuration

### Fix Applied (v0.1.1)
The extension now:
✅ Normalizes all paths before comparison
✅ Handles backslash/forward slash differences
✅ Performs case-insensitive comparison on Windows
✅ Removes trailing slashes

### How to Update
If you're seeing this error:

1. **Recompile the extension**:
   ```bash
   cd "C:/Users/kell343/dev/positron-sandbox-workflow"
   npm run compile
   ```

2. **Reload the Extension Development Host**:
   - In the Extension Development Host window: Ctrl+Shift+P
   - Type "Reload Window"
   - Or just close it and press F5 again in the main window

### Verify the Fix
With the fix applied, the error message now shows more detail:
```
Current file is not in script or data sandbox.
File: C:\actual\path
Script: C:\configured\script\path
Data: C:\configured\data\path
```

This helps identify configuration mismatches.

### Debug Logging
The extension now logs detailed path information to the Debug Console:

```
[Positron Sandbox] Current file: C:\Users\...\test_script.R
[Positron Sandbox] Current dir: C:\Users\...\analysis
[Positron Sandbox] Script path: C:/Users/.../r_script_sandbox2_vscode_test
[Positron Sandbox] Data path: C:/Users/.../data_sandbox2_vscode_test
[Positron Sandbox] Is script path? true
[Positron Sandbox] Is data path? false
```

Check the Debug Console (in the original window) to see these logs.

---

## Other Common Issues

### Issue: Commands don't appear in Command Palette

**Symptoms**: Press Ctrl+Shift+P, type "Sandbox", nothing shows

**Solutions**:
1. **Open an R file** - Extension activates `onLanguage:r`
   - Open any `.R` file
   - Try command palette again

2. **Check Extension Development Host**
   - Are you in the right window?
   - Look for `[Extension Development Host]` in title

3. **Check Debug Console for errors**
   - Look for "extension is now active"
   - Look for activation errors

### Issue: "Please configure Script Path and Data Path"

**Symptoms**: Commands fail with configuration error

**Solutions**:

**Option 1: VSCode Settings**
1. Press Ctrl+, (Settings)
2. Click "Open Settings (JSON)" (top right icon)
3. Add:
   ```json
   {
     "positron.sandbox.scriptPath": "C:/Users/kell343/dev/r_script_sandbox2_vscode_test",
     "positron.sandbox.dataPath": "C:/Users/kell343/OneDrive - PNNL/Documents/data_sandbox2_vscode_test"
   }
   ```

**Important**: Use forward slashes `/`, not backslashes `\`

**Option 2: Environment Variables**
Set in `.Renviron`:
```
SCRIPT_PATH=C:/Users/kell343/dev/r_script_sandbox2_vscode_test
DATA_PATH=C:/Users/kell343/OneDrive - PNNL/Documents/data_sandbox2_vscode_test
```

**Verify Configuration**:
Check Debug Console for:
```
[Positron Sandbox] Script path: C:/Users/.../r_script_sandbox2_vscode_test
[Positron Sandbox] Data path: C:/Users/.../data_sandbox2_vscode_test
```

### Issue: "Package POSITRON.SANDBOX not found"

**Symptoms**: Folder sync fails with package error

**Solutions**:
1. Install the R package:
   ```r
   devtools::install("C:/Users/kell343/dev/POSITRON.SANDBOX")
   ```

2. Verify installation:
   ```r
   library(POSITRON.SANDBOX)
   ```

3. Reload Extension Development Host

### Issue: Keyboard shortcuts don't work

**Symptoms**: Ctrl+Shift+S does nothing

**Solutions**:
1. **Check you have an R file open**
   - Shortcut is `when: editorLangId == r`
   - Must have focus on `.R` file

2. **Check for conflicts**:
   - Ctrl+K Ctrl+S (Keyboard Shortcuts)
   - Search for "Ctrl+Shift+S"
   - Look for conflicts

3. **Try command palette first**:
   - Ctrl+Shift+P → "Sandbox: Switch..."
   - If that works, it's just a keybinding issue

### Issue: Working directory doesn't change in R

**Symptoms**: Command runs but `getwd()` still shows old path

**Solutions**:
1. **Check R console is active**:
   - Extension sends `setwd()` to R
   - R must be running

2. **Look for errors in R console**:
   - Path doesn't exist?
   - Permission denied?

3. **Check Debug Console**:
   - Look for "Error executing R code"
   - See what command was sent

### Issue: Extension doesn't activate

**Symptoms**: Debug Console shows no "extension is now active" message

**Solutions**:
1. **Check compilation**:
   ```bash
   ls out/extension.js
   # Should exist
   ```

2. **Look for activation errors in Debug Console**:
   ```
   Error: Cannot find module ...
   Extension activation failed
   ```

3. **Try recompiling**:
   ```bash
   npm run compile
   ```

4. **Restart Extension Development Host**:
   - Close Extension Development Host window
   - Press F5 in main window again

---

## Path Configuration Best Practices

### ✅ Good Path Formats

```json
{
  "positron.sandbox.scriptPath": "C:/Users/username/dev/r_script_sandbox",
  "positron.sandbox.dataPath": "C:/Users/username/OneDrive/data_sandbox"
}
```

**Key points**:
- ✅ Use forward slashes `/`
- ✅ No trailing slashes
- ✅ Absolute paths
- ✅ Use actual drive letters

### ❌ Bad Path Formats

```json
{
  "positron.sandbox.scriptPath": "C:\\Users\\username\\dev\\r_script_sandbox\\",
  "positron.sandbox.dataPath": "~/OneDrive/data_sandbox"
}
```

**Problems**:
- ❌ Backslashes need escaping in JSON
- ❌ Trailing slash causes issues
- ❌ Tilde `~` not expanded in VSCode settings

### Verifying Paths Exist

```bash
# Check script path exists
ls "C:\Users\kell343\dev\r_script_sandbox2_vscode_test"

# Check data path exists
ls "C:\Users\kell343\OneDrive - PNNL\Documents\data_sandbox2_vscode_test"
```

Both should show directory contents without errors.

---

## Debug Checklist

When something doesn't work:

### 1. Extension Loading
- [ ] Extension Development Host window opened
- [ ] Debug Console shows "extension is now active"
- [ ] No activation errors in Debug Console

### 2. Configuration
- [ ] Paths set in settings.json or .Renviron
- [ ] Paths use forward slashes
- [ ] Paths exist (verified with ls/dir)
- [ ] No trailing slashes

### 3. File Context
- [ ] R file (.R extension) is open
- [ ] File is in script or data sandbox
- [ ] File has focus in editor

### 4. R Environment
- [ ] R is running in Positron
- [ ] POSITRON.SANDBOX package installed
- [ ] Can execute commands in R console

### 5. Commands
- [ ] Commands appear in Command Palette
- [ ] Can execute without errors
- [ ] Check Debug Console for detailed logs

---

## Getting Detailed Logs

### Enable Debug Logging

The extension now logs detailed information. To see it:

1. **Open Debug Console** (in original window, not Extension Development Host)
   - View → Debug Console

2. **Look for `[Positron Sandbox]` messages**

3. **When switching directories**, you'll see:
   ```
   [Positron Sandbox] Current file: ...
   [Positron Sandbox] Current dir: ...
   [Positron Sandbox] Script path: ...
   [Positron Sandbox] Data path: ...
   [Positron Sandbox] Is script path? true/false
   [Positron Sandbox] Is data path? true/false
   ```

### Filter Console Output

Click the filter icon in Debug Console and enter: `Positron Sandbox`

This shows only messages from your extension.

---

## Common Error Messages Explained

### "No active file open"
- **Meaning**: No file is currently open in editor
- **Fix**: Open a file first

### "Current file is not in script or data sandbox"
- **Meaning**: File path doesn't match scriptPath or dataPath
- **Fix**: Check configuration, verify paths match
- **Debug**: Look at the file path shown in error vs. your config

### "Please configure Script Path and Data Path"
- **Meaning**: Configuration is empty or not set
- **Fix**: Add to settings.json or .Renviron

### "Script path does not exist: ..."
- **Meaning**: Configured path doesn't exist on filesystem
- **Fix**: Create directory or fix typo in config

### "No projects found in script sandbox"
- **Meaning**: Script sandbox has no subdirectories
- **Fix**: Create project folders or verify scriptPath

---

## Still Having Issues?

If none of these solutions work:

1. **Check all paths in Debug Console logs**
2. **Verify configuration with**:
   ```typescript
   // In Debug Console (while extension is active)
   // This won't work, but check the logs when you try commands
   ```

3. **Try the commands in order**:
   - First: "Sandbox: Synchronize Folder Structure" (simplest)
   - Then: "Sandbox: Select Project"
   - Finally: "Sandbox: Switch..." (most complex)

4. **Create an issue** with:
   - Debug Console output
   - Your configuration (sanitized)
   - What command you tried
   - What error you got

---

## Version History

### v0.1.1 (Latest)
- ✅ Fixed path comparison issues
- ✅ Added debug logging
- ✅ Better error messages with path details
- ✅ Handles forward/backslash differences
- ✅ Case-insensitive path comparison on Windows

### v0.1.0
- Initial release
- Path comparison used simple string matching (caused errors)
