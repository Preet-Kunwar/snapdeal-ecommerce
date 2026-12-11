"""
Shared pagination configuration for DRF list endpoints.
"""
from rest_framework.pagination import PageNumberPagination


class StandardResultsSetPagination(PageNumberPagination):
    """Default pagination with 8 items per page and customizable page_size."""

    page_size = 8
    page_size_query_param = "page_size"
    max_page_size = 50
