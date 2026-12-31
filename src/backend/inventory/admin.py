from django.contrib import admin

from .models import StockItem, StockTransaction


@admin.register(StockItem)
class StockItemAdmin(admin.ModelAdmin):
    list_display = ("name", "unit", "balance", "low_stock_level", "low")
    search_fields = ("name",)

    @admin.display(boolean=True)
    def low(self, item):
        return item.is_low()


@admin.register(StockTransaction)
class StockTransactionAdmin(admin.ModelAdmin):
    list_display = ("item", "transaction_type", "quantity", "transaction_date", "recorded_by")
    list_filter = ("transaction_type", "item")
    exclude = ("recorded_by",)

    def save_model(self, request, obj, form, change):
        obj.recorded_by = request.user
        super().save_model(request, obj, form, change)

    # History is never edited or deleted, so balances stay correct.
    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False