from django.db import transaction
from django.shortcuts import get_object_or_404
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminRole
from config.pagination import StandardResultsSetPagination

from .models import Order
from .serializers import OrderSerializer, UpdateOrderStatusSerializer
from .views import restore_order_stock


class AdminOrderListView(generics.ListAPIView):
    """Paginated, filterable, and searchable list of all orders for admins."""

    serializer_class = OrderSerializer
    permission_classes = [IsAdminRole]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ["status"]
    search_fields = ["order_number", "user__username", "user__email"]
    ordering_fields = ["created_at", "total_amount", "status"]
    ordering = ["-created_at"]

    def get_queryset(self):
        return (
            Order.objects.select_related("user")
            .prefetch_related("items__product")
            .order_by("-created_at")
        )


class AdminOrderDetailView(generics.RetrieveAPIView):
    """Retrieve full details for any order as admin."""

    serializer_class = OrderSerializer
    permission_classes = [IsAdminRole]

    def get_queryset(self):
        return Order.objects.select_related("user").prefetch_related("items__product")


class AdminOrderStatusUpdateView(APIView):
    """Update the status of an order, restoring stock if cancelled."""

    permission_classes = [IsAdminRole]

    def patch(self, request, pk):
        serializer = UpdateOrderStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        new_status = serializer.validated_data["status"]

        with transaction.atomic():
            order = get_object_or_404(Order.objects.select_for_update(), pk=pk)

            if order.status == Order.STATUS_CANCELLED:
                return Response(
                    {"detail": "A cancelled order cannot be modified."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if order.status == Order.STATUS_DELIVERED and new_status == Order.STATUS_CANCELLED:
                return Response(
                    {"detail": "Delivered orders cannot be cancelled."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if new_status == Order.STATUS_CANCELLED and order.status != Order.STATUS_CANCELLED:
                restore_order_stock(order)

            order.status = new_status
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


class AdminOrderCancelView(APIView):
    """Cancel an order as admin if it has not been delivered or cancelled."""

    permission_classes = [IsAdminRole]

    def post(self, request, pk):
        with transaction.atomic():
            order = get_object_or_404(Order.objects.select_for_update(), pk=pk)
            if order.status == Order.STATUS_CANCELLED:
                return Response(
                    {"detail": "Order is already cancelled."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if order.status == Order.STATUS_DELIVERED:
                return Response(
                    {"detail": "Delivered orders cannot be cancelled."},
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
