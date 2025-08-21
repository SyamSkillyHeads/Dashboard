@echo off
echo Starting Firebase Emulators...
echo.
echo This will start:
echo - Authentication Emulator on port 9099
echo - Firestore Emulator on port 8080
echo - Storage Emulator on port 9199
echo - Emulator UI on port 4000
echo.
echo Make sure you have firebase-tools installed globally:
echo npm install -g firebase-tools
echo.
echo Press any key to continue...
pause >nul

firebase emulators:start

echo.
echo Emulators stopped. Press any key to exit...
pause >nul
