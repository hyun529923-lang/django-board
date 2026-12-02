#!/usr/bin/env bash
# Render 가 배포할 때마다 실행하는 준비 작업
set -o errexit   # 중간에 실패하면 멈춤

pip install -r requirements.txt
python manage.py collectstatic --no-input   # CSS·JS 모으기 (staticfiles 폴더)
python manage.py migrate --no-input         # Supabase DB에 테이블 만들기/바꾸기
