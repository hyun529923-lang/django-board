"""
URL configuration for config project.

주소 → 어느 앱이 처리할지 연결
  /                  → 게시판 (board/urls.py)
  /accounts/signup/  → 회원가입 (accounts/urls.py)
  /accounts/login/   → 로그인 (Django 기본 기능)
  /accounts/logout/  → 로그아웃 (Django 기본 기능)
  /admin/            → 관리자 화면
"""
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path('admin/', admin.site.urls),
    path('accounts/', include('accounts.urls')),
    path('accounts/', include('django.contrib.auth.urls')),  # login, logout 등
    path('route/', include('route.urls')),                  # 버스 노선도
    path('', include('board.urls')),
]
