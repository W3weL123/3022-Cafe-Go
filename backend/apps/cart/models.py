from django.db import models
from django.contrib.auth import get_user_model
from apps.menu.models import MenuItem

User = get_user_model()


class Cart(models.Model):
    cart_id = models.AutoField(primary_key=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'cart'
        managed = False  # Use existing table

    def __str__(self):
        return f"Cart {self.cart_id} for {self.user.username}"


class CartItem(models.Model):
    cart_item_id = models.AutoField(primary_key=True)
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, db_column='cart_id')
    item = models.ForeignKey(MenuItem, on_delete=models.CASCADE, db_column='item_id')
    quantity = models.PositiveIntegerField()
    added_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'cart_items'
        managed = False  # Use existing table

    def __str__(self):
        return f"CartItem {self.cart_item_id}: {self.item.name} x {self.quantity}"


class CartItemAddOn(models.Model):
    cart_item_add_on_id = models.AutoField(primary_key=True)
    cart_item = models.ForeignKey(CartItem, on_delete=models.CASCADE, db_column='cart_item_id')
    add_on_id = models.IntegerField()
    quantity = models.PositiveIntegerField(default=1)
    additional_price = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        db_table = 'cart_item_add_ons'
        managed = False  # Use existing table

    def __str__(self):
        return f"AddOn {self.add_on_id} for CartItem {self.cart_item_id}"
