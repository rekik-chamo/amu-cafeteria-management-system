from django.contrib import admin

from meals.models import MealType

from .models import MenuChange, WeeklyMenu

admin.site.register([MealType, WeeklyMenu, MenuChange])