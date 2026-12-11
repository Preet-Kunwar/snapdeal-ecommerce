from django.contrib.auth.models import User
from django.db.models import Count, Sum
from django.shortcuts import get_object_or_404
from rest_framework import filters, generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from config.pagination import StandardResultsSetPagination
from orders.models import Order
from orders.serializers import OrderSerializer
from products.models import Product

from .permissions import IsAdminRole
from .serializers import AdminUserSerializer


class AdminDashboardView(APIView):
    """Return summary metrics and recent orders for the Admin Dashboard."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        total_users = User.objects.count()
        total_products = Product.objects.count()
        total_orders = Order.objects.count()

        revenue_agg = (
            Order.objects.exclude(status=Order.STATUS_CANCELLED)
            .aggregate(total=Sum("total_amount"))
        )
        total_revenue = revenue_agg["total"] or 0

        recent_orders_qs = (
            Order.objects.select_related("user")
            .prefetch_related("items")
            .order_by("-created_at")[:5]
        )
        recent_orders = OrderSerializer(recent_orders_qs, many=True).data

        return Response(
            {
                "total_users": total_users,
                "total_products": total_products,
                "total_orders": total_orders,
                "total_revenue": str(total_revenue),
                "recent_orders": recent_orders,
            },
            status=status.HTTP_200_OK,
        )


class AdminUserListView(generics.ListAPIView):
    """Paginated and searchable list of all registered users for admins."""

    serializer_class = AdminUserSerializer
    permission_classes = [IsAdminRole]
    pagination_class = StandardResultsSetPagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["username", "email", "first_name", "last_name"]
    ordering_fields = ["date_joined", "username"]
    ordering = ["-date_joined"]

    def get_queryset(self):
        return (
            User.objects.select_related("profile")
            .annotate(orders_count=Count("orders"))
            .order_by("-date_joined")
        )


class AdminUserDetailView(generics.RetrieveAPIView):
    """Retrieve details for a specific user account."""

    serializer_class = AdminUserSerializer
    permission_classes = [IsAdminRole]

    def get_queryset(self):
        return User.objects.select_related("profile").annotate(
            orders_count=Count("orders")
        )


class AdminUserToggleActiveView(APIView):
    """Activate or deactivate a user account."""

    permission_classes = [IsAdminRole]

    def patch(self, request, pk):
        target_user = get_object_or_404(User, pk=pk)
        if target_user == request.user:
            return Response(
                {"detail": "You cannot deactivate your own admin account."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        target_user.is_active = not target_user.is_active
        target_user.save(update_fields=["is_active"])

        user_with_count = (
            User.objects.select_related("profile")
            .annotate(orders_count=Count("orders"))
            .get(pk=target_user.pk)
        )
        return Response(
            {
                "message": (
                    f"User '{target_user.username}' has been "
                    f"{'activated' if target_user.is_active else 'deactivated'}."
                ),
                "user": AdminUserSerializer(user_with_count).data,
            },
            status=status.HTTP_200_OK,
        )
