from rest_framework import serializers

from products.serializers import ProductSerializer

from .models import Wishlist


class WishlistSerializer(serializers.ModelSerializer):
    products = ProductSerializer(many=True, read_only=True)
    count = serializers.SerializerMethodField()

    class Meta:
        model = Wishlist
        fields = ("id", "products", "count", "updated_at")

    def get_count(self, obj):
        return obj.products.count()


class WishlistActionSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(required=True)
