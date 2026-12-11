from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver

from .models import UserProfile


@receiver(post_save, sender=User)
def create_or_update_user_profile(sender, instance, created, **kwargs):
    """Ensure every Django User automatically has a corresponding UserProfile."""
    if created:
        default_role = (
            UserProfile.ROLE_ADMIN
            if (instance.is_superuser or instance.is_staff)
            else UserProfile.ROLE_CUSTOMER
        )
        UserProfile.objects.get_or_create(
            user=instance,
            defaults={"role": default_role},
        )
