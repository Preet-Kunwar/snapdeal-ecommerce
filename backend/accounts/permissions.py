from rest_framework.permissions import BasePermission

from .models import UserProfile


def is_admin_user(user):
    """Helper to check whether a user holds the ADMIN role."""
    if not user or not user.is_authenticated:
        return False
    if user.is_superuser:
        return True
    profile = getattr(user, "profile", None)
    return bool(profile and profile.role == UserProfile.ROLE_ADMIN)


class IsAdminRole(BasePermission):
    """Allows access only to authenticated users with the ADMIN role."""

    message = "Admin privileges are required to perform this action."

    def has_permission(self, request, view):
        return is_admin_user(request.user)


class IsOwnerOrAdmin(BasePermission):
    """Object-level permission allowing only the owner or an ADMIN user."""

    def has_object_permission(self, request, view, obj):
        if is_admin_user(request.user):
            return True
        return getattr(obj, "user", None) == request.user
