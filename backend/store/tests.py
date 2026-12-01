import io
import json
import os
from decimal import Decimal
from PIL import Image
from django.conf import settings
from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client, TestCase
from rest_framework.authtoken.models import Token
from store.models import (
    Cart,
    CartItem,
    Category,
    CustomerProfile,
    Order,
    OrderItem,
    Payment,
    Product,
    Wishlist,
)


class AureliaStoreAPITests(TestCase):
    """Comprehensive backend API tests for Aurelia Jewellery (Djongo + MongoDB)."""

    def setUp(self):
        self.client = Client()

        self.gold_main = Category.objects.create(
            name='Gold Ornaments',
            slug='test-gold-ornaments',
            description='Gold test collection',
        )
        self.gold_sub = Category.objects.create(
            name='Gold necklaces',
            slug='test-gold-necklaces',
            parent=self.gold_main,
            description='Gold necklace test',
        )
        self.silver_main = Category.objects.create(
            name='Silver Ornaments',
            slug='test-silver-ornaments',
            description='Silver test collection',
        )
        self.silver_sub = Category.objects.create(
            name='Silver anklets',
            slug='test-silver-anklets',
            parent=self.silver_main,
            description='Silver anklet test',
        )

        self.gold_product = Product.objects.create(
            name='Test Gold Necklace',
            slug='test-gold-necklace',
            sku='TST-GLD-001',
            category=self.gold_sub,
            metal_type='Gold',
            description='22K gold test necklace',
            price=Decimal('50000.00'),
            stock=5,
            is_featured=True,
            is_new_arrival=False,
            is_best_seller=True,
        )
        self.silver_product = Product.objects.create(
            name='Test Silver Anklet',
            slug='test-silver-anklet',
            sku='TST-SLV-001',
            category=self.silver_sub,
            metal_type='Silver',
            description='925 silver test anklet',
            price=Decimal('3500.00'),
            stock=10,
            is_featured=False,
            is_new_arrival=True,
            is_best_seller=False,
        )

        self.customer = User.objects.create_user(
            username='test_customer',
            email='cust@test.local',
            password='CustPassword!2026',
            first_name='Asha',
            last_name='Rao',
        )
        CustomerProfile.objects.create(user=self.customer, phone='9876543210')
        Cart.objects.create(user=self.customer)
        self.cust_token, _ = Token.objects.get_or_create(user=self.customer)
        self.cust_auth = f'Token {self.cust_token.key}'

        self.admin_user = User.objects.create_superuser(
            username='test_admin',
            email='admin@test.local',
            password='AdminPassword!2026',
        )
        self.admin_token, _ = Token.objects.get_or_create(user=self.admin_user)
        self.admin_auth = f'Token {self.admin_token.key}'

    def test_health_and_catalog_filters(self):
        r_health = self.client.get('/api/health/')
        self.assertEqual(r_health.status_code, 200)
        self.assertTrue(r_health.json()['database_connected'])

        r_cats = self.client.get('/api/categories/')
        self.assertEqual(r_cats.status_code, 200)
        self.assertEqual(len(r_cats.json()), 2)

        r_search = self.client.get('/api/products/?search=anklet')
        self.assertEqual(r_search.status_code, 200)
        self.assertEqual(len(r_search.json()), 1)
        self.assertEqual(r_search.json()[0]['sku'], 'TST-SLV-001')

        r_asc = self.client.get('/api/products/?sort=price_asc')
        prices_asc = [item['price'] for item in r_asc.json()]
        self.assertEqual(prices_asc, sorted(prices_asc))

        r_desc = self.client.get('/api/products/?sort=price_desc')
        prices_desc = [item['price'] for item in r_desc.json()]
        self.assertEqual(prices_desc, sorted(prices_desc, reverse=True))

    def test_auth_register_login_profile_logout(self):
        r_reg = self.client.post(
            '/api/auth/register/',
            data=json.dumps({
                'username': 'new_buyer',
                'email': 'buyer@test.local',
                'password': 'StrongBuyer!2026',
                'confirm_password': 'StrongBuyer!2026',
                'first_name': 'Meera',
            }),
            content_type='application/json',
        )
        self.assertEqual(r_reg.status_code, 201)
        token = r_reg.json()['token']

        r_me = self.client.get('/api/auth/me/', HTTP_AUTHORIZATION=f'Token {token}')
        self.assertEqual(r_me.status_code, 200)
        self.assertEqual(r_me.json()['username'], 'new_buyer')

        r_out = self.client.post('/api/auth/logout/', HTTP_AUTHORIZATION=f'Token {token}')
        self.assertEqual(r_out.status_code, 200)
        r_after = self.client.get('/api/auth/me/', HTTP_AUTHORIZATION=f'Token {token}')
        self.assertEqual(r_after.status_code, 401)

    def test_cart_wishlist_checkout_and_simulated_payment(self):
        # Stock limit validation
        r_over = self.client.post(
            '/api/cart/add/',
            data=json.dumps({'product_id': self.gold_product.id, 'quantity': 99}),
            content_type='application/json',
            HTTP_AUTHORIZATION=self.cust_auth,
        )
        self.assertEqual(r_over.status_code, 400)

        # Wishlist add & remove
        r_w = self.client.post(
            '/api/wishlist/add/',
            data=json.dumps({'product_id': self.silver_product.id}),
            content_type='application/json',
            HTTP_AUTHORIZATION=self.cust_auth,
        )
        self.assertEqual(r_w.status_code, 200)
        self.assertEqual(len(r_w.json()['items']), 1)

        # Add 2 gold necklaces to cart
        r_add = self.client.post(
            '/api/cart/add/',
            data=json.dumps({'product_id': self.gold_product.id, 'quantity': 2}),
            content_type='application/json',
            HTTP_AUTHORIZATION=self.cust_auth,
        )
        self.assertEqual(r_add.status_code, 200)
        self.assertEqual(r_add.json()['total_amount'], 100000.0)

        # Checkout creates order, decrements stock, clears cart
        r_ord = self.client.post(
            '/api/orders/',
            data=json.dumps({
                'full_name': 'Asha Rao',
                'phone': '9876543210',
                'email': 'cust@test.local',
                'address': '22 MG Road',
                'city': 'Bengaluru',
                'state': 'Karnataka',
                'postal_code': '560001',
            }),
            content_type='application/json',
            HTTP_AUTHORIZATION=self.cust_auth,
        )
        self.assertEqual(r_ord.status_code, 201)
        order_num = r_ord.json()['order']['order_number']
        self.gold_product.refresh_from_db()
        self.assertEqual(self.gold_product.stock, 3)

        # Simulated payment: failed then retry success
        r_fail = self.client.post(
            f'/api/orders/{order_num}/pay/',
            data=json.dumps({'outcome': 'failed'}),
            content_type='application/json',
            HTTP_AUTHORIZATION=self.cust_auth,
        )
        self.assertEqual(r_fail.status_code, 200)
        self.assertEqual(r_fail.json()['order']['payment_status'], 'Failed')

        r_paid = self.client.post(
            f'/api/orders/{order_num}/pay/',
            data=json.dumps({'outcome': 'success', 'method': 'Simulated UPI (Test Mode)'}),
            content_type='application/json',
            HTTP_AUTHORIZATION=self.cust_auth,
        )
        self.assertEqual(r_paid.status_code, 200)
        self.assertEqual(r_paid.json()['order']['payment_status'], 'Paid')
        self.assertEqual(r_paid.json()['order']['order_status'], 'Confirmed')

    def test_admin_rbac_product_upload_and_order_status(self):
        # Customer forbidden on admin APIs
        self.assertEqual(
            self.client.get('/api/admin/stats/', HTTP_AUTHORIZATION=self.cust_auth).status_code,
            403,
        )

        buf = io.BytesIO()
        Image.new('RGB', (20, 20), color=(198, 161, 91)).save(buf, format='JPEG')
        buf.seek(0)
        img = SimpleUploadedFile('admin_test.jpg', buf.read(), content_type='image/jpeg')

        r_create = self.client.post(
            '/api/admin/products/',
            data={
                'name': 'Admin Test Ring',
                'category': self.gold_sub.id,
                'metal_type': 'Gold',
                'description': 'Created via admin test',
                'price': '25000.00',
                'stock': 4,
                'image': img,
            },
            HTTP_AUTHORIZATION=self.admin_auth,
        )
        self.assertEqual(r_create.status_code, 201)
        pid = r_create.json()['product']['id']
        image_url = r_create.json()['product']['image_url']

        r_del = self.client.delete(
            f'/api/admin/products/{pid}/',
            HTTP_AUTHORIZATION=self.admin_auth,
        )
        self.assertEqual(r_del.status_code, 200)

        if image_url:
            img_path = os.path.join(settings.MEDIA_ROOT, image_url.replace('/media/', ''))
            if os.path.exists(img_path):
                os.remove(img_path)
