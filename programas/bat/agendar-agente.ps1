# Liga ou desliga o agente diário no Agendador de Tarefas do Windows (só para o seu usuário, sem administrador).
#   ... agendar-agente.ps1            agenda todo dia na hora de canais\producao\config.json (agente.hora)
#   ... agendar-agente.ps1 -Remover   tira o agendamento
#   ... agendar-agente.ps1 -Status    mostra se está agendado e quando roda de novo
param([switch]$Remover, [switch]$Status)

$ErrorActionPreference = 'Stop'
$nome = 'Estudio - Agente diario'
$raiz = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path

if ($Status) {
  $t = Get-ScheduledTask -TaskName $nome -ErrorAction SilentlyContinue
  if (-not $t) { Write-Host 'O agente NÃO está agendado.'; exit 0 }
  $i = Get-ScheduledTaskInfo -TaskName $nome
  Write-Host "Agendado. Próxima vez: $($i.NextRunTime)  |  última: $($i.LastRunTime) (resultado $($i.LastTaskResult))"
  $ult = Get-ChildItem (Join-Path $raiz 'logs') -Filter 'agente-????-??-??.txt' -ErrorAction SilentlyContinue | Sort-Object Name | Select-Object -Last 1
  if ($ult) { Write-Host "`nÚltimo relatório ($($ult.Name)):"; Get-Content $ult.FullName -Encoding UTF8 -Tail 15 }
  exit 0
}
if ($Remover) {
  Unregister-ScheduledTask -TaskName $nome -Confirm:$false -ErrorAction SilentlyContinue
  Write-Host 'Agendamento removido. O agente não roda mais sozinho.'
  exit 0
}

$cfg = [IO.File]::ReadAllText((Join-Path $raiz 'canais\producao\config.json'), [Text.Encoding]::UTF8) | ConvertFrom-Json
$hora = if ($cfg.agente.hora) { $cfg.agente.hora } else { '00:30' }
$acao = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -ExecutionPolicy Bypass -WindowStyle Minimized -File `"$raiz\programas\bat\agente.ps1`"" -WorkingDirectory $raiz
$quando = New-ScheduledTaskTrigger -Daily -At $hora
# Acorda o notebook se estiver em suspensão, roda assim que der se o horário passou com ele desligado,
# não para na bateria e aguenta até 12 h (o plano do Claude pode pedir espera).
$ajustes = New-ScheduledTaskSettingsSet -WakeToRun -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Hours 12) -MultipleInstances IgnoreNew
$quem = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName $nome -Action $acao -Trigger $quando -Settings $ajustes -Principal $quem -Force | Out-Null
Write-Host "Agendado: todo dia às $hora, enquanto você estiver logado (pode deixar a tela bloqueada)."
Write-Host 'Deixe o notebook na tomada e sem desligar. Para mudar a hora: canais\producao\config.json (agente.hora) e agende de novo.'
