from decimal import Decimal

from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from cart.models import CartItem
from products.models import Category, Product


class CartTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="shopper", email="shopper@example.com", password="Password@123"
        )
        self.category = Category.objects.create(name="Accessories")
        self.product = Product.objects.create(
            category=self.category,
            name="USB-C Cable",
            description="Braided cable",
            brand="NovaTech",
            price=Decimal("15.00"),
            stock=5,
            is_available=True,
        )
        self.unavailable_product = Product.objects.create(
            category=self.category,
            name="Old Adapter",
            description="Discontinued",
            brand="NovaTech",
            price=Decimal("20.00"),
            stock=10,
            is_available=False,
        )

    def test_cart_requires_authentication(self):
        res = self.client.get(reverse("cart-detail"))
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_add_increment_update_and_clear_cart(self):
        self.client.force_authenticate(user=self.user)
        add_url = reverse("cart-item-add")

        # Add 2 units
        res1 = self.client.post(
            add_url, {"product_id": self.product.id, "quantity": 2}, format="json"
        )
        self.assertEqual(res1.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Decimal(res1.data["total_amount"]), Decimal("30.00"))

        # Add 2 more units -> same CartItem updated to 4, no duplicate row
        res2 = self.client.post(
            add_url, {"product_id": self.product.id, "quantity": 2}, format="json"
        )
        self.assertEqual(res2.status_code, status.HTTP_200_OK)
        self.assertEqual(CartItem.objects.filter(cart__user=self.user).count(), 1)
        self.assertEqual(res2.data["items"][0]["quantity"], 4)
        self.assertEqual(Decimal(res2.data["total_amount"]), Decimal("60.00"))

        # Exceeding stock rejected
        res_over = self.client.post(
            add_url, {"product_id": self.product.id, "quantity": 2}, format="json"
        )
        self.assertEqual(res_over.status_code, status.HTTP_400_BAD_REQUEST)

        # Unavailable product rejected
        res_unavail = self.client.post(
            add_url,
            {"product_id": self.unavailable_product.id, "quantity": 1},
            format="json",
        )
        self.assertEqual(res_unavail.status_code, status.HTTP_400_BAD_REQUEST)

        # Update item quantity
        item_id = res2.data["items"][0]["id"]
        patch_res = self.client.patch(
            reverse("cart-item-detail", args=[item_id]),
            {"quantity": 3},
            format="json",
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(Decimal(patch_res.data["total_amount"]), Decimal("45.00"))

        # Clear cart
        clear_res = self.client.delete(reverse("cart-clear"))
        self.assertEqual(clear_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(clear_res.data["items"]), 0)
