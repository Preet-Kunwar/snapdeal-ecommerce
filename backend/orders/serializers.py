from rest_framework import serializers

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    product_id = serializers.IntegerField(source="product.id", read_only=True, allow_null=True)
    product_image = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = (
            "id",
            "product_id",
            "product_name",
            "product_price",
            "quantity",
            "subtotal",
            "product_image",
        )

    def get_product_image(self, obj):
        if obj.product and obj.product.image:
            request = self.context.get("request")
            url = obj.product.image.url
            return request.build_absolute_uri(url) if request else url
        return None


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    customer_username = serializers.CharField(source="user.username", read_only=True)
    customer_email = serializers.CharField(source="user.email", read_only=True)
    can_cancel = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = (
            "id",
            "order_number",
            "customer_username",
            "customer_email",
            "status",
            "total_amount",
            "shipping_address",
            "shipping_city",
            "shipping_postal_code",
            "shipping_country",
            "phone",
            "notes",
            "can_cancel",
            "items",
            "created_at",
            "updated_at",
        )

    def get_can_cancel(self, obj):
        return obj.status in Order.CANCELLABLE_STATUSES


class PlaceOrderSerializer(serializers.Serializer):
    shipping_address = serializers.CharField(required=False, allow_blank=True, default="")
    shipping_city = serializers.CharField(required=False, allow_blank=True, default="")
    shipping_postal_code = serializers.CharField(required=False, allow_blank=True, default="")
    shipping_country = serializers.CharField(required=False, allow_blank=True, default="")
    phone = serializers.CharField(required=False, allow_blank=True, default="")
    notes = serializers.CharField(required=False, allow_blank=True, default="")


class UpdateOrderStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Order.STATUS_CHOICES)
