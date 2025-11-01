@echo off
echo Building GlassQuill VS 2026 Edition with Visual Studio 2026...
echo.

REM Set up Visual Studio 2026 environment
call "D:\Program Files\Microsoft Visual Studio\2026\Professional\VC\Auxiliary\Build\vcvars64.bat" 2>nul
if %ERRORLEVEL% NEQ 0 (
    call "D:\Program Files\Microsoft Visual Studio\2026\Community\VC\Auxiliary\Build\vcvars64.bat" 2>nul
)
if %ERRORLEVEL% NEQ 0 (
    call "D:\Program Files\Microsoft Visual Studio\2026\Enterprise\VC\Auxiliary\Build\vcvars64.bat" 2>nul
)

REM Check if cl.exe is now available
where cl.exe >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Visual Studio 2026 compiler not found!
    echo Please check your VS 2026 installation path.
    pause
    exit /b 1
)

REM Set compiler flags for VS 2026 features
set CXXFLAGS=/std:c++17 /O2 /GL /EHsc /DWIN32_LEAN_AND_MEAN /DUNICODE /D_UNICODE /permissive-
set LIBS=user32.lib gdi32.lib opengl32.lib dwmapi.lib ws2_32.lib

REM Build VS 2026 edition
echo Compiling VS 2026 Edition with Visual Studio 2026...
cl.exe %CXXFLAGS% src\glassquill-vs2026.cpp %LIBS% /Fe:GlassQuill-VS2026.exe

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✓ GlassQuill VS 2026 Edition built successfully with Visual Studio 2026!
    echo.
    echo Features included:
    echo • AI-Powered Development Assistant
    echo • Modern Fluent UI Design
    echo • Enhanced Performance Monitoring
    echo • VS 2026 Compatibility Layer
    echo • Advanced Text Rendering
    echo • Real-time AI Suggestions
    echo • Adaptive Paste Technology
    echo • AI-Assisted Debugging
    echo • Chameleon Effects
    echo • Transparency Controls
    echo.
    echo Run: GlassQuill-VS2026.exe
    echo.
    echo This is now a true VS 2026-compatible IDE!
    echo.
) else (
    echo.
    echo ✗ Build failed! Check for errors above.
    echo.
)

pause
