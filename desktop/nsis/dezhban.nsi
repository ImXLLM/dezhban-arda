; Dezhban — Windows installer (NSIS 3, per-user install, no admin needed)
; Compiled with native Linux makensis (Debian nsis package) — no wine required.
Unicode true
!include "MUI2.nsh"

!define PRODUCT   "Dezhban"
!define VERSION   "1.4.0"
!define UNINSTKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Dezhban"

Name "${PRODUCT}"
OutFile "..\release\Dezhban-Setup-${VERSION}.exe"
InstallDir "$LOCALAPPDATA\Programs\Dezhban"
InstallDirRegKey HKCU "Software\Dezhban" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
ManifestDPIAware true

!define MUI_ICON "..\build\icon.ico"
!define MUI_UNICON "..\build\icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Dezhban.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Run Dezhban — اجرای بازی"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

VIProductVersion "1.4.0.0"
VIAddVersionKey /LANG=1033 "ProductName" "Dezhban"
VIAddVersionKey /LANG=1033 "FileDescription" "Dezhban installer — دژبان"
VIAddVersionKey /LANG=1033 "FileVersion" "1.4.0"
VIAddVersionKey /LANG=1033 "ProductVersion" "1.4.0"
VIAddVersionKey /LANG=1033 "CompanyName" "ImXLLM"
VIAddVersionKey /LANG=1033 "LegalCopyright" "(c) ImXLLM"

Section "Install"
  SetOutPath "$INSTDIR"
  File /r "..\release\win-unpacked\*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"

  CreateDirectory "$SMPROGRAMS\Dezhban"
  CreateShortcut "$DESKTOP\Dezhban.lnk" "$INSTDIR\Dezhban.exe"
  CreateShortcut "$SMPROGRAMS\Dezhban\Dezhban.lnk" "$INSTDIR\Dezhban.exe"
  CreateShortcut "$SMPROGRAMS\Dezhban\Uninstall Dezhban.lnk" "$INSTDIR\Uninstall.exe"

  WriteRegStr HKCU "Software\Dezhban" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayName" "Dezhban — دژبان"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayIcon" "$INSTDIR\Dezhban.exe"
  WriteRegStr HKCU "${UNINSTKEY}" "Publisher" "ImXLLM"
  WriteRegStr HKCU "${UNINSTKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${UNINSTKEY}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoRepair" 1
  WriteRegDWORD HKCU "${UNINSTKEY}" "EstimatedSize" 276000
SectionEnd

Section "Uninstall"
  RMDir /r "$INSTDIR"
  Delete "$DESKTOP\Dezhban.lnk"
  RMDir /r "$SMPROGRAMS\Dezhban"
  DeleteRegKey HKCU "${UNINSTKEY}"
  DeleteRegKey HKCU "Software\Dezhban"
SectionEnd
