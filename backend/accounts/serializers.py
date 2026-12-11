from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import UserProfile


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = (
            "role",
            "phone",
            "address",
            "city",
            "postal_code",
            "country",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("role", "created_at", "updated_at")


class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "is_active",
            "date_joined",
            "role",
            "profile",
        )
        read_only_fields = ("id", "username", "is_active", "date_joined", "role")

    def get_role(self, obj):
        if obj.is_superuser:
            return UserProfile.ROLE_ADMIN
        profile = getattr(obj, "profile", None)
        return profile.role if profile else UserProfile.ROLE_CUSTOMER


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password],
    )
    confirm_password = serializers.CharField(write_only=True, required=True)
    email = serializers.EmailField(required=True)
    phone = serializers.CharField(required=False, allow_blank=True, default="")
    address = serializers.CharField(required=False, allow_blank=True, default="")
    city = serializers.CharField(required=False, allow_blank=True, default="")
    postal_code = serializers.CharField(required=False, allow_blank=True, default="")
    country = serializers.CharField(required=False, allow_blank=True, default="")

    class Meta:
        model = User
        fields = (
            "username",
            "email",
            "password",
            "confirm_password",
            "first_name",
            "last_name",
            "phone",
            "address",
            "city",
            "postal_code",
            "country",
        )

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value.lower()

    def validate(self, attrs):
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError(
                {"confirm_password": "Password fields did not match."}
            )
        return attrs

    def create(self, validated_data):
        profile_fields = {
            "phone": validated_data.pop("phone", ""),
            "address": validated_data.pop("address", ""),
            "city": validated_data.pop("city", ""),
            "postal_code": validated_data.pop("postal_code", ""),
            "country": validated_data.pop("country", ""),
        }
        validated_data.pop("confirm_password")
        password = validated_data.pop("password")

        user = User.objects.create_user(password=password, **validated_data)
        # Signal creates the profile; update optional contact details
        profile, _ = UserProfile.objects.get_or_create(user=user)
        for field, value in profile_fields.items():
            setattr(profile, field, value)
        profile.role = UserProfile.ROLE_CUSTOMER
        profile.save()
        return user


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Include serialized user details alongside JWT access and refresh tokens."""

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        profile = getattr(user, "profile", None)
        role = (
            UserProfile.ROLE_ADMIN
            if user.is_superuser
            else (profile.role if profile else UserProfile.ROLE_CUSTOMER)
        )
        token["username"] = user.username
        token["role"] = role
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data


class ProfileUpdateSerializer(serializers.ModelSerializer):
    """Updates both User basic info and UserProfile address/contact fields."""

    phone = serializers.CharField(
        source="profile.phone", required=False, allow_blank=True
    )
    address = serializers.CharField(
        source="profile.address", required=False, allow_blank=True
    )
    city = serializers.CharField(
        source="profile.city", required=False, allow_blank=True
    )
    postal_code = serializers.CharField(
        source="profile.postal_code", required=False, allow_blank=True
    )
    country = serializers.CharField(
        source="profile.country", required=False, allow_blank=True
    )

    class Meta:
        model = User
        fields = (
            "first_name",
            "last_name",
            "email",
            "phone",
            "address",
            "city",
            "postal_code",
            "country",
        )

    def validate_email(self, value):
        user = self.instance
        if User.objects.filter(email__iexact=value).exclude(pk=user.pk).exists():
            raise serializers.ValidationError("This email is already in use.")
        return value.lower()

    def update(self, instance, validated_data):
        profile_data = validated_data.pop("profile", {})

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        profile, _ = UserProfile.objects.get_or_create(user=instance)
        for attr, value in profile_data.items():
            setattr(profile, attr, value)
        profile.save()

        instance.refresh_from_db()
        return instance


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True, write_only=True)
    new_password = serializers.CharField(
        required=True, write_only=True, validators=[validate_password]
    )
    confirm_password = serializers.CharField(required=True, write_only=True)

    def validate_old_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")
        return value

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError(
                {"confirm_password": "New passwords do not match."}
            )
        return attrs


class AdminUserSerializer(UserSerializer):
    orders_count = serializers.IntegerField(read_only=True)

    class Meta(UserSerializer.Meta):
        fields = UserSerializer.Meta.fields + ("orders_count",)
