# Fix Notes - Root Directory Issue

## Problem Identified

Your R file is **in the root** of the sandbox:
```
c:\Users\kell343\dev\r_script_sandbox2_vscode_test\test_script.R
```

Instead of in a subdirectory like:
```
c:\Users\kell343\dev\r_script_sandbox2_vscode_test\project1\analysis\test_script.R
```

### Why This Failed

When the file is in the **root** directory:
- `path.relative(scriptPath, currentDir)` returns `""` (empty string)
- Empty string is falsy in JavaScript
- `getCorrespondingPath()` returned `null`
- Error: "Current file is not in script or data sandbox"

## Fix Applied (v0.1.2)

Updated `getRelativePath()` and `getCorrespondingPath()` to handle root directory:

```typescript
// Now returns '.' for root directory instead of empty string
return rel || '.';

// And handles '.' specially
if (relativePath === '.') {
    return dataPath;  // Return root of other sandbox
}
```

## How to Test the Fix

### 1. Reload Extension
In Extension Development Host window:
- Press `Ctrl+Shift+P`
- Type "Reload Window"
- Or close it and press F5 again in main window

### 2. Check Debug Console Output

When you try to switch now, you'll see detailed output like:

```
[Positron Sandbox] ===== Switch Directory Debug =====
[Positron Sandbox] Current file: c:\Users\kell343\dev\r_script_sandbox2_vscode_test\test_script.R
[Positron Sandbox] Current dir: c:\Users\kell343\dev\r_script_sandbox2_vscode_test
[Positron Sandbox] Script path (config): C:/Users/kell343/dev/r_script_sandbox2_vscode_test
[Positron Sandbox] Data path (config): C:/Users/kell343/OneDrive - PNNL/Documents/data_sandbox2_vscode_test
[Positron Sandbox] Normalized file: c:/users/kell343/dev/r_script_sandbox2_vscode_test/test_script.r
[Positron Sandbox] Normalized script: c:/users/kell343/dev/r_script_sandbox2_vscode_test
[Positron Sandbox] Normalized data: c:/users/kell343/onedrive - pnnl/documents/data_sandbox2_vscode_test
[Positron Sandbox] Is script path? true
[Positron Sandbox] Is data path? false
[Positron Sandbox] Relative path: .
[Positron Sandbox] Corresponding path: C:/Users/kell343/OneDrive - PNNL/Documents/data_sandbox2_vscode_test
```

**Key things to check**:
- `Is script path? true` ✅
- `Relative path: .` ✅ (means root)
- `Corresponding path: ...` ✅ (not null)

### 3. Try Switching

With a file in the root of script sandbox:
1. Press `Ctrl+Shift+S`
2. Should switch to root of data sandbox
3. Press `Ctrl+Shift+S` again
4. Should switch back to root of script sandbox

### 4. Test with Subdirectories Too

The fix maintains compatibility with subdirectories:

**File**: `r_script_sandbox2_vscode_test/project1/analysis/test.R`
- `Relative path: project1\analysis` ✅
- `Corresponding path: .../data_sandbox2_vscode_test/project1/analysis` ✅

## Recommended File Organization

While the root directory now works, best practice is:

```
r_script_sandbox2_vscode_test/
├── project1/
│   ├── analysis/
│   │   └── analyze.R      ← Put files here
│   └── visualization/
│       └── plot.R
└── project2/
    └── modeling/
        └── model.R
```

**Instead of**:
```
r_script_sandbox2_vscode_test/
├── my_script.R              ← Works now, but not recommended
├── project1/
└── project2/
```

**Why?**
- Better organization
- Clearer project structure
- Matches data science workflow patterns
- Easier to find related files

## Version Update

Updated to **v0.1.2**:
- ✅ Handles files in root directory
- ✅ Enhanced debug logging
- ✅ Shows normalized paths for troubleshooting

## Next Steps

1. **Reload Extension Development Host**
2. **Try switching** - should work now!
3. **Check Debug Console** - verify the detailed output
4. **Consider organizing** files into subdirectories for better structure

## If Still Having Issues

Look at the Debug Console output and check:
1. **Is script path?** - Should be `true`
2. **Normalized paths** - Should match (both lowercase, forward slashes)
3. **Relative path** - Should be `.` for root, or subdirectory name
4. **Corresponding path** - Should NOT be `null`

If any of these don't match expectations, share the Debug Console output!
