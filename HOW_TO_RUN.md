# How to Run the Extension - Simple Guide

## TL;DR - Quick Steps

```bash
# 1. Open the extension project
code "C:/Users/kell343/dev/positron-sandbox-workflow"

# 2. Press F5

# 3. In the NEW window that opens, press Ctrl+Shift+P and type "Sandbox"
```

Done! ✅

---

## Understanding Development vs. Installation

### What Compilation Does (npm run compile)

```
TypeScript (.ts files)
         ↓  [npm run compile]
JavaScript (.js files in out/)
         ↓
Extension is READY but not LOADED
```

**Result**: Extension code is ready to run, but not running yet.

### How to Actually Run It

You have 2 options:

## Option 1: Development Mode (Recommended) 🔧

**Purpose**: Testing and debugging

**Steps**:
1. Open extension project in VSCode
2. Press F5
3. New window opens → Use extension there

**When to use**:
- Testing changes
- Debugging
- Development

**Advantages**:
- ✅ Instant reload on code changes
- ✅ Debug console shows logs
- ✅ Easy to restart (just press F5 again)
- ✅ Doesn't clutter your main Extensions list

## Option 2: Install Permanently 📦

**Purpose**: Daily use

**Steps**:
1. `npm run package` → Creates .vsix file
2. Extensions → Install from VSIX
3. Reload VSCode

**When to use**:
- Finished development
- Ready for production
- Deploying to team

**Advantages**:
- ✅ Permanently available
- ✅ Shows in Extensions tab
- ✅ Auto-loads on startup

---

## Detailed: Option 1 (Development Mode)

### Step-by-Step Visual Guide

**Step 1**: Open extension project
```bash
cd "C:/Users/kell343/dev"
code positron-sandbox-workflow
```

You should see:
```
VSCode Window
├── src/
│   └── extension.ts
├── out/
│   └── extension.js  ← Built by npm run compile
├── package.json
└── ...
```

**Step 2**: Press F5 (or Run → Start Debugging)

What VSCode does:
1. Checks if extension is compiled (runs compile if needed)
2. Reads package.json to understand the extension
3. Opens a new VSCode window in "Extension Development Host" mode
4. Loads your extension into that window

**Step 3**: Use the NEW window

```
┌─────────────────────────────────────────────┐
│  [Extension Development Host]               │  ← NEW WINDOW
│                                              │
│  This is where your extension is ACTIVE     │
│  - Commands work here                       │
│  - Keyboard shortcuts work here             │
│  - Use this to test                         │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  VSCode (Original)                          │  ← ORIGINAL WINDOW
│  positron-sandbox-workflow/                 │
│                                              │
│  [Debug Console]                            │
│  > Positron Sandbox Workflow is now active  │
│                                              │
│  Shows logs and errors                      │
└─────────────────────────────────────────────┘
```

### Verifying It's Working

**In Extension Development Host window**:

1. Press `Ctrl+Shift+P` (Command Palette)

2. Type: `Sandbox`

3. You should see:
   ```
   > Sandbox: Switch Script ↔ Data Directory
   > Sandbox: Synchronize Folder Structure
   > Sandbox: Select Project
   > Sandbox: Go to Data Directory
   > Sandbox: Go to Script Directory
   ```

**If you see these commands → ✅ Extension is loaded and working!**

### Testing

In Extension Development Host:

```bash
# 1. Open test folder
File → Open Folder → r_script_sandbox2_vscode_test

# 2. Open an R file
project1/analysis/test_script.R

# 3. Try a command
Ctrl+Shift+P → "Sandbox: Synchronize Folder Structure"

# 4. Try keyboard shortcut
Ctrl+Shift+Y  (should sync folders)
Ctrl+Shift+S  (should switch directories)
```

---

## Detailed: Option 2 (Install Permanently)

### Step 1: Create VSIX Package

```bash
cd "C:/Users/kell343/dev/positron-sandbox-workflow"
npm run package
```

Output:
```
✓ Packaged: positron-sandbox-workflow-0.1.0.vsix
```

