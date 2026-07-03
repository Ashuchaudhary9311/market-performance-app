from django.db.models import Sum
from rest_framework import viewsets, generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Region, Vessel, DailyRate
from .permissions import IsAdminRoleOrReadOnly
from .serializers import (
    RegionSerializer,
    VesselSerializer,
    DailyRateSerializer,
    VesselChartPointSerializer,
    AggregatedChartPointSerializer,
)


class RegionViewSet(viewsets.ReadOnlyModelViewSet):
    """List regions - used to populate filters on the frontend."""
    queryset = Region.objects.all()
    serializer_class = RegionSerializer
    permission_classes = [IsAuthenticated]


class VesselViewSet(viewsets.ReadOnlyModelViewSet):
    """List vessels - used to populate the 'Select Vessel' dropdown."""
    queryset = Vessel.objects.select_related('region').all()
    serializer_class = VesselSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = super().get_queryset()
        region_id = self.request.query_params.get('region')
        if region_id:
            queryset = queryset.filter(region_id=region_id)
        return queryset


class DailyRateViewSet(viewsets.ModelViewSet):
    """
    Admins use this to enter daily data (POST) and manage existing entries.
    Office Users can only list/retrieve (GET) via the read-only permission.
    """
    queryset = DailyRate.objects.select_related('vessel').all().order_by('-date')
    serializer_class = DailyRateSerializer
    permission_classes = [IsAdminRoleOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


def _filter_by_date_range(queryset, request):
    """Small helper shared by both chart endpoints below."""
    date_from = request.query_params.get('from')
    date_to = request.query_params.get('to')
    if date_from:
        queryset = queryset.filter(date__gte=date_from)
    if date_to:
        queryset = queryset.filter(date__lte=date_to)
    return queryset


class VesselPerformanceView(APIView):
    """
    GET /api/rates/vessel/<vessel_id>/?from=YYYY-MM-DD&to=YYYY-MM-DD

    Returns the daily hire vs market rate series (with HS code) for one
    vessel. This powers the top chart in the screenshot ("Hire vs Market
    Rate - Hover to see HS Code").
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, vessel_id):
        rates = DailyRate.objects.filter(vessel_id=vessel_id)
        rates = _filter_by_date_range(rates, request).order_by('date')

        points = [
            {
                'date': r.date,
                'hire_rate': r.hire_rate,
                'market_rate': r.market_rate,
                'hs_code': r.hs_code,
            }
            for r in rates
        ]
        serializer = VesselChartPointSerializer(points, many=True)
        return Response(serializer.data)


class AggregatedPerformanceView(APIView):
    """
    GET /api/rates/aggregated/?from=YYYY-MM-DD&to=YYYY-MM-DD

    Returns, for every date in range, the SUM of hire_rate and market_rate
    across all vessels. HS code is deliberately not included, matching the
    "Aggregated Hire vs Market (All Vessels)" chart in the screenshot.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        rates = DailyRate.objects.all()
        rates = _filter_by_date_range(rates, request)

        daily_totals = (
            rates.values('date')
            .annotate(
                hire_rate_sum=Sum('hire_rate'),
                market_rate_sum=Sum('market_rate'),
            )
            .order_by('date')
        )
        serializer = AggregatedChartPointSerializer(daily_totals, many=True)
        return Response(serializer.data)
