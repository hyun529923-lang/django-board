from django.urls import path

from . import views

app_name = 'route'

urlpatterns = [
    path('', views.route_map, name='map'),   # /route/  버스 노선도
]
