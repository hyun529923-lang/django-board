from django.contrib.auth.forms import UserCreationForm


class SignupForm(UserCreationForm):
    """회원가입 폼: 아이디 + 비밀번호 + 비밀번호 확인 (Django 기본 폼)"""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for field in self.fields.values():
            field.widget.attrs['class'] = 'form-control'   # Bootstrap 입력칸 모양
