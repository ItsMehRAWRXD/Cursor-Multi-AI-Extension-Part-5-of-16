const { app, BrowserWindow, Menu, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
    // Create the browser window
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            enableRemoteModule: true,
            webSecurity: false // Allow loading local files
        },
        icon: path.join(__dirname, 'icon.ico'), // Use icon if available
        title: 'Glassquill IDE - Complete Production System',
        show: false // Don't show until ready
    });

    // Load the Glassquill IDE HTML file
    mainWindow.loadFile(path.join(__dirname, 'glassquill', 'Glassquill-IDE-Full.html'));

    // Show window when ready to prevent visual flash
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        mainWindow.maximize(); // Start maximized for better IDE experience
    });

    // Open DevTools in development
    if (process.env.NODE_ENV === 'development') {
        mainWindow.webContents.openDevTools();
    }

    // Handle window closed
    mainWindow.on('closed', () => {
        mainWindow = null;
    });

    // Handle external links
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: 'deny' };
    });
}

// Create application menu
function createMenu() {
    const template = [
        {
            label: 'File',
            submenu: [
                {
                    label: 'New Project',
                    click: () => mainWindow.webContents.send('menu-action', 'new-project')
                },
                {
                    label: 'Open File',
                    click: () => mainWindow.webContents.send('menu-action', 'open-file')
                },
                {
                    label: 'Save File',
                    accelerator: 'CmdOrCtrl+S',
                    click: () => mainWindow.webContents.send('menu-action', 'save-file')
                },
                {
                    label: 'Save All Files',
                    click: () => mainWindow.webContents.send('menu-action', 'save-all')
                },
                { type: 'separator' },
                {
                    label: 'Exit',
                    accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
                    click: () => app.quit()
                }
            ]
        },
        {
            label: 'Edit',
            submenu: [
                { role: 'undo' },
                { role: 'redo' },
                { type: 'separator' },
                { role: 'cut' },
                { role: 'copy' },
                { role: 'paste' },
                { role: 'selectAll' }
            ]
        },
        {
            label: 'Build',
            submenu: [
                {
                    label: 'Compile',
                    accelerator: 'CmdOrCtrl+Shift+B',
                    click: () => mainWindow.webContents.send('menu-action', 'compile')
                },
                {
                    label: 'Compile & Run',
                    accelerator: 'CmdOrCtrl+Shift+R',
                    click: () => mainWindow.webContents.send('menu-action', 'compile-run')
                },
                { type: 'separator' },
                {
                    label: 'Build Release',
                    click: () => mainWindow.webContents.send('menu-action', 'build-release')
                }
            ]
        },
        {
            label: 'Debug',
            submenu: [
                {
                    label: 'Start Debugging',
                    accelerator: 'F5',
                    click: () => mainWindow.webContents.send('menu-action', 'start-debug')
                },
                {
                    label: 'Step Over',
                    accelerator: 'F10',
                    click: () => mainWindow.webContents.send('menu-action', 'step-over')
                },
                {
                    label: 'Step Into',
                    accelerator: 'F11',
                    click: () => mainWindow.webContents.send('menu-action', 'step-into')
                },
                { type: 'separator' },
                {
                    label: 'Toggle Breakpoint',
                    accelerator: 'F9',
                    click: () => mainWindow.webContents.send('menu-action', 'toggle-breakpoint')
                }
            ]
        },
        {
            label: 'AI',
            submenu: [
                {
                    label: 'Generate Code',
                    click: () => mainWindow.webContents.send('menu-action', 'ai-generate')
                },
                {
                    label: 'Explain Code',
                    click: () => mainWindow.webContents.send('menu-action', 'ai-explain')
                },
                {
                    label: 'Optimize Code',
                    click: () => mainWindow.webContents.send('menu-action', 'ai-optimize')
                },
                {
                    label: 'Fix Bugs',
                    click: () => mainWindow.webContents.send('menu-action', 'ai-fix')
                },
                { type: 'separator' },
                {
                    label: 'Generate Tests',
                    click: () => mainWindow.webContents.send('menu-action', 'ai-test')
                }
            ]
        },
        {
            label: 'Extensions',
            submenu: [
                {
                    label: 'Marketplace',
                    click: () => mainWindow.webContents.send('menu-action', 'show-marketplace')
                },
                {
                    label: 'Installed Extensions',
                    click: () => mainWindow.webContents.send('menu-action', 'show-installed')
                },
                { type: 'separator' },
                {
                    label: 'Check for Updates',
                    click: () => mainWindow.webContents.send('menu-action', 'check-updates')
                }
            ]
        },
        {
            label: 'View',
            submenu: [
                { role: 'reload' },
                { role: 'forceReload' },
                { role: 'toggleDevTools' },
                { type: 'separator' },
                { role: 'resetZoom' },
                { role: 'zoomIn' },
                { role: 'zoomOut' },
                { type: 'separator' },
                { role: 'togglefullscreen' }
            ]
        },
        {
            label: 'Window',
            submenu: [
                { role: 'minimize' },
                { role: 'close' }
            ]
        },
        {
            label: 'Help',
            submenu: [
                {
                    label: 'About Glassquill IDE',
                    click: () => {
                        dialog.showMessageBox(mainWindow, {
                            type: 'info',
                            title: 'About Glassquill IDE',
                            message: 'Glassquill IDE - Complete Production System',
                            detail: `Version: ${app.getVersion()}\n36 Programming Languages\nAI-Powered Development\nExtension Marketplace\nProfessional Debugging Tools`
                        });
                    }
                },
                {
                    label: 'Documentation',
                    click: () => shell.openExternal('https://glassquill-ide.readthedocs.io')
                }
            ]
        }
    ];

    // macOS specific menu adjustments
    if (process.platform === 'darwin') {
        template.unshift({
            label: app.getName(),
            submenu: [
                { role: 'about' },
                { type: 'separator' },
                { role: 'services' },
                { type: 'separator' },
                { role: 'hide' },
                { role: 'hideOthers' },
                { role: 'unhide' },
                { type: 'separator' },
                { role: 'quit' }
            ]
        });

        // Window menu
        template[7].submenu = [
            { role: 'close' },
            { role: 'minimize' },
            { role: 'zoom' },
            { type: 'separator' },
            { role: 'front' }
        ];
    }

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

// IPC handlers for communication with renderer process
ipcMain.on('ide-action', (event, action, data) => {
    // Forward actions to the main window
    mainWindow.webContents.send('ide-action', action, data);
});

ipcMain.on('show-save-dialog', async (event, options) => {
    const result = await dialog.showSaveDialog(mainWindow, options);
    event.reply('save-dialog-result', result);
});

ipcMain.on('show-open-dialog', async (event, options) => {
    const result = await dialog.showOpenDialog(mainWindow, options);
    event.reply('open-dialog-result', result);
});

ipcMain.on('show-message-box', async (event, options) => {
    const result = await dialog.showMessageBox(mainWindow, options);
    event.reply('message-box-result', result);
});

// App event handlers
app.whenReady().then(() => {
    createWindow();
    createMenu();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('second-instance', () => {
    if (mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.focus();
    }
});

// Security: Prevent new window creation except for external links
app.on('web-contents-created', (event, contents) => {
    contents.on('new-window', (event, navigationUrl) => {
        event.preventDefault();
        shell.openExternal(navigationUrl);
    });
});

console.log('🚀 Glassquill IDE starting...');
console.log('📁 Loading:', path.join(__dirname, 'glassquill', 'Glassquill-IDE-Full.html'));
