from rest_framework import serializers
from .models import Region, Vessel, DailyRate


class RegionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Region
        fields = ['id', 'name']


class VesselSerializer(serializers.ModelSerializer):
    region_name = serializers.CharField(source='region.name', read_only=True)

    class Meta:
        model = Vessel
        fields = ['id', 'name', 'region', 'region_name']


class DailyRateSerializer(serializers.ModelSerializer):
    """Used by admins to create/list the raw daily rate entries."""
    vessel_name = serializers.CharField(source='vessel.name', read_only=True)

    class Meta:
        model = DailyRate
        fields = [
            'id', 'vessel', 'vessel_name', 'date',
            'hs_code', 'market_rate', 'hire_rate',
            'created_by', 'created_at',
        ]
        read_only_fields = ['created_by', 'created_at']


class VesselChartPointSerializer(serializers.Serializer):
    """One point on the single-vessel Hire vs Market Rate chart."""
    date = serializers.DateField()
    hire_rate = serializers.DecimalField(max_digits=10, decimal_places=2)
    market_rate = serializers.DecimalField(max_digits=10, decimal_places=2)
    hs_code = serializers.CharField()


class AggregatedChartPointSerializer(serializers.Serializer):
    """One point on the aggregated (all vessels) chart. No HS code here."""
    date = serializers.DateField()
    hire_rate_sum = serializers.DecimalField(max_digits=12, decimal_places=2)
    market_rate_sum = serializers.DecimalField(max_digits=12, decimal_places=2)
