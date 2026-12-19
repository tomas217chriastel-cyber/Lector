' Double-click to open Lector (no console window, no browser).
' First time: run "Setup Lector.cmd" once.
Set fso = CreateObject("Scripting.FileSystemObject")
here = fso.GetParentFolderName(WScript.ScriptFullName)
Set sh = CreateObject("WScript.Shell")
sh.CurrentDirectory = here
exe = here & "\desktop\node_modules\electron\dist\electron.exe"
If fso.FileExists(exe) Then
  sh.Run """" & exe & """ """ & here & "\desktop""", 1, False
Else
  sh.Run """" & here & "\Setup Lector.cmd""", 1, False
End If
