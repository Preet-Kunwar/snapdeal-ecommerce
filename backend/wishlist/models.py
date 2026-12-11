from django.contrib.auth.models import User
from django.db import models

from products.models import Product


class Wishlist(models.Model):
    """
    Demonstrates Many-to-Many relationship between users' wishlists and products.
    A wishlist can hold multiple products, and a product can appear in many wishlists.
    """

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="wishlist",
    )
    products = models.ManyToManyField(
        Product,
        related_name="wishlisted_by",
        blank=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Wishlist({self.user.username})"
