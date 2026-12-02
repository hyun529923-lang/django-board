from django.contrib import messages
from django.contrib.auth import login
from django.shortcuts import redirect, render

from .forms import SignupForm


def signup(request):
    """회원가입 → 가입 즉시 로그인 → 게시판 목록으로"""
    if request.user.is_authenticated:
        return redirect('board:list')
    if request.method == 'POST':
        form = SignupForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            messages.success(request, f'{user.username}님, 가입을 환영합니다!')
            return redirect('board:list')
    else:
        form = SignupForm()
    return render(request, 'accounts/signup.html', {'form': form})
