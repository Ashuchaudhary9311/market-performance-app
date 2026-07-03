"""
Quick script to fill the database with sample regions, vessels, users,
and ~90 days of daily rates, so the dashboards have something to show
right after setup.

Run with: python manage.py seed_data
"""
import random
from datetime import date, timedelta

from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

from core.models import Region, Vessel, DailyRate

User = get_user_model()


class Command(BaseCommand):
    help = 'Seeds the database with demo regions, vessels, users, and daily rates'

    def handle(self, *args, **kwargs):
        # 1. Create demo users
        if not User.objects.filter(username='admin1').exists():
            User.objects.create_user(username='admin1', password='Admin@123', role='ADMIN')
            self.stdout.write(self.style.SUCCESS('Created admin user -> admin1 / Admin@123'))

        if not User.objects.filter(username='user1').exists():
            User.objects.create_user(username='user1', password='User@123', role='OFFICE_USER')
            self.stdout.write(self.style.SUCCESS('Created office user -> user1 / User@123'))

        # 2. Create regions and vessels
        region_vessel_map = {
            'South East Asia': ['East Bangkok', 'West Singapore'],
            'Middle East': ['Dubai Star', 'Jeddah Pearl'],
        }

        hs_codes = ['HS1_38', 'HS2_44', 'HS3_12', 'HS4_29']

        for region_name, vessel_names in region_vessel_map.items():
            region, _ = Region.objects.get_or_create(name=region_name)
            for vessel_name in vessel_names:
                vessel, _ = Vessel.objects.get_or_create(name=vessel_name, region=region)

                # 3. Create 90 days of rates for each vessel
                start_date = date.today() - timedelta(days=90)
                base_rate = random.uniform(90, 120)

                for day_offset in range(90):
                    current_date = start_date + timedelta(days=day_offset)
                    drift = random.uniform(-2, 2)
                    base_rate = max(50, base_rate + drift)
                    market_rate = round(base_rate, 2)
                    hire_rate = round(base_rate - random.uniform(0, 5), 2)

                    DailyRate.objects.get_or_create(
                        vessel=vessel,
                        date=current_date,
                        defaults={
                            'hs_code': random.choice(hs_codes),
                            'market_rate': market_rate,
                            'hire_rate': hire_rate,
                        },
                    )

        self.stdout.write(self.style.SUCCESS('Demo data seeded successfully.'))
