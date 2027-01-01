from django.db import models


class WeeklyMenu(models.Model):
    class Weekday(models.IntegerChoices):
        MONDAY = 0
        TUESDAY = 1
        WEDNESDAY = 2
        THURSDAY = 3
        FRIDAY = 4
        SATURDAY = 5
        SUNDAY = 6

    weekday = models.PositiveSmallIntegerField(choices=Weekday.choices)
    meal_type = models.ForeignKey("meals.MealType", on_delete=models.PROTECT)
    food = models.CharField(max_length=200)

    class Meta:
        db_table = "weekly_menu"
        ordering = ["weekday", "meal_type__start_time"]
        constraints = [
            models.UniqueConstraint(fields=["weekday", "meal_type"], name="unique_weekday_meal"),
            models.CheckConstraint(condition=models.Q(weekday__gte=0, weekday__lte=6), name="weekly_menu_weekday"),
        ]

    def __str__(self):
        return f"{self.get_weekday_display()} {self.meal_type}: {self.food}"


class MenuChange(models.Model):
    menu_date = models.DateField()
    meal_type = models.ForeignKey("meals.MealType", on_delete=models.PROTECT)
    temporary_food = models.CharField(max_length=200)

    class Meta:
        db_table = "menu_change"
        ordering = ["menu_date", "meal_type__start_time"]
        constraints = [models.UniqueConstraint(fields=["menu_date", "meal_type"], name="unique_date_meal")]

    def __str__(self):
        return f"{self.menu_date} {self.meal_type}: {self.temporary_food}"