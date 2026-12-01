import os
from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from store.models import Cart, CustomerProfile


class Command(BaseCommand):
    help = 'Create demo admin and customer accounts from environment variables in backend/.env.'

    def handle(self, *args, **options):
        admin_username = os.getenv('DEMO_ADMIN_USERNAME', '').strip()
        admin_email = os.getenv('DEMO_ADMIN_EMAIL', '').strip()
        admin_password = os.getenv('DEMO_ADMIN_PASSWORD', '').strip()

        customer_username = os.getenv('DEMO_CUSTOMER_USERNAME', '').strip()
        customer_email = os.getenv('DEMO_CUSTOMER_EMAIL', '').strip()
        customer_password = os.getenv('DEMO_CUSTOMER_PASSWORD', '').strip()

        if admin_username and admin_password:
            admin_user = User.objects.filter(username=admin_username).first()
            if not admin_user:
                admin_user = User.objects.create_superuser(
                    username=admin_username,
                    email=admin_email or f'{admin_username}@aureliajewellery.local',
                    password=admin_password,
                    first_name='Aurelia',
                    last_name='Admin',
                )
                self.stdout.write(f'Created demo admin: {admin_user.username}')
            else:
                admin_user.is_staff = True
                admin_user.is_superuser = True
                admin_user.set_password(admin_password)
                admin_user.save()
                self.stdout.write(f'Updated demo admin: {admin_user.username}')
            CustomerProfile.objects.get_or_create(user=admin_user, defaults={'phone': '9876543210'})
            Cart.objects.get_or_create(user=admin_user)
        else:
            self.stdout.write('Skipped demo admin (DEMO_ADMIN_USERNAME / DEMO_ADMIN_PASSWORD not set).')

        if customer_username and customer_password:
            customer_user = User.objects.filter(username=customer_username).first()
            if not customer_user:
                customer_user = User.objects.create_user(
                    username=customer_username,
                    email=customer_email or f'{customer_username}@aureliajewellery.local',
                    password=customer_password,
                    first_name='Priya',
                    last_name='Sharma',
                )
                self.stdout.write(f'Created demo customer: {customer_user.username}')
            else:
                customer_user.set_password(customer_password)
                customer_user.save()
                self.stdout.write(f'Updated demo customer: {customer_user.username}')
            CustomerProfile.objects.get_or_create(
                user=customer_user,
                defaults={
                    'phone': '9820012345',
                    'address': '14 Heritage Boulevard, Bandra West',
                    'city': 'Mumbai',
                    'state': 'Maharashtra',
                    'postal_code': '400050',
                },
            )
            Cart.objects.get_or_create(user=customer_user)
        else:
            self.stdout.write('Skipped demo customer (DEMO_CUSTOMER_USERNAME / DEMO_CUSTOMER_PASSWORD not set).')

        self.stdout.write(self.style.SUCCESS('Demo account setup complete.'))
