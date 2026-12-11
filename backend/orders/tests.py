from decimal import Decimal

from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from cart.models import Cart, CartItem
from orders.models import Order
from products.models import Category, Product


class OrderTests(APITestCase):
    def setUp(self):
        self.customer = User.objects.create_user(
            username="buyer", email="buyer@example.com", password="Password@123"
        )
        self.other_user = User.objects.create_user(
            username="other", email="other@example.com", password="Password@123"
        )
        self.admin = User.objects.create_user(
            username="admin_ord",
            email="admin_ord@example.com",
            password="Password@123",
            is_staff=True,
            is_superuser=True,
        )
        self.category = Category.objects.create(name="Electronics")
        self.product = Product.objects.create(
            category=self.category,
            name="Studio Monitor",
            description="Reference speaker",
            brand="SoundCore",
            price=Decimal("100.00"),
            stock=10,
            is_available=True,
        )
        self.cart = Cart.objects.create(user=self.customer)
        CartItem.objects.create(cart=self.cart, product=self.product, quantity=3)

    def test_place_order_snapshot_stock_deduction_and_cart_clear(self):
        self.client.force_authenticate(user=self.customer)
        res = self.client.post(
            reverse("order-place"),
            {"shipping_address": "123 Elm St", "shipping_city": "Denver"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Decimal(res.data["total_amount"]), Decimal("300.00"))
        self.assertEqual(res.data["status"], Order.STATUS_PENDING)
        self.assertTrue(res.data["order_number"].startswith("ORD-"))

        # Stock reduced and cart cleared
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 7)
        self.assertEqual(self.cart.items.count(), 0)

        # Changing product price later does not affect historical OrderItem snapshot
        self.product.price = Decimal("150.00")
        self.product.save()
        order = Order.objects.get(pk=res.data["id"])
        self.assertEqual(order.items.first().product_price, Decimal("100.00"))

        # Other user cannot view this order
        self.client.force_authenticate(user=self.other_user)
        other_res = self.client.get(reverse("order-detail", args=[order.id]))
        self.assertEqual(other_res.status_code, status.HTTP_404_NOT_FOUND)

    def test_customer_cancel_restores_stock_and_admin_status_update(self):
        self.client.force_authenticate(user=self.customer)
        place_res = self.client.post(reverse("order-place"), {}, format="json")
        order_id = place_res.data["id"]

        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 7)

        # Customer cancels PENDING order -> stock restored to 10
        cancel_res = self.client.post(reverse("order-cancel", args=[order_id]))
        self.assertEqual(cancel_res.status_code, status.HTTP_200_OK)
        self.assertEqual(cancel_res.data["status"], Order.STATUS_CANCELLED)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 10)

        # Re-add and place second order for admin status flow
        CartItem.objects.create(cart=self.cart, product=self.product, quantity=2)
        place_res_2 = self.client.post(reverse("order-place"), {}, format="json")
        order2_id = place_res_2.data["id"]

        self.client.force_authenticate(user=self.admin)
        status_res = self.client.patch(
            reverse("admin-order-status", args=[order2_id]),
            {"status": Order.STATUS_SHIPPED},
            format="json",
        )
        self.assertEqual(status_res.status_code, status.HTTP_200_OK)
        self.assertEqual(status_res.data["status"], Order.STATUS_SHIPPED)

        # Customer cannot cancel SHIPPED order
        self.client.force_authenticate(user=self.customer)
        bad_cancel = self.client.post(reverse("order-cancel", args=[order2_id]))
        self.assertEqual(bad_cancel.status_code, status.HTTP_400_BAD_REQUEST)
