# 게시판 프로젝트 진행 상황 한 번에 확인 (비밀번호는 화면에 출력하지 않음)
# 실행: PowerShell 에서  .\진행상황_체크.ps1
#   (cmd 에서는:  powershell -ExecutionPolicy Bypass -File 진행상황_체크.ps1)

$proj = "C:\Claud_work\Python\project4"
$site = "https://django-board-j3x0.onrender.com"
Set-Location $proj
function Show($ok, $text) { if ($ok) { Write-Host "  [OK]  $text" -ForegroundColor Green } else { Write-Host "  [!!]  $text" -ForegroundColor Yellow } }

Write-Host "`n1. 가상환경 / Django" -ForegroundColor Cyan
$py = ".\.venv\Scripts\python.exe"
Show (Test-Path $py) "가상환경 .venv"
if (Test-Path $py) { $v = & $py -c "import sys, django; print(sys.version.split()[0], django.get_version())"; Show $true "Python / Django: $v" }

Write-Host "`n2. Git / GitHub" -ForegroundColor Cyan
git fetch -q 2>$null
$st = git status -sb | Select-Object -First 1
$dirty = @(git status --porcelain).Count
Show ($st -notmatch 'ahead|behind') "브랜치: $st"
Show ($dirty -eq 0) "저장(커밋) 안 한 파일: $dirty 개"
Write-Host "        최근 커밋: $(git log --oneline -n 1)"

Write-Host "`n3. 내 PC 설정 파일 (.env)" -ForegroundColor Cyan
$envLine = Get-Content .env -Encoding utf8 -ErrorAction SilentlyContinue | Where-Object { $_ -match '^\s*DATABASE_URL=' }
Show ([bool]$envLine) "DATABASE_URL 켜짐 (Supabase 사용)"
if ($envLine) { Show ($envLine -notmatch '\[|\]|YOUR-DATABASE-PASSWORD') "비밀번호 자리에 대괄호/견본 글자 없음" }

Write-Host "`n4. DB (Supabase 또는 MySQL) 연결" -ForegroundColor Cyan
$db = & $py manage.py shell -c "from django.db import connection as c; from django.contrib.auth.models import User; from board.models import Post; from route.models import ApiKey; print(c.vendor, '| users', User.objects.count(), '| posts', Post.objects.count(), '| route key', 'O' if ApiKey.objects.filter(name='data_go_kr').exists() else 'X')" 2>&1 | Select-Object -Last 1
Show ($db -match '^(postgresql|mysql)') "DB: $db"

Write-Host "`n5. 자동 테스트" -ForegroundColor Cyan
$t = & $py manage.py test 2>&1 | Select-String -Pattern '^(Ran |OK|FAILED)' | ForEach-Object { $_.Line }
Show (($t -join ' ') -match 'OK') ($t -join ' ')

Write-Host "`n6. 인터넷 사이트 (Render)" -ForegroundColor Cyan
Write-Host "        $site   (무료라 첫 접속은 최대 1분 걸릴 수 있음)"
try { $r = Invoke-WebRequest $site -UseBasicParsing -TimeoutSec 90; Show ($r.StatusCode -eq 200) "응답 $($r.StatusCode)" }
catch { Show $false "열리지 않음 → Render 대시보드에서 배포(Deploys) 상태와 로그 확인" }

Write-Host "`n끝. [!!] 표시가 있는 줄이 아직 할 일입니다.`n"
