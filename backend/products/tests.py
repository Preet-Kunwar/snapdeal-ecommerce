from decimal import Decimal

from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from products.models import Category, Product


class ProductAndCategoryTests(APITestCase):
    def setUp(self):
        self.customer = User.objects.create_user(
            username="cust", email="cust@example.com", password="Password@123"
        )
        self.admin = User.objects.create_user(
            username="adm",
            email="adm@example.com",
            password="Password@123",
            is_staff=True,
            is_superuser=True,
        )
        self.electronics = Category.objects.create(name="Electronics")
        self.books = Category.objects.create(name="Books")

        for i in range(1, 10):
            Product.objects.create(
                category=self.electronics if i % 2 == 1 else self.books,
                name=f"Gadget {i}",
                description=f"High quality item {i}",
                brand="BrandA" if i <= 5 else "BrandB",
                price=Decimal(f"{i * 10}.00"),
                stock=i,
                is_available=True,
            )

    def test_product_list_pagination_search_filter_and_sort(self):
        url = reverse("product-list")

        # Default pagination returns 8 items
        res = self.client.get(url)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["count"], 9)
        self.assertEqual(len(res.data["results"]), 8)

        # Filter by category & price range & sort ascending
        res_filtered = self.client.get(
            url,
            {
                "category": self.electronics.id,
                "min_price": "30",
                "max_price": "90",
                "ordering": "price",
            },
        )
        self.assertEqual(res_filtered.status_code, status.HTTP_200_OK)
        prices = [Decimal(p["price"]) for p in res_filtered.data["results"]]
        self.assertEqual(prices, sorted(prices))
        self.assertTrue(all(Decimal("30") <= p <= Decimal("90") for p in prices))

        # Search
        res_search = self.client.get(url, {"search": "Gadget 9"})
        self.assertEqual(res_search.data["count"], 1)

    def test_product_write_requires_admin(self):
        url = reverse("product-list")
        payload = {
            "category": self.electronics.id,
            "name": "New Speaker",
            "description": "Portable bluetooth speaker",
            "brand": "SoundCo",
            "price": "45.00",
            "stock": 10,
            "is_available": True,
        }

        self.client.force_authenticate(user=self.customer)
        self.assertEqual(
            self.client.post(url, payload, format="json").status_code,
            status.HTTP_403_FORBIDDEN,
        )

        self.client.force_authenticate(user=self.admin)
        create_res = self.client.post(url, payload, format="json")
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(create_res.data["name"], "New Speaker")

    def test_cannot_delete_category_with_products(self):
        self.client.force_authenticate(user=self.admin)
        url = reverse("category-detail", args=[self.electronics.id])
        res = self.client.delete(url)
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
