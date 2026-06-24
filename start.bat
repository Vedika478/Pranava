@echo off
echo Starting AirTraffic...
echo.

:: Install and build frontend once
echo Installing frontend dependencies...
cd frontend
call npm install
if errorlevel 1 goto :error

echo Building frontend...
call npm run build
if errorlevel 1 goto :error

:: Install backend dependencies and run a single server
cd ..\backend
if not exist "venv\Scripts\python.exe" (
	echo Creating backend virtual environment...
	python -m venv venv
)

echo Installing backend dependencies...
call venv\Scripts\python.exe -m pip install -r requirements.txt
if errorlevel 1 goto :error

echo.
echo Starting unified app server on http://localhost:8000 ...
echo.
call venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
goto :eof

:error
echo.
echo Startup failed. Check the error output above.
exit /b 1

