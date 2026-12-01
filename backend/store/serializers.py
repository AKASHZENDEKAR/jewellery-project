import os
import re
import uuid
from decimal import Decimal
from PIL import Image
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.utils.text import slugify
from rest_framework import serializers
from .models import (
    CartItem,
    Category,
    CustomerProfile,
    Order,
    OrderItem,
    Payment,
    Product,
    Wishlist,
)


def to_decimal(value):
    """Safely convert Djongo Decimal128 or numeric values to Python Decimal."""
    if value is None:
        return Decimal('0.00')
    if hasattr(value, 'to_decimal'):
        return value.to_decimal()
    return Decimal(str(value))


class SubcategorySerializer(serializers.ModelSerializer):
    """Lightweight serializer for subcategories inside a main category."""

    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'image_url']

    def get_image_url(self, obj):
        return obj.image.url if obj.image else ''


class CategorySerializer(serializers.ModelSerializer):
    """Category serializer including nested subcategories for storefront navigation."""

    subcategories = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()
    parent_name = serializers.SerializerMethodField()
    parent_slug = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            'id',
            'name',
            'slug',
            'parent',
            'parent_name',
            'parent_slug',
            'description',
            'image_url',
            'subcategories',
        ]

    def get_image_url(self, obj):
        return obj.image.url if obj.image else ''

    def get_parent_name(self, obj):
        return obj.parent.name if obj.parent else None

    def get_parent_slug(self, obj):
        return obj.parent.slug if obj.parent else None

    def get_subcategories(self, obj):
        # Fetch explicitly to avoid Djongo nested prefetch issues
        children = Category.objects.filter(parent_id=obj.id)
        return SubcategorySerializer(children, many=True).data


class ProductSerializer(serializers.ModelSerializer):
    """Serializer for jewellery products with category names and gallery URLs."""

    category_name = serializers.SerializerMethodField()
    category_slug = serializers.SerializerMethodField()
    parent_category_name = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()
    gallery_images = serializers.SerializerMethodField()
    price = serializers.DecimalField(max_digits=12, decimal_places=2, coerce_to_string=False)

    class Meta:
        model = Product
        fields = [
            'id',
            'name',
            'slug',
            'sku',
            'category',
            'category_name',
            'category_slug',
            'parent_category_name',
            'metal_type',
            'description',
            'price',
            'stock',
            'image_url',
            'gallery_images',
            'is_featured',
            'is_new_arrival',
            'is_best_seller',
            'created_at',
        ]

    def get_category_name(self, obj):
        return obj.category.name if obj.category else ''

    def get_category_slug(self, obj):
        return obj.category.slug if obj.category else ''

    def get_parent_category_name(self, obj):
        if obj.category and obj.category.parent:
            return obj.category.parent.name
        return obj.category.name if obj.category else ''

    def get_image_url(self, obj):
        return obj.image.url if obj.image else ''

    def get_gallery_images(self, obj):
        images = []
        if obj.image:
            images.append(obj.image.url)
        if obj.extra_images:
            for item in obj.extra_images.split(','):
                cleaned = item.strip()
                if cleaned and cleaned not in images:
                    images.append(cleaned)
        return images


class UserSerializer(serializers.ModelSerializer):
    """Safe customer/admin serializer including CustomerProfile contact details."""

    phone = serializers.SerializerMethodField()
    address = serializers.SerializerMethodField()
    city = serializers.SerializerMethodField()
    state = serializers.SerializerMethodField()
    postal_code = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'is_staff',
            'phone',
            'address',
            'city',
            'state',
            'postal_code',
            'date_joined',
        ]

    def _get_profile(self, obj):
        return CustomerProfile.objects.filter(user_id=obj.id).first()

    def get_phone(self, obj):
        profile = self._get_profile(obj)
        return profile.phone if profile else ''

    def get_address(self, obj):
        profile = self._get_profile(obj)
        return profile.address if profile else ''

    def get_city(self, obj):
        profile = self._get_profile(obj)
        return profile.city if profile else ''

    def get_state(self, obj):
        profile = self._get_profile(obj)
        return profile.state if profile else ''

    def get_postal_code(self, obj):
        profile = self._get_profile(obj)
        return profile.postal_code if profile else ''


