from django import forms

from .models import Post


class PostForm(forms.ModelForm):
    """글쓰기 폼: 제목과 본문만 입력받는다 (작성자·작성일은 자동)"""

    class Meta:
        model = Post
        fields = ['title', 'content']
        widgets = {
            'title': forms.TextInput(attrs={'class': 'form-control', 'placeholder': '제목을 입력하세요'}),
            'content': forms.Textarea(attrs={'class': 'form-control', 'rows': 6, 'placeholder': '간단한 본문을 입력하세요'}),
        }
