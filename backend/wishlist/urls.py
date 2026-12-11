from django.urls import path

from .views import WishlistListAddView, WishlistRemoveView

urlpatterns = [
    path("", WishlistListAddView.as_view(), name="wishlist-list-add"),
    path("<int:product_id>/", WishlistRemoveView.as_view(), name="wishlist-remove"),
]
