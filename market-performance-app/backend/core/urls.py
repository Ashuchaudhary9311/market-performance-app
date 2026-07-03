from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    RegionViewSet,
    VesselViewSet,
    DailyRateViewSet,
    VesselPerformanceView,
    AggregatedPerformanceView,
)

router = DefaultRouter()
router.register('regions', RegionViewSet, basename='region')
router.register('vessels', VesselViewSet, basename='vessel')
router.register('rates', DailyRateViewSet, basename='daily-rate')

urlpatterns = [
    # Custom endpoints MUST come before the router include, otherwise the
    # router's "rates" viewset catches /rates/aggregated/ and /rates/vessel/<id>/
    path('rates/vessel/<int:vessel_id>/', VesselPerformanceView.as_view(), name='vessel-performance'),
    path('rates/aggregated/', AggregatedPerformanceView.as_view(), name='aggregated-performance'),
    path('', include(router.urls)),
]
