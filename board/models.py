from django.conf import settings
from django.db import models


class Post(models.Model):
    """게시글 한 개 = DB 테이블 board_post 의 한 줄"""

    title = models.CharField('제목', max_length=100)
    content = models.TextField('본문', max_length=2000)
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,      # 글쓴이 = 회원(User)
        on_delete=models.CASCADE,      # 회원이 지워지면 글도 지움
        related_name='posts',
        verbose_name='작성자',
    )
    created_at = models.DateTimeField('작성일', auto_now_add=True)

    class Meta:
        ordering = ['-created_at']     # 최신 글이 위로
        verbose_name = '게시글'
        verbose_name_plural = '게시글'

    def __str__(self):
        return self.title
