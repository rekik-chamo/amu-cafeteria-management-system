from decimal import Decimal

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models
from django.db.models import Sum


class StockItem(models.Model):
    name = models.CharField(max_length=150, unique=True)
    unit = models.CharField(max_length=40)
    low_stock_level = models.DecimalField(
        max_digits=12, decimal_places=2, default=0, validators=[MinValueValidator(0)]
    )

    class Meta:
        db_table = "stock_item"
        ordering = ["name"]
        constraints = [
            models.CheckConstraint(condition=models.Q(low_stock_level__gte=0), name="stock_item_level"),
        ]

    def balance(self):
        def total(kind):
            result = self.transactions.filter(transaction_type=kind).aggregate(total=Sum("quantity"))
            return result["total"] or Decimal("0")

        return total("RECEIVED") - total("ISSUED")

    def is_low(self):
        return self.balance() <= self.low_stock_level

    def __str__(self):
        return f"{self.name} ({self.unit})"


class StockTransaction(models.Model):
    class Type(models.TextChoices):
        RECEIVED = "RECEIVED", "Received"
        ISSUED = "ISSUED", "Issued"

    item = models.ForeignKey(StockItem, on_delete=models.PROTECT, related_name="transactions")
    transaction_type = models.CharField(max_length=10, choices=Type.choices)
    quantity = models.DecimalField(
        max_digits=12, decimal_places=2, validators=[MinValueValidator(Decimal("0.01"))]
    )
    transaction_date = models.DateTimeField(auto_now_add=True)
    recorded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, db_column="recorded_by"
    )

    class Meta:
        db_table = "stock_transaction"
        ordering = ["-transaction_date"]
        constraints = [
            models.CheckConstraint(condition=models.Q(quantity__gt=0), name="stock_quantity_positive"),
        ]
        indexes = [models.Index(fields=["item", "transaction_date"], name="idx_stock_transaction_item")]

    def clean(self):
        if self.transaction_type == self.Type.ISSUED and self.item_id and self.quantity:
            if self.quantity > self.item.balance():
                raise ValidationError({"quantity": "Quantity exceeds the remaining stock."})

    def __str__(self):
        return f"{self.transaction_type} {self.quantity} {self.item}"