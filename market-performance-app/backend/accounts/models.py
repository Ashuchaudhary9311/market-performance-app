from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """
    Custom user model with a role field.

    ADMIN  -> can enter daily data and view all dashboards
    OFFICE_USER -> read-only access to dashboards, cannot enter data
    """

    class Role(models.TextChoices):
        ADMIN = 'ADMIN', 'Office Admin'
        OFFICE_USER = 'OFFICE_USER', 'Office User'

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.OFFICE_USER,
    )

    def is_admin_role(self):
        return self.role == self.Role.ADMIN

    def __str__(self):
        return f"{self.username} ({self.role})"