class RegisterSerializer(serializers.Serializer):
    """Validates customer signup fields and hashes passwords via create_user."""

    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True, required=False)
    first_name = serializers.CharField(max_length=150, required=False, allow_blank=True, default='')
    last_name = serializers.CharField(max_length=150, required=False, allow_blank=True, default='')
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True, default='')

    def validate_username(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Username is required.')
        for existing in User.objects.all():
            if existing.username.lower() == cleaned.lower():
                raise serializers.ValidationError('This username is already taken.')
        return cleaned

    def validate_email(self, value):
        cleaned = value.strip().lower()
        for existing in User.objects.all():
            if existing.email and existing.email.lower() == cleaned:
                raise serializers.ValidationError('An account with this email already exists.')
        return cleaned

    def validate(self, attrs):
        password = attrs.get('password', '')
        confirm_password = attrs.get('confirm_password')
        if confirm_password is not None and password != confirm_password:
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        validate_password(password)
        return attrs


class ProfileUpdateSerializer(serializers.Serializer):
    """Validates profile edits for an authenticated customer."""

    first_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    last_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    email = serializers.EmailField(required=False)
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    address = serializers.CharField(required=False, allow_blank=True)
    city = serializers.CharField(max_length=100, required=False, allow_blank=True)
    state = serializers.CharField(max_length=100, required=False, allow_blank=True)
    postal_code = serializers.CharField(max_length=20, required=False, allow_blank=True)


class CartItemSerializer(serializers.ModelSerializer):
    """Cart item with embedded product info and server-calculated subtotal."""

    product = ProductSerializer(read_only=True)
    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ['id', 'product', 'quantity', 'subtotal', 'added_at']

    def get_subtotal(self, obj):
        unit_price = to_decimal(obj.product.price)
        return float(unit_price * obj.quantity)


class WishlistSerializer(serializers.ModelSerializer):
    """Wishlist item containing full product summary."""

    product = ProductSerializer(read_only=True)

    class Meta:
        model = Wishlist
        fields = ['id', 'product', 'added_at']


class CheckoutSerializer(serializers.Serializer):
    """Validates shipping & contact details during customer checkout."""

    full_name = serializers.CharField(max_length=150)
    phone = serializers.CharField(max_length=20)
    email = serializers.EmailField()
    address = serializers.CharField(max_length=500)
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=100)
    postal_code = serializers.CharField(max_length=20)

    def validate_full_name(self, value):
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError('Please enter your full name.')
        return cleaned

    def validate_phone(self, value):
        cleaned = value.strip()
        digits = re.sub(r'\D', '', cleaned)
        if len(digits) < 7 or len(digits) > 15:
            raise serializers.ValidationError('Please enter a valid phone number (7 to 15 digits).')
        return cleaned

    def validate_address(self, value):
        cleaned = value.strip()
        if len(cleaned) < 5:
            raise serializers.ValidationError('Please enter a complete street address.')
        return cleaned

    def validate_city(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('City is required.')
        return cleaned

    def validate_state(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('State is required.')
        return cleaned

    def validate_postal_code(self, value):
        cleaned = value.strip()
        if not re.match(r'^[A-Za-z0-9\-\s]{4,12}$', cleaned):
            raise serializers.ValidationError('Please enter a valid postal code.')
        return cleaned


class OrderItemSerializer(serializers.ModelSerializer):
    """Order line item preserving product price snapshot and subtotal."""

    price_snapshot = serializers.SerializerMethodField()
    subtotal = serializers.SerializerMethodField()
    product_slug = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = [
            'id',
            'product',
            'product_slug',
            'product_name',
            'image_url',
            'price_snapshot',
            'quantity',
            'subtotal',
        ]

    def get_price_snapshot(self, obj):
        return float(to_decimal(obj.price_snapshot))

    def get_subtotal(self, obj):
        return float(to_decimal(obj.price_snapshot) * obj.quantity)

    def get_product_slug(self, obj):
        return obj.product.slug if obj.product else ''

    def get_image_url(self, obj):
        return obj.product.image.url if (obj.product and obj.product.image) else ''


class PaymentSerializer(serializers.ModelSerializer):
    """Payment status and transaction reference for an order."""

    amount = serializers.SerializerMethodField()

    class Meta:
        model = Payment
        fields = ['id', 'amount', 'method', 'status', 'transaction_id', 'created_at']

    def get_amount(self, obj):
        return float(to_decimal(obj.amount))


class OrderSerializer(serializers.ModelSerializer):
    """Full order representation with items, payment info, and server total."""

    items = serializers.SerializerMethodField()
    payment = serializers.SerializerMethodField()
    total_amount = serializers.SerializerMethodField()
    customer_username = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id',
            'order_number',
            'customer_username',
            'full_name',
            'phone',
            'email',
            'address',
            'city',
            'state',
            'postal_code',
            'total_amount',
            'order_status',
            'payment_status',
            'items',
            'payment',
            'created_at',
        ]

    def get_total_amount(self, obj):
        return float(to_decimal(obj.total_amount))

    def get_customer_username(self, obj):
        return obj.user.username if obj.user else ''

    def get_items(self, obj):
        order_items = OrderItem.objects.filter(order_id=obj.id)
        return OrderItemSerializer(order_items, many=True).data

    def get_payment(self, obj):
        payment_obj = Payment.objects.filter(order_id=obj.id).first()
        return PaymentSerializer(payment_obj).data if payment_obj else None


ALLOWED_IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp'}
MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024


def validate_uploaded_image(image_file):
    """Validate uploaded image extension, size, and binary integrity."""
    if not image_file:
        return image_file

    ext = os.path.splitext(image_file.name)[1].lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise serializers.ValidationError('Only JPG, JPEG, PNG, and WEBP images are allowed.')

    if image_file.size > MAX_IMAGE_SIZE_BYTES:
        raise serializers.ValidationError('Image file size must be 5 MB or smaller.')

    try:
        img = Image.open(image_file)
        img.verify()
        image_file.seek(0)
    except Exception:
        raise serializers.ValidationError('Uploaded file is not a valid image.')

    image_file.name = f'{uuid.uuid4().hex[:12]}{ext}'
    return image_file


def generate_unique_slug(model_cls, name, instance_id=None):
    """Generate a unique URL slug for Category or Product."""
    base = slugify(name) or 'item'
    candidate = base
    counter = 1
    while True:
        existing = model_cls.objects.filter(slug=candidate).first()
        if not existing or (instance_id and existing.id == instance_id):
            return candidate
        counter += 1
        candidate = f'{base}-{counter}'


class AdminCategoryWriteSerializer(serializers.Serializer):
    """Validates category creation and updates in the admin panel."""

    name = serializers.CharField(max_length=120)
    parent = serializers.IntegerField(required=False, allow_null=True)
    description = serializers.CharField(required=False, allow_blank=True, default='')
    image = serializers.ImageField(required=False, allow_null=True)

    def validate_name(self, value):
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError('Category name must be at least 2 characters.')
        return cleaned

    def validate_image(self, value):
        return validate_uploaded_image(value)


class AdminProductWriteSerializer(serializers.Serializer):
    """Validates product creation and editing with safe image upload checks."""

    name = serializers.CharField(max_length=200)
    sku = serializers.CharField(max_length=60, required=False, allow_blank=True)
    category = serializers.IntegerField()
    metal_type = serializers.ChoiceField(choices=['Gold', 'Silver', 'Diamond'])
    description = serializers.CharField()
    price = serializers.DecimalField(max_digits=12, decimal_places=2)
    stock = serializers.IntegerField(min_value=0)
    image = serializers.ImageField(required=False, allow_null=True)
    extra_images = serializers.CharField(required=False, allow_blank=True, default='')
    is_featured = serializers.BooleanField(required=False, default=False)
    is_new_arrival = serializers.BooleanField(required=False, default=False)
    is_best_seller = serializers.BooleanField(required=False, default=False)

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError('Price must be greater than zero.')
        return value

    def validate_category(self, value):
        if not Category.objects.filter(id=value).exists():
            raise serializers.ValidationError('Selected category does not exist.')
        return value

    def validate_image(self, value):
        return validate_uploaded_image(value)
