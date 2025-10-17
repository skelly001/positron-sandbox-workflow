# Debugging Notes - Common Console Messages

## Expected Errors You Can Ignore

### Zotero Errors ✅ SAFE TO IGNORE

```
Error setting zotero library config: {"code":-32601,"message":"Unhandled method zotero_set_library_config"}
```

**Why**: Positron tries to initialize Zotero integration on startup. If Zotero isn't installed or configured, it fails harmlessly.

**Impact**: None - doesn't affect your extension

**Fix**: Not needed - this is Positron itself, not your extension

### Other Common Positron Errors ✅ SAFE TO IGNORE

```
Error setting library config
Python kernel not found
R plot device initialization failed
Help system not configured
```

**Why**: Positron has many built-in integrations that try to initialize

**Impact**: None - these are optional Positron features

**Fix**: Not needed unless you actually want to use those specific features

## Messages from YOUR Extension

### ✅ Good Signs (Extension Working)

```
Activating extension 'pnnl.positron-sandbox-workflow'
Positron Sandbox Workflow extension is now active
```

These mean your extension loaded successfully!

### ⚠️ Warnings (Check but might be OK)

```
Could not acquire Positron API, using fallback
```

**Why**: Positron API is optional - extension works without it

**Impact**: Extension uses terminal instead of Positron runtime for R execution

**Fix**: Not needed - fallback works fine

### ❌ Real Problems (Need to Fix)

```
Error: Cannot find module '@posit-dev/positron'
```
**Fix**: This is actually OK - the extension handles this gracefully

```
Extension activation failed: [some error from your code]
```
**Fix**: Check your extension.ts code for errors

```
TypeError: Cannot read property 'fsPath' of undefined
```
**Fix**: Error in your code - check the file path logic

## How to Filter Console Output

### Filter Out Zotero Errors

In Debug Console:
1. Click the filter/funnel icon
2. Enter: `-zotero`
3. Zotero messages now hidden

### Filter to Only Your Extension

Show only messages from your extension:
1. Click filter icon
2. Enter: `positron-sandbox`

### Clear Console

- Click trash can icon in Debug Console
- Or: Ctrl+K (while console is focused)

## Verification Checklist

Your extension is working if:

- [ ] Debug Console shows "extension is now active"
- [ ] Extension Development Host window opened
- [ ] Commands appear in Command Palette (Ctrl+Shift+P → "Sandbox")
- [ ] No errors containing "positron-sandbox-workflow" in console
- [ ] Can execute commands without errors

Ignore:
- [ ] Zotero errors
- [ ] Other Positron initialization errors
- [ ] Python/R kernel messages (unless you're using them)

## Testing Commands

In Extension Development Host, try each command and check for errors:

### Test 1: Synchronize Folders

Command: "Sandbox: Synchronize Folder Structure"

**Expected in Debug Console**:
```
(Nothing - command runs silently if successful)
```

**OR** (if using R):
```
setwd("C:/Users/...")
POSITRON.SANDBOX::synchronize_folder_structure()
```

**Actual errors to watch for**:
- Configuration not found (need to set scriptPath/dataPath)
- Package not installed (need POSITRON.SANDBOX package)

### Test 2: Switch Directory

Command: "Sandbox: Switch Script ↔ Data Directory"

**Expected**:
```
setwd() command executed in R
Notification: "✓ Switched directory: script → data"
```

**Actual errors to watch for**:
- "No active file open" (need to open .R file first)
- "Not in script or data sandbox" (file must be in configured paths)

### Test 3: Select Project

Command: "Sandbox: Select Project"

**Expected**:
```
QuickPick menu appears with project list
```

**Actual errors to watch for**:
- "No projects found" (check scriptPath has subdirectories)
- "Path does not exist" (verify scriptPath in settings)

## Debug Console Color Coding

Positron uses colors to indicate message types:

- **White/Gray**: Info messages (normal)
- **Yellow**: Warnings (check but might be OK)
- **Red**: Errors (check if from your extension)

**Key**: Only worry about RED messages that mention "positron-sandbox-workflow"

## Logging from Your Extension

If you want to add your own debug messages to extension.ts:

```typescript
console.log('[Positron Sandbox] Your message here');
```

This helps distinguish your messages from Positron's built-in ones.

## Example Good Console Output

```
[Extension Host] Activating extension 'pnnl.positron-sandbox-workflow'
Positron Sandbox Workflow extension is now active
[Extension Host] Extension activated
Error setting zotero library config: ... ← IGNORE THIS
Error setting library config ← IGNORE THIS
```

**Translation**: Extension activated successfully, ignore the Positron errors below it.

## Example Bad Console Output

```
[Extension Host] Activating extension 'pnnl.positron-sandbox-workflow'
Error: Cannot find module 'something-you-need'
    at extension.js:42
Extension activation failed
```

**Translation**: Your extension has a real problem - check line 42 of extension.ts

## Common Real Issues vs. False Alarms

### False Alarm: Zotero
```
Error setting zotero library config
```
✅ Ignore - Positron feature, not your extension

### Real Issue: Module Not Found
```
Error: Cannot find module 'fs'
```
❌ Fix - Missing dependency in your extension

### False Alarm: @posit-dev/positron
```
Could not find @posit-dev/positron
```
✅ Ignore - Extension handles this gracefully

### Real Issue: Your Code
```
TypeError: Cannot read property of undefined
    at switchDirectory (extension.js:123)
```
❌ Fix - Bug in your switchDirectory function

## When to Worry

**Don't worry if**:
- Errors mention Zotero, Python, plots, help system
- Extension still activates
- Commands still work
- No errors mention your extension name

**Do worry if**:
- "Extension activation failed"
- Errors reference extension.js or extension.ts
- Commands don't appear in Command Palette
- Commands error when executed

## Quick Debug Script

Add this to your extension.ts activate function to confirm it's working:

```typescript
export function activate(context: vscode.ExtensionContext) {
    console.log('[Positron Sandbox] ✓ Extension activated successfully!');
    // ... rest of your code
}
```

Look for this message in Debug Console - if you see it, extension is working!

## Getting Help

If you see a real error (not Zotero):

1. Copy the full error message
2. Note what you were doing when it occurred
3. Check if commands still work despite the error
4. Look for the error in extension.ts code

Most errors fall into:
- Configuration issues (fix settings.json)
- Missing R package (install POSITRON.SANDBOX)
- Path problems (check scriptPath/dataPath exist)

## Summary

**TL;DR**:
- ✅ Zotero errors = Ignore completely
- ✅ Extension activated message = Everything working
- ✅ Commands appear = Extension loaded
- ❌ Activation failed = Real problem
- ❌ Errors in your code = Need to fix

Focus on whether your commands work, not on Positron's background noise!
