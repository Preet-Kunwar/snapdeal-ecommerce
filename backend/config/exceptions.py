"""
Custom DRF exception handler for consistent API error responses.
"""
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    """Return a structured JSON error payload with 'error' and 'details'."""
    response = exception_handler(exc, context)

    if response is not None:
        detail = response.data
        if isinstance(detail, dict) and "detail" in detail:
            message = str(detail["detail"])
        elif isinstance(detail, list) and detail:
            message = str(detail[0])
        else:
            message = "Request validation failed."

        return Response(
            {
                "error": message,
                "status_code": response.status_code,
                "details": detail,
            },
            status=response.status_code,
            headers=response.headers,
        )

    return Response(
        {
            "error": "An unexpected server error occurred.",
            "status_code": status.HTTP_500_INTERNAL_SERVER_ERROR,
            "details": str(exc),
        },
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )
