@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion
cd /d "%~dp0"

:: Tu dong tim git.exe (ho tro ca may cai GitHub Desktop)
set "GIT_EXE="
where git >nul 2>nul
if %errorlevel%==0 (
    set "GIT_EXE=git"
) else if exist "C:\Program Files\Git\cmd\git.exe" (
    set "GIT_EXE=C:\Program Files\Git\cmd\git.exe"
) else if exist "C:\Program Files (x86)\Git\cmd\git.exe" (
    set "GIT_EXE=C:\Program Files (x86)\Git\cmd\git.exe"
) else (
    for /d %%D in ("%LOCALAPPDATA%\GitHubDesktop\app-*") do (
        if exist "%%D\resources\app\git\cmd\git.exe" (
            set "GIT_EXE=%%D\resources\app\git\cmd\git.exe"
        )
    )
)

if "%GIT_EXE%"=="" (
    echo [LOI] Khong tim thay Git tren may tinh!
    echo Vui long cai Git hoac GitHub Desktop roi thu lai.
    pause
    exit /b 1
)

:MENU
cls
echo ============================================================
echo        HE THONG CONG CU DEPLOY GITHUB - HUST STUDY HUB
echo ============================================================
echo  [1] Deploy nhanh len GitHub (Tu dong commit + push)
echo  [2] Tao backup commit cuc bo (Khong push len GitHub)
echo  [3] Xem trang thai file thay doi (git status)
echo  [4] Xem lich su 10 commit gan day (git log)
echo  [5] Cau hinh / Doi link Repository GitHub (origin)
echo  [6] Xem link GitHub Pages du kien
echo  [7] Thoat
echo ============================================================
set "choice="
set /p choice="Nhap lua chon cua ban (1-7): "

if "%choice%"=="1" goto DEPLOY_GITHUB
if "%choice%"=="2" goto LOCAL_BACKUP
if "%choice%"=="3" goto CHECK_STATUS
if "%choice%"=="4" goto CHECK_LOG
if "%choice%"=="5" goto CONFIG_REMOTE
if "%choice%"=="6" goto SHOW_PAGES
if "%choice%"=="7" exit /b 0

echo.
echo [CANH BAO] Lua chon khong hop le. Vui long nhap so tu 1 den 7.
timeout /t 2 >nul
goto MENU

:DEPLOY_GITHUB
echo.
echo --- [1] DEPLOY TU DONG LEN GITHUB ---
"%GIT_EXE%" remote get-url origin >nul 2>nul
if errorlevel 1 (
    echo [CANH BAO] Chua co link Repository GitHub ^(origin^).
    echo Hay tao 1 repo trong tren GitHub roi dan link HTTPS vao day.
    echo Vi du: https://github.com/ten-ban/hust-study-hub.git
    set "repo_url="
    set /p repo_url="Dan link GitHub Repo: "
    if "!repo_url!"=="" (
        echo [CANH BAO] Huy deploy vi chua nhap link.
        pause
        goto MENU
    )
    "%GIT_EXE%" remote add origin "!repo_url!"
    if errorlevel 1 (
        echo [LOI] Khong the them remote origin.
        pause
        goto MENU
    )
    echo [OK] Da luu link GitHub: !repo_url!
)

echo.
echo Dang kiem tra thay doi...
"%GIT_EXE%" add -A
"%GIT_EXE%" diff --cached --quiet
if errorlevel 1 (
    set "commit_msg="
    set /p commit_msg="Nhap ghi chu cap nhat (bo trong de tu dong dat theo gio): "
    if "!commit_msg!"=="" (
        for /f "tokens=1-4 delims=/ " %%a in ('date /t') do set "d=%%d-%%c-%%b"
        for /f "tokens=1-2 delims=: " %%a in ('time /t') do set "t=%%a:%%b"
        set "commit_msg=Cap nhat web !date! !time:~0,5!"
    )
    "%GIT_EXE%" commit -m "!commit_msg!"
    if errorlevel 1 (
        echo [LOI] Commit that bai!
        pause
        goto MENU
    )
) else (
    echo [i] Khong co file nao thay doi moi, tien hanh push cac commit san co...
)

echo.
echo Dang day code len GitHub ^(git push -u origin HEAD^)...
"%GIT_EXE%" push -u origin HEAD
if errorlevel 1 (
    echo.
    echo [LOI] Push len GitHub that bai!
    echo Kiem tra lai:
    echo  - Da dang nhap GitHub tren may / GitHub Desktop chua?
    echo  - Link repo origin co dung khong? ^(Chon muc [5] de kiem tra/doi^)
    pause
    goto MENU
)

echo.
echo ============================================================
echo  [THANH CONG] Code da duoc deploy len GitHub!
echo  Neu ban da bat GitHub Pages, web se cap nhat sau ~30-60 giay.
echo ============================================================
pause
goto MENU

:LOCAL_BACKUP
echo.
echo --- [2] TAO BACKUP COMMIT CUC BO ---
"%GIT_EXE%" add -A
"%GIT_EXE%" diff --cached --quiet
if not errorlevel 1 (
    echo [i] Khong co thay doi nao de backup.
    pause
    goto MENU
)
set "b_msg="
set /p b_msg="Nhap ten backup (bo trong = tu dong): "
if "!b_msg!"=="" set "b_msg=Backup cuc bo !date! !time:~0,5!"
"%GIT_EXE%" commit -m "!b_msg!"
echo [OK] Da luu commit backup cuc bo!
pause
goto MENU

:CHECK_STATUS
echo.
echo --- [3] TRANG THAI DU AN ---
"%GIT_EXE%" status
echo.
pause
goto MENU

:CHECK_LOG
echo.
echo --- [4] LICH SU 10 COMMIT GAN DAY ---
"%GIT_EXE%" log -n 10 --oneline --decorate
echo.
pause
goto MENU

:CONFIG_REMOTE
echo.
echo --- [5] CAU HINH LINK GITHUB (ORIGIN) ---
echo Link hien tai:
"%GIT_EXE%" remote -v
echo.
set "new_url="
set /p new_url="Nhap link GitHub Repo moi (bo trong de giu nguyen): "
if not "!new_url!"=="" (
    "%GIT_EXE%" remote get-url origin >nul 2>nul
    if errorlevel 1 (
        "%GIT_EXE%" remote add origin "!new_url!"
    ) else (
        "%GIT_EXE%" remote set-url origin "!new_url!"
    )
    echo [OK] Da cap nhat origin thanh: !new_url!
)
pause
goto MENU

:SHOW_PAGES
echo.
echo --- [6] LINK GITHUB PAGES DU KIEN ---
for /f "delims=" %%u in ('"%GIT_EXE%" remote get-url origin 2^>nul') do set "cur_url=%%u"
if "%cur_url%"=="" (
    echo [CANH BAO] Chua cau hinh link GitHub Repo ^(chon muc [5] hoac [1] de nhap^).
) else (
    echo Remote origin: %cur_url%
    echo Huong dan bat web mien phi:
    echo   Vao GitHub Repo ^> Settings ^> Pages ^> Source: Deploy from a branch
    echo   Chon nhanh master / main ^> Save.
)
echo.
pause
goto MENU
