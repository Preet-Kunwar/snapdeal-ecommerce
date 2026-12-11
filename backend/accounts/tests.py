from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import UserProfile


class AuthAndAdminUserTests(APITestCase):
    def setUp(self):
        self.register_url = reverse("auth-register")
        self.login_url = reverse("auth-login")
        self.profile_url = reverse("auth-profile")
        self.change_pw_url = reverse("auth-change-password")
        self.logout_url = reverse("auth-logout")

        self.customer = User.objects.create_user(
            username="john",
            email="john@example.com",
            password="Password@123",
            first_name="John",
            last_name="Doe",
        )
        self.admin = User.objects.create_user(
            username="adminuser",
            email="admin@example.com",
            password="AdminPass@123",
            is_staff=True,
            is_superuser=True,
        )

    def test_register_creates_customer_profile_and_tokens(self):
        payload = {
            "username": "alice",
            "email": "alice@example.com",
            "password": "StrongPassword@123",
            "confirm_password": "StrongPassword@123",
            "first_name": "Alice",
            "last_name": "Smith",
            "city": "Seattle",
        }
        response = self.client.post(self.register_url, payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
        self.assertEqual(response.data["user"]["role"], UserProfile.ROLE_CUSTOMER)
        user = User.objects.get(username="alice")
        self.assertEqual(user.profile.city, "Seattle")

    def test_login_and_logout_flow(self):
        login_res = self.client.post(
            self.login_url,
            {"username": "john", "password": "Password@123"},
            format="json",
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        access = login_res.data["access"]
        refresh = login_res.data["refresh"]

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        logout_res = self.client.post(
            self.logout_url, {"refresh": refresh}, format="json"
        )
        self.assertEqual(logout_res.status_code, status.HTTP_200_OK)

    def test_profile_retrieve_and_update(self):
        self.client.force_authenticate(user=self.customer)
        get_res = self.client.get(self.profile_url)
        self.assertEqual(get_res.status_code, status.HTTP_200_OK)
        self.assertEqual(get_res.data["username"], "john")

        patch_res = self.client.patch(
            self.profile_url,
            {"first_name": "Johnny", "city": "Boston", "phone": "555-1234"},
            format="json",
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data["first_name"], "Johnny")
        self.assertEqual(patch_res.data["profile"]["city"], "Boston")

    def test_change_password(self):
        self.client.force_authenticate(user=self.customer)
        bad_res = self.client.post(
            self.change_pw_url,
            {
                "old_password": "WrongPassword",
                "new_password": "NewStrongPass@123",
                "confirm_password": "NewStrongPass@123",
            },
            format="json",
        )
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

        ok_res = self.client.post(
            self.change_pw_url,
            {
                "old_password": "Password@123",
                "new_password": "NewStrongPass@123",
                "confirm_password": "NewStrongPass@123",
            },
            format="json",
        )
        self.assertEqual(ok_res.status_code, status.HTTP_200_OK)
        self.customer.refresh_from_db()
        self.assertTrue(self.customer.check_password("NewStrongPass@123"))

    def test_admin_endpoints_role_protection_and_user_toggle(self):
        dashboard_url = reverse("admin-dashboard")
        users_url = reverse("admin-user-list")
        toggle_url = reverse("admin-user-toggle-active", args=[self.customer.id])

        # Customer forbidden
        self.client.force_authenticate(user=self.customer)
        self.assertEqual(
            self.client.get(dashboard_url).status_code, status.HTTP_403_FORBIDDEN
        )
        self.assertEqual(
            self.client.get(users_url).status_code, status.HTTP_403_FORBIDDEN
        )

        # Admin allowed
        self.client.force_authenticate(user=self.admin)
        self.assertEqual(
            self.client.get(dashboard_url).status_code, status.HTTP_200_OK
        )
        users_res = self.client.get(users_url, {"search": "john"})
        self.assertEqual(users_res.status_code, status.HTTP_200_OK)
        self.assertEqual(users_res.data["count"], 1)

        toggle_res = self.client.patch(toggle_url)
        self.assertEqual(toggle_res.status_code, status.HTTP_200_OK)
        self.customer.refresh_from_db()
        self.assertFalse(self.customer.is_active)
