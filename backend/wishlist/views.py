from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from products.models import Product

from .models import Wishlist
from .serializers import WishlistActionSerializer, WishlistSerializer


def get_user_wishlist(user):
    wishlist, _ = Wishlist.objects.get_or_create(user=user)
    return wishlist


class WishlistListAddView(APIView):
    """List wishlist products or add a product to the authenticated user's wishlist."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        wishlist = get_user_wishlist(request.user)
        return Response(
            WishlistSerializer(wishlist, context={"request": request}).data,
            status=status.HTTP_200_OK,
        )

    def post(self, request):
        serializer = WishlistActionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        product = get_object_or_404(Product, pk=serializer.validated_data["product_id"])
        wishlist = get_user_wishlist(request.user)
        wishlist.products.add(product)

        return Response(
            WishlistSerializer(wishlist, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class WishlistRemoveView(APIView):
    """Remove a specific product from the authenticated user's wishlist."""

    permission_classes = [IsAuthenticated]

    def delete(self, request, product_id):
        product = get_object_or_404(Product, pk=product_id)
        wishlist = get_user_wishlist(request.user)
        wishlist.products.remove(product)
        return Response(
            WishlistSerializer(wishlist, context={"request": request}).data,
            status=status.HTTP_200_OK,
        )
