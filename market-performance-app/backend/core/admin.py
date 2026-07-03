from django.contrib import admin
from .models import Region, Vessel, DailyRate


@admin.register(Region)
class RegionAdmin(admin.ModelAdmin):
    list_display = ('id', 'name')
    search_fields = ('name',)


@admin.register(Vessel)
class VesselAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'region')
    list_filter = ('region',)
    search_fields = ('name',)


@admin.register(DailyRate)
class DailyRateAdmin(admin.ModelAdmin):
    # Lets an Admin enter/edit daily data straight from the Django admin
    # panel too, as an alternative to the React form.
    list_display = ('vessel', 'date', 'hs_code', 'market_rate', 'hire_rate')
    list_filter = ('vessel__region', 'vessel')
    date_hierarchy = 'date'
