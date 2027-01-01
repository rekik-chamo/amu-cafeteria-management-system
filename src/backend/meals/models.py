from django.db import models


class MealType(models.Model):
    name = models.CharField(max_length=60, unique=True)
    start_time = models.TimeField()
    end_time = models.TimeField()

    class Meta:
        db_table = "meal_type"
        ordering = ["start_time"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(end_time__gt=models.F("start_time")),
                name="meal_type_times",
            )
        ]

    def __str__(self):
        return self.name