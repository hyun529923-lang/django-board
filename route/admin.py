from django.contrib import admin

from .models import ApiKey


@admin.register(ApiKey)
class ApiKeyAdmin(admin.ModelAdmin):
    list_display = ('name', 'masked_value', 'description', 'updated_at')

    @admin.display(description='인증키')
    def masked_value(self, obj):
        """목록에서는 앞 6자리만 보여 준다"""
        return obj.value[:6] + '…' if obj.value else ''
