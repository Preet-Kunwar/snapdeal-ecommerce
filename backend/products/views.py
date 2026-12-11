from django.db.models import Count
from django.db.models.deletion import ProtectedError
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from accounts.permissions import IsAdminRole
from config.pagination import StandardResultsSetPagination

from .filters import ProductFilter
from .models import Category, Product
from .serializers import CategorySerializer, ProductSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    """CRUD API for product categories (public read, admin write)."""

    serializer_class = CategorySerializer
    pagination_class = None

    def get_queryset(self):
        return Category.objects.annotate(products_count=Count("products")).order_by(
            "name"
        )

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [AllowAny()]
        return [IsAdminRole()]

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        try:
            self.perform_destroy(instance)
        except ProtectedError:
            return Response(
                {
                    "detail": (
                        "Cannot delete this category because products are "
                        "currently assigned to it."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response(status=status.HTTP_204_NO_CONTENT)


class ProductViewSet(viewsets.ModelViewSet):
    """
    CRUD API for products with pagination, filtering, searching, and sorting.
    Public users can list/retrieve; only ADMIN users can create/update/delete.
    """

    queryset = Product.objects.select_related("category").all()
    serializer_class = ProductSerializer
    pagination_class = StandardResultsSetPagination
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    filterset_class = ProductFilter
    search_fields = ["name", "description", "brand"]
    ordering_fields = ["price", "created_at", "name", "stock"]
    ordering = ["-created_at"]

    def get_permissions(self):
        if self.action in ["list", "retrieve", "brands"]:
            return [AllowAny()]
        return [IsAdminRole()]

    @action(detail=False, methods=["get"], permission_classes=[AllowAny])
    def brands(self, request):
        """Return distinct sorted brand names for frontend filter controls."""
        brand_list = (
            Product.objects.values_list("brand", flat=True)
            .distinct()
            .order_by("brand")
        )
        return Response({"brands": [b for b in brand_list if b]})
