import json

from django.core.exceptions import ValidationError
from django.db import transaction
from django.http import JsonResponse
from django.views.decorators.http import require_GET, require_POST

from .models import StockItem, StockTransaction


def item_data(item):
    return {
        "id": item.id,
        "name": item.name,
        "unit": item.unit,
        "lowStockLevel": str(item.low_stock_level),
        "balance": str(item.balance()),
        "isLow": item.is_low(),
    }


def staff_error(request):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Log in first."}, status=401)
    if not request.user.is_staff:
        return JsonResponse({"error": "You do not have access to this."}, status=403)
    return None


@require_GET
def item_list(request):
    return staff_error(request) or JsonResponse({"items": [item_data(i) for i in StockItem.objects.all()]})


@require_POST
def add_transaction(request):
    denied = staff_error(request)
    if denied:
        return denied
    try:
        body = json.loads(request.body)
        with transaction.atomic():
            # Lock the item so two issues cannot use the same stock.
            item = StockItem.objects.select_for_update().get(pk=body["itemId"])
            record = StockTransaction(
                item=item,
                transaction_type=body["type"],
                quantity=body["quantity"],
                recorded_by=request.user,
            )
            record.full_clean()
            record.save()
    except StockItem.DoesNotExist:
        return JsonResponse({"error": "Item not found."}, status=404)
    except ValidationError as problem:
        return JsonResponse({"error": problem.message_dict}, status=400)
    except (ValueError, KeyError, TypeError):
        return JsonResponse({"error": "Send JSON with itemId, type and quantity."}, status=400)
    return JsonResponse(item_data(item), status=201)