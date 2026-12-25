Unicode True
!include "MUI2.nsh"

Name "BanglaOmar"
OutFile "dist\BanglaOmar-Setup-1.0.0.exe"
InstallDir "$LOCALAPPDATA\Programs\BanglaOmar"
RequestExecutionLevel user
SetCompressor /SOLID lzma
VIProductVersion "1.0.0.0"
VIAddVersionKey "ProductName" "BanglaOmar"
VIAddVersionKey "FileDescription" "BanglaOmar Setup - Bangla Unicode typing"
VIAddVersionKey "CompanyName" "Omar Faruque"
VIAddVersionKey "FileVersion" "1.0.0.0"

!define MUI_ICON "build\icon.ico"
!define MUI_UNICON "build\icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\BanglaOmar.exe"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Section "Install"
  SetOutPath "$INSTDIR"
  File /r "dist\win-unpacked\*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$DESKTOP\BanglaOmar.lnk" "$INSTDIR\BanglaOmar.exe" "" "$INSTDIR\BanglaOmar.exe" 0
  CreateDirectory "$SMPROGRAMS\BanglaOmar"
  CreateShortcut "$SMPROGRAMS\BanglaOmar\BanglaOmar.lnk" "$INSTDIR\BanglaOmar.exe" "" "$INSTDIR\BanglaOmar.exe" 0
  CreateShortcut "$SMPROGRAMS\BanglaOmar\Uninstall.lnk" "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\BanglaOmar" "DisplayName" "BanglaOmar"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\BanglaOmar" "UninstallString" "$\"$INSTDIR\Uninstall.exe$\""
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\BanglaOmar" "DisplayVersion" "1.0.0"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\BanglaOmar" "Publisher" "Omar Faruque"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\BanglaOmar" "DisplayIcon" "$INSTDIR\BanglaOmar.exe"
SectionEnd

Section "Uninstall"
  RMDir /r "$INSTDIR"
  Delete "$DESKTOP\BanglaOmar.lnk"
  RMDir /r "$SMPROGRAMS\BanglaOmar"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\BanglaOmar"
SectionEnd
