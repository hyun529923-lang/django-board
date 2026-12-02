from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.core.paginator import Paginator
from django.shortcuts import get_object_or_404, redirect, render

from .forms import PostForm
from .models import Post


def post_list(request):
    """게시글 목록 (누구나) — 한 쪽에 10개씩"""
    posts = Post.objects.select_related('author')
    page = Paginator(posts, 10).get_page(request.GET.get('page'))
    return render(request, 'board/post_list.html', {'page': page})


def post_detail(request, pk):
    """게시글 하나 보기 (누구나)"""
    post = get_object_or_404(Post.objects.select_related('author'), pk=pk)
    return render(request, 'board/post_detail.html', {'post': post})


@login_required  # 로그인 안 했으면 로그인 화면으로
def post_create(request):
    """글쓰기 (로그인한 회원만)"""
    if request.method == 'POST':
        form = PostForm(request.POST)
        if form.is_valid():
            post = form.save(commit=False)
            post.author = request.user      # 글쓴이 = 지금 로그인한 사람
            post.save()
            messages.success(request, '글이 등록되었습니다.')
            return redirect('board:detail', pk=post.pk)
    else:
        form = PostForm()
    return render(request, 'board/post_form.html', {'form': form})
