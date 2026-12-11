from django.urls import path

from .admin_views import (
    AdminOrderCancelView,
    AdminOrderDetailView,
    AdminOrderListView,
    AdminOrderStatusUpdateView,
)

urlpatterns = [
    path("orders/", AdminOrderListView.as_view(), name="admin-order-list"),
    path("orders/<int:pk>/", AdminOrderDetailView.as_view(), name="admin-order-detail"),
    path(
        "orders/<int:pk>/status/",
        AdminOrderStatusUpdateView.as_view(),
        name="admin-order-status",
    ),
    path(
        "orders/<int:pk>/cancel/",
        AdminOrderCancelView.as_view(),
        name="admin-order-cancel",
    ),
]
