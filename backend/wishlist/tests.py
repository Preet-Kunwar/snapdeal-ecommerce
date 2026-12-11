from decimal import Decimal

from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from products.models import Category, Product


class WishlistTests(APITestCase):
    def setUp(self):
        self.user1 = User.objects.create_user(
            username="u1", email="u1@example.com", password="Password@123"
        )
        self.user2 = User.objects.create_user(
            username="u2", email="u2@example.com", password="Password@123"
        )
        category = Category.objects.create(name="Fitness")
        self.product = Product.objects.create(
            category=category,
            name="Yoga Mat",
            description="Cork mat",
            brand="FitPulse",
            price=Decimal("45.00"),
            stock=12,
            is_available=True,
        )

    def test_wishlist_many_to_many_add_list_remove(self):
        list_add_url = reverse("wishlist-list-add")

        # Unauthenticated rejected
        self.assertEqual(
            self.client.get(list_add_url).status_code, status.HTTP_401_UNAUTHORIZED
        )

        # Both users can wishlist the same product (Many-to-Many)
        self.client.force_authenticate(user=self.user1)
        add1 = self.client.post(
            list_add_url, {"product_id": self.product.id}, format="json"
        )
        self.assertEqual(add1.status_code, status.HTTP_201_CREATED)
        self.assertEqual(add1.data["count"], 1)

        self.client.force_authenticate(user=self.user2)
        add2 = self.client.post(
            list_add_url, {"product_id": self.product.id}, format="json"
        )
        self.assertEqual(add2.status_code, status.HTTP_201_CREATED)
        self.assertEqual(self.product.wishlisted_by.count(), 2)

        # Remove from user2
        del_res = self.client.delete(
            reverse("wishlist-remove", args=[self.product.id])
        )
        self.assertEqual(del_res.status_code, status.HTTP_200_OK)
        self.assertEqual(del_res.data["count"], 0)
        self.assertEqual(self.product.wishlisted_by.count(), 1)
