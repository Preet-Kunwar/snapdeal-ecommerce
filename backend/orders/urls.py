from django.urls import path

from .views import (
    CustomerOrderCancelView,
    CustomerOrderDetailView,
    CustomerOrderListView,
    PlaceOrderView,
)

urlpatterns = [
    path("place/", PlaceOrderView.as_view(), name="order-place"),
    path("", CustomerOrderListView.as_view(), name="order-list"),
    path("<int:pk>/", CustomerOrderDetailView.as_view(), name="order-detail"),
    path("<int:pk>/cancel/", CustomerOrderCancelView.as_view(), name="order-cancel"),
]
