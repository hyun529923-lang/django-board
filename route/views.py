from django.shortcuts import render

from .models import ApiKey

# 공공데이터포털(data.go.kr) 인증키를 찾을 때 쓰는 이름
DATA_GO_KR = 'data_go_kr'


def route_map(request):
    """버스 노선도 (누구나). 인증키는 DB 테이블에서 꺼내 화면에 넘긴다."""
    return render(request, 'route/route.html', {'bus_api_key': ApiKey.get(DATA_GO_KR)})
