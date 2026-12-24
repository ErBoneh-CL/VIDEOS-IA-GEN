@echo off
title YouTube / Spotify - cierra esta ventana para salir
cd /d "%~dp0"
powershell -NoProfile -Command "$h = [IO.File]::ReadAllBytes((Join-Path $pwd.ProviderPath 'index.html')); $s = New-Object Net.HttpListener; $s.Prefixes.Add('http://localhost:8000/'); try { $s.Start() } catch { Write-Host 'No se pudo iniciar: el puerto 8000 ya esta en uso.'; exit 1 }; Start-Process 'http://localhost:8000/'; Write-Host 'App abierta en http://localhost:8000 - cierra esta ventana para salir.'; while ($true) { $r = $s.GetContext().Response; try { $r.ContentType = 'text/html; charset=utf-8'; $r.OutputStream.Write($h, 0, $h.Length); $r.Close() } catch {} }"
if errorlevel 1 pause
