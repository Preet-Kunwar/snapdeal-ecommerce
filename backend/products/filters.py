import django_filters

from .models import Product


class ProductFilter(django_filters.FilterSet):
    """Supports filtering products by category, brand, price range, and availability."""

    category = django_filters.NumberFilter(field_name="category__id")
    category_slug = django_filters.CharFilter(
        field_name="category__slug", lookup_expr="iexact"
    )
    brand = django_filters.CharFilter(field_name="brand", lookup_expr="iexact")
    min_price = django_filters.NumberFilter(field_name="price", lookup_expr="gte")
    max_price = django_filters.NumberFilter(field_name="price", lookup_expr="lte")
    is_available = django_filters.BooleanFilter(field_name="is_available")
    in_stock = django_filters.BooleanFilter(method="filter_in_stock")

    class Meta:
        model = Product
        fields = ["category", "category_slug", "brand", "is_available"]

    def filter_in_stock(self, queryset, name, value):
        if value is True:
            return queryset.filter(is_available=True, stock__gt=0)
        if value is False:
            return queryset.filter(stock=0)
        return queryset
