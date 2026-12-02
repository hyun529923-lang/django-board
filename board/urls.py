from django.urls import path

from . import views

app_name = 'board'

urlpatterns = [
    path('', views.post_list, name='list'),                 # /          목록
    path('post/<int:pk>/', views.post_detail, name='detail'),  # /post/3/   상세
    path('post/new/', views.post_create, name='create'),     # /post/new/ 글쓰기
]
