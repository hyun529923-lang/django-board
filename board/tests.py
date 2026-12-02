from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from .models import Post

User = get_user_model()


class BoardFlowTests(TestCase):
    """회원가입 → 로그인 → 글쓰기 → 목록 → 상세 흐름을 확인"""

    def test_signup_logs_in_and_redirects(self):
        res = self.client.post(reverse('signup'), {
            'username': 'tester',
            'password1': 'Strong-pass-123',
            'password2': 'Strong-pass-123',
        })
        self.assertRedirects(res, reverse('board:list'))
        self.assertTrue(User.objects.filter(username='tester').exists())
        # 가입 직후 로그인 상태
        self.assertIn('_auth_user_id', self.client.session)

    def test_create_requires_login(self):
        res = self.client.get(reverse('board:create'))
        self.assertRedirects(res, reverse('login') + '?next=' + reverse('board:create'))

    def test_create_list_detail(self):
        user = User.objects.create_user('writer', password='Strong-pass-123')
        self.client.login(username='writer', password='Strong-pass-123')

        res = self.client.post(reverse('board:create'), {'title': '첫 글', 'content': '안녕하세요\n두 번째 줄'})
        post = Post.objects.get()
        self.assertRedirects(res, reverse('board:detail', args=[post.pk]))
        self.assertEqual(post.author, user)

        # 목록에 제목과 작성자가 보인다 (로그아웃해도 볼 수 있다)
        self.client.logout()
        res = self.client.get(reverse('board:list'))
        self.assertContains(res, '첫 글')
        self.assertContains(res, 'writer')

        # 상세에 본문이 줄바꿈과 함께 보인다
        res = self.client.get(reverse('board:detail', args=[post.pk]))
        self.assertContains(res, '안녕하세요<br>두 번째 줄')

    def test_empty_title_is_rejected(self):
        User.objects.create_user('writer', password='Strong-pass-123')
        self.client.login(username='writer', password='Strong-pass-123')
        res = self.client.post(reverse('board:create'), {'title': '', 'content': '본문'})
        self.assertEqual(res.status_code, 200)   # 다시 폼 화면
        self.assertEqual(Post.objects.count(), 0)

    def test_missing_post_is_404(self):
        self.assertEqual(self.client.get(reverse('board:detail', args=[999])).status_code, 404)

    def test_logout_is_post(self):
        User.objects.create_user('writer', password='Strong-pass-123')
        self.client.login(username='writer', password='Strong-pass-123')
        res = self.client.post(reverse('logout'))
        self.assertRedirects(res, reverse('board:list'))
        self.assertNotIn('_auth_user_id', self.client.session)
