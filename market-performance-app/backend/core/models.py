from django.db import models
from django.conf import settings


class Region(models.Model):
    """A geographical trading region, e.g. 'South East Asia'."""
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class Vessel(models.Model):
    """A vessel that belongs to a region, e.g. 'East Bangkok'."""
    name = models.CharField(max_length=150, unique=True)
    region = models.ForeignKey(Region, on_delete=models.CASCADE, related_name='vessels')

    def __str__(self):
        return f"{self.name} ({self.region.name})"


class DailyRate(models.Model):
    """
    One row = one vessel's market rate and hire rate for a single day.

    - market_rate / hire_rate are used to draw the "Hire vs Market Rate" line chart.
    - hs_code is only shown to admins when hovering a point on the vessel-level
      chart. It is intentionally left out of the aggregated (all vessel) view.
    """
    vessel = models.ForeignKey(Vessel, on_delete=models.CASCADE, related_name='daily_rates')
    date = models.DateField()
    hs_code = models.CharField(max_length=50)
    market_rate = models.DecimalField(max_digits=10, decimal_places=2)
    hire_rate = models.DecimalField(max_digits=10, decimal_places=2)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        # Only one entry per vessel per day - keeps the data clean for charting
        unique_together = ('vessel', 'date')
        ordering = ['date']

    def __str__(self):
        return f"{self.vessel.name} - {self.date}"
