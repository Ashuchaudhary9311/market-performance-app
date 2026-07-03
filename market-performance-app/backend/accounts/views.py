from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import RoleTokenObtainPairSerializer


class RoleTokenObtainPairView(TokenObtainPairView):
    """Login endpoint - returns access token, refresh token, and role."""
    serializer_class = RoleTokenObtainPairSerializer
