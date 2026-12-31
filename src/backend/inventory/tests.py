from django.contrib.auth import get_user_model
from django.test import TestCase

from .models import StockItem


class InventoryTests(TestCase):
    def setUp(self):
        user = get_user_model().objects.create_superuser(username="keeper", password="test-pass-123")
        self.client.force_login(user)
        self.item = StockItem.objects.create(name="Rice", unit="kg", low_stock_level=20)

    def add(self, kind, quantity):
        data = {"itemId": self.item.id, "type": kind, "quantity": quantity}
        return self.client.post("/api/inventory/transactions/", data, content_type="application/json")

    def test_receive_and_issue(self):
        self.assertEqual(self.add("RECEIVED", "50").status_code, 201)
        self.assertEqual(self.add("ISSUED", "35").status_code, 201)
        self.assertEqual(self.item.balance(), 15)
        self.assertTrue(self.item.is_low())

    def test_cannot_issue_more_than_stock(self):
        self.add("RECEIVED", "10")
        self.assertEqual(self.add("ISSUED", "11").status_code, 400)
        self.assertEqual(self.item.balance(), 10)

    def test_bad_quantity_is_rejected(self):
        self.assertEqual(self.add("RECEIVED", "-5").status_code, 400)
        self.assertEqual(self.add("RECEIVED", "abc").status_code, 400)

    def test_login_is_required(self):
        self.client.logout()
        self.assertEqual(self.client.get("/api/inventory/items/").status_code, 401)