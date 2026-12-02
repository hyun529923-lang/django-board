from django.test import TestCase
from django.urls import reverse

from .models import ApiKey


class RouteMapTests(TestCase):

    def test_page_opens_without_login(self):
        res = self.client.get(reverse('route:map'))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, '버스 노선도')
        self.assertContains(res, 'route/bus.js')

    def test_key_from_table_is_passed_to_page(self):
        ApiKey.objects.create(name='data_go_kr', value='abc123def456')   # 실제 키처럼 영문·숫자
        res = self.client.get(reverse('route:map'))
        self.assertContains(res, 'window.BUS_API_KEY = "abc123def456"')

    def test_no_key_gives_empty_value(self):
        res = self.client.get(reverse('route:map'))
        self.assertContains(res, 'window.BUS_API_KEY = ""')

    def test_menu_has_board_and_route(self):
        res = self.client.get(reverse('board:list'))
        self.assertContains(res, reverse('route:map'))
        self.assertContains(res, '노선도')
