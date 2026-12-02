from django.db import models


class ApiKey(models.Model):
    """외부 API 인증키 보관 테이블 (route_apikey)

    인증키를 코드(GitHub)에 넣지 않고 DB에 저장한다.
    관리자 화면(/admin) → 「API 인증키」에서 넣고 바꾼다.
    """

    name = models.CharField('이름', max_length=50, unique=True,
                            help_text='예: data_go_kr (공공데이터포털)')
    value = models.CharField('인증키', max_length=500)
    description = models.CharField('설명', max_length=200, blank=True)
    updated_at = models.DateTimeField('수정일', auto_now=True)

    class Meta:
        verbose_name = 'API 인증키'
        verbose_name_plural = 'API 인증키'

    def __str__(self):
        return self.name

    @classmethod
    def get(cls, name):
        """이름으로 인증키를 찾는다. 없으면 빈 문자열."""
        return cls.objects.filter(name=name).values_list('value', flat=True).first() or ''
