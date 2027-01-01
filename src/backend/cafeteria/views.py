from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.http import require_GET

from meals.models import MealType

from .models import MenuChange, WeeklyMenu


def menu_for(day):
    """Food for one date. A temporary change replaces the weekly food."""
    weekly = {m.meal_type_id: m.food for m in WeeklyMenu.objects.filter(weekday=day.weekday())}
    changes = {c.meal_type_id: c.temporary_food for c in MenuChange.objects.filter(menu_date=day)}
    return [
        {
            "name": meal.name,
            "startTime": meal.start_time.strftime("%H:%M"),
            "endTime": meal.end_time.strftime("%H:%M"),
            "food": changes.get(meal.id, weekly.get(meal.id)),
            "isTemporary": meal.id in changes,
        }
        for meal in MealType.objects.all()
    ]


@require_GET
def today_menu(request):
    today = timezone.localdate()
    return JsonResponse({"date": today.isoformat(), "meals": menu_for(today)})


@require_GET
def weekly_menu(request):
    items = [
        {"day": item.get_weekday_display(), "meal": item.meal_type.name, "food": item.food}
        for item in WeeklyMenu.objects.select_related("meal_type")
    ]
    return JsonResponse({"menu": items})