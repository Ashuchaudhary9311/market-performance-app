from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdminRoleOrReadOnly(BasePermission):
    """
    Office Users can only read (GET) data.
    Only users with role=ADMIN can create/update/delete daily rate entries.
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return request.user and request.user.is_authenticated
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == 'ADMIN'
        )