### Step 2: Install VSIX

**Via UI**:
1. Open Extensions view (`Ctrl+Shift+X`)
2. Click `...` (three dots menu at top right)
3. Select "Install from VSIX..."
4. Browse to: `C:/Users/kell343/dev/positron-sandbox-workflow/`
5. Select: `positron-sandbox-workflow-0.1.0.vsix`
6. Click Install

**Via Command Line** (alternative):
```bash
code --install-extension positron-sandbox-workflow-0.1.0.vsix
```

### Step 3: Verify Installation

1. Open Extensions view (`Ctrl+Shift+X`)
2. Search: "Positron Sandbox"
3. Should see:
   ```
   ✓ Positron Sandbox Workflow
     v0.1.0
     Enabled
   ```

### Step 4: Reload

- Press `Ctrl+Shift+P`
- Type: "Reload Window"
- Or restart VSCode/Positron

### Now Use It

Open any R project:
- `Ctrl+Shift+P` → Type "Sandbox" → See commands
- `Ctrl+Shift+Y` → Sync folders
- `Ctrl+Shift+S` → Switch directories

---

## Common Questions

### Q: "I compiled but don't see it in Extensions tab"

**A**: You need to either:
- Press F5 (development mode) → Use in new window
- OR create VSIX and install → Then it appears in Extensions

Just compiling doesn't install it.

### Q: "I pressed F5 but still don't see it"

**A**: Check:
1. Did a new window open? (Look for `[Extension Development Host]` in title)
2. Are you looking in the right window? (Commands work in the NEW window)
3. Do you have an R file open? (Extension activates when R file is open)

### Q: "Where is the Extension Development Host window?"

**A**:
- It's a completely separate VSCode window
- Check taskbar for another VSCode icon
- Check other monitors if you have multiple displays
- Title bar says `[Extension Development Host]`

### Q: "Can I test without F5?"

**A**: Yes! Use Option 2 (Install VSIX). Then it's permanent.

### Q: "Do I need to compile before F5?"

**A**: No - F5 automatically compiles if needed. But `npm run compile` first doesn't hurt.

---

## Comparison Table

| Action | Development Mode (F5) | Installed (VSIX) |
|--------|----------------------|------------------|
| How to load | Press F5 | Install VSIX |
| Where it works | Extension Dev Host window | All windows |
| Shows in Extensions tab | ❌ No | ✅ Yes |
| Need to reload on changes | ✅ Just press F5 again | ❌ Need to rebuild + reinstall |
| Debug console | ✅ Yes | ❌ No |
| Good for | Testing, development | Production use |

---

## Troubleshooting

### "Nothing happens when I press F5"

1. Make sure you opened the extension folder:
   ```bash
   code "C:/Users/kell343/dev/positron-sandbox-workflow"
   ```

2. Check you're in the right folder (should see package.json)

3. Look for errors in Output panel:
   - View → Output
   - Select "Tasks" from dropdown

### "Extension activating but commands don't appear"

1. Open an R file (`.R` extension) to trigger activation
2. Check package.json `activationEvents` includes `"onLanguage:r"`
3. Look at Debug Console for errors

### "Can't find Extension Development Host window"

- Alt+Tab through all windows
- Check all monitors
- Look for VSCode window with purple-ish tint
- Title includes `[Extension Development Host]`

---

## Summary Flow

### For Testing (Recommended Now):
```
Open extension folder → F5 → New window opens → Test in new window
```

### For Production (Later):
```
npm run package → Install VSIX → Reload → Works everywhere
```

---

## Next Steps

1. ✅ Read this guide
2. ✅ Open extension folder: `code positron-sandbox-workflow`
3. ✅ Press F5
4. ✅ Test in Extension Development Host window
5. ✅ Follow TEST_EXTENSION.md for specific tests
6. ✅ When ready for production, create and install VSIX

**Still confused?** See TEST_EXTENSION.md for even more detailed step-by-step with screenshots of what to expect!
