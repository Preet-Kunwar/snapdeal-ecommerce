from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from products.models import Product

from .models import Cart, CartItem
from .serializers import (
    AddToCartSerializer,
    CartSerializer,
    UpdateCartItemSerializer,
)


def get_user_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


class CartDetailView(APIView):
    """Return the authenticated user's persisted shopping cart."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        cart = get_user_cart(request.user)
        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)


class CartItemCreateView(APIView):
    """Add a product to the cart or increment its quantity with stock checks."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = AddToCartSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        product_id = serializer.validated_data["product_id"]
        quantity = serializer.validated_data["quantity"]

        product = get_object_or_404(Product, pk=product_id)

        if not product.is_available:
            return Response(
                {"detail": "This product is currently unavailable."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if product.stock <= 0:
            return Response(
                {"detail": "This product is out of stock."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        cart = get_user_cart(request.user)
        existing_item = CartItem.objects.filter(cart=cart, product=product).first()

        if existing_item:
            new_quantity = existing_item.quantity + quantity
            if new_quantity > product.stock:
                return Response(
                    {
                        "detail": (
                            f"Insufficient stock. Only {product.stock} unit(s) of "
                            f"'{product.name}' available (you already have "
                            f"{existing_item.quantity} in your cart)."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )
            existing_item.quantity = new_quantity
            existing_item.save(update_fields=["quantity", "updated_at"])
            return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)

        if quantity > product.stock:
            return Response(
                {
                    "detail": (
                        f"Insufficient stock. Only {product.stock} unit(s) of "
                        f"'{product.name}' available."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        CartItem.objects.create(cart=cart, product=product, quantity=quantity)
        return Response(CartSerializer(cart).data, status=status.HTTP_201_CREATED)


class CartItemDetailView(APIView):
    """Update quantity or remove a specific item from the user's cart."""

    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        cart = get_user_cart(request.user)
        cart_item = get_object_or_404(
            CartItem.objects.select_related("product"), pk=pk, cart=cart
        )

        serializer = UpdateCartItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        new_quantity = serializer.validated_data["quantity"]

        product = cart_item.product
        if not product.is_available:
            return Response(
                {"detail": "This product is currently unavailable."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if new_quantity > product.stock:
            return Response(
                {
                    "detail": (
                        f"Insufficient stock. Only {product.stock} unit(s) of "
                        f"'{product.name}' available."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        cart_item.quantity = new_quantity
        cart_item.save(update_fields=["quantity", "updated_at"])
        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)

    def delete(self, request, pk):
        cart = get_user_cart(request.user)
        cart_item = get_object_or_404(CartItem, pk=pk, cart=cart)
        cart_item.delete()
        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)


class CartClearView(APIView):
    """Remove all items from the authenticated user's cart."""

    permission_classes = [IsAuthenticated]

    def delete(self, request):
        cart = get_user_cart(request.user)
        cart.items.all().delete()
        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)
