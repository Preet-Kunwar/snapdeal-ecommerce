from decimal import Decimal

from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from cart.models import Cart
from config.pagination import StandardResultsSetPagination
from products.models import Product

from .models import Order, OrderItem, generate_order_number
from .serializers import OrderSerializer, PlaceOrderSerializer


def restore_order_stock(order):
    """Restore product stock quantities when an order is cancelled."""
    items = order.items.select_related("product").all()
    product_ids = [item.product_id for item in items if item.product_id]
    products_map = {
        p.id: p
        for p in Product.objects.select_for_update().filter(id__in=product_ids)
    }
    for item in items:
        if item.product_id and item.product_id in products_map:
            product = products_map[item.product_id]
            product.stock += item.quantity
            product.save(update_fields=["stock", "updated_at"])


class PlaceOrderView(APIView):
    """
    Create an order directly from the authenticated user's cart
    within an atomic database transaction (no payment gateway required).
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = PlaceOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        shipping_data = serializer.validated_data

        profile = getattr(request.user, "profile", None)

        with transaction.atomic():
            cart = Cart.objects.filter(user=request.user).first()
            if not cart:
                return Response(
                    {"detail": "Your cart is empty."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            cart_items = list(cart.items.select_related("product").all())
            if not cart_items:
                return Response(
                    {"detail": "Your cart is empty."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Lock product rows during stock verification and deduction
            product_ids = [item.product_id for item in cart_items]
            locked_products = {
                p.id: p
                for p in Product.objects.select_for_update().filter(id__in=product_ids)
            }

            total_amount = Decimal("0.00")
            for item in cart_items:
                product = locked_products.get(item.product_id)
                if not product or not product.is_available:
                    return Response(
                        {
                            "detail": (
                                f"Product '{item.product.name}' is no longer available."
                            )
                        },
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                if item.quantity > product.stock:
                    return Response(
                        {
                            "detail": (
                                f"Insufficient stock for '{product.name}'. "
                                f"Available: {product.stock}, requested: {item.quantity}."
                            )
                        },
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                total_amount += product.price * item.quantity

            # Ensure unique order number
            order_number = generate_order_number()
            while Order.objects.filter(order_number=order_number).exists():
                order_number = generate_order_number()

            order = Order.objects.create(
                user=request.user,
                order_number=order_number,
                status=Order.STATUS_PENDING,
                total_amount=total_amount,
                shipping_address=shipping_data.get("shipping_address")
                or (profile.address if profile else ""),
                shipping_city=shipping_data.get("shipping_city")
                or (profile.city if profile else ""),
                shipping_postal_code=shipping_data.get("shipping_postal_code")
                or (profile.postal_code if profile else ""),
                shipping_country=shipping_data.get("shipping_country")
                or (profile.country if profile else ""),
                phone=shipping_data.get("phone") or (profile.phone if profile else ""),
                notes=shipping_data.get("notes", ""),
            )

            for item in cart_items:
                product = locked_products[item.product_id]
                subtotal = product.price * item.quantity
                OrderItem.objects.create(
                    order=order,
                    product=product,
                    product_name=product.name,
                    product_price=product.price,
                    quantity=item.quantity,
                    subtotal=subtotal,
                )
                product.stock -= item.quantity
                product.save(update_fields=["stock", "updated_at"])

            # Clear cart after successful order creation
            cart.items.all().delete()

        order = (
            Order.objects.select_related("user")
            .prefetch_related("items__product")
            .get(pk=order.pk)
        )
        return Response(
            OrderSerializer(order, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class CustomerOrderListView(generics.ListAPIView):
    """Return paginated order history for the logged-in customer."""

    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        return (
            Order.objects.filter(user=self.request.user)
            .select_related("user")
            .prefetch_related("items__product")
            .order_by("-created_at")
        )


class CustomerOrderDetailView(generics.RetrieveAPIView):
    """Return details of a single order belonging to the logged-in customer."""

    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            Order.objects.filter(user=self.request.user)
            .select_related("user")
            .prefetch_related("items__product")
        )


class CustomerOrderCancelView(APIView):
    """Allow a customer to cancel an order while it is PENDING or CONFIRMED."""

    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        with transaction.atomic():
            order = get_object_or_404(
                Order.objects.select_for_update(),
                pk=pk,
                user=request.user,
            )
            if order.status not in Order.CANCELLABLE_STATUSES:
                return Response(
                    {
                        "detail": (
                            f"Orders in '{order.status}' status cannot be cancelled."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )
            restore_order_stock(order)
            order.status = Order.STATUS_CANCELLED
            order.save(update_fields=["status", "updated_at"])

        order = (
            Order.objects.select_related("user")
            .prefetch_related("items__product")
            .get(pk=order.pk)
        )
        return Response(
            OrderSerializer(order, context={"request": request}).data,
            status=status.HTTP_200_OK,
        )
