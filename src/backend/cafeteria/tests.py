from django.test import TestCase
from django.utils import timezone

from meals.models import MealType

from .models import MenuChange, WeeklyMenu


class MenuTests(TestCase):
    def setUp(self):
        self.lunch = MealType.objects.create(name="Lunch", start_time="12:00", end_time="14:30")
        WeeklyMenu.objects.create(weekday=timezone.localdate().weekday(), meal_type=self.lunch, food="Rice")

    def today(self):
        return self.client.get("/api/menu/today/").json()["meals"][0]

    def test_weekly_food_is_shown(self):
        self.assertEqual(self.today()["food"], "Rice")
        self.assertEqual(self.client.get("/api/menu/week/").json()["menu"][0]["food"], "Rice")

    def test_temporary_change_replaces_food(self):
        MenuChange.objects.create(menu_date=timezone.localdate(), meal_type=self.lunch, temporary_food="Pasta")
        self.assertEqual(self.today()["food"], "Pasta")
        self.assertTrue(self.today()["isTemporary"])