from django.db import models
from django.utils import timezone

class Order(models.Model):
    order_id = models.AutoField(primary_key=True)
    user_id = models.IntegerField()
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(
        max_length=50,
        choices=[
            ('Pending', 'Pending'),
            ('Confirmed', 'Confirmed'),
            ('Preparing', 'Preparing'),
            ('Ready for Pickup/Delivery', 'Ready for Pickup/Delivery'),
            ('Ready for claim', 'Ready for claim'),
            ('Out for Delivery', 'Out for Delivery'),
            ('Delivered/Completed', 'Delivered/Completed'),
            ('Cancelled', 'Cancelled'),
            ('Refunded', 'Refunded')
        ],
        default='Pending'
    )
    delivery_address = models.TextField(blank=True, null=True)
    order_type = models.CharField(
        max_length=20,
        choices=[
            ('Dine-in', 'Dine-in'),
            ('Takeout', 'Takeout'),
            ('Delivery', 'Delivery')
        ],
        default='Takeout'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'orders'
        managed = False  # Use existing table

    def __str__(self):
        return f"Order {self.order_id}"
    
    @property
    def customer_name(self):
        """Get customer name from user_id using raw SQL"""
        try:
            from django.db import connection
            with connection.cursor() as cursor:
                cursor.execute("""
                    SELECT CONCAT(first_name, ' ', last_name) 
                    FROM users 
                    WHERE user_id = %s
                """, [self.user_id])
                result = cursor.fetchone()
                return result[0] if result else "Unknown Customer"
        except:
            return "Unknown Customer"
    
    @property
    def items(self):
        """Get order items using raw SQL"""
        try:
            from django.db import connection
            with connection.cursor() as cursor:
                cursor.execute("""
                    SELECT oi.order_item_id, oi.quantity, oi.subtotal,
                           mi.name, mi.price
                    FROM order_items oi
                    JOIN menu_items mi ON oi.item_id = mi.item_id
                    WHERE oi.order_id = %s
                """, [self.order_id])
                rows = cursor.fetchall()
                
                items_list = []
                for order_item_id, quantity, subtotal, name, price in rows:
                    items_list.append({
                        'order_item_id': order_item_id,
                        'name': name,
                        'quantity': quantity,
                        'price': float(price),
                        'subtotal': float(subtotal)
                    })
                return items_list
        except:
            return []

class OrderItem(models.Model):
    order_item_id = models.AutoField(primary_key=True)
    order_id = models.IntegerField()
    item_id = models.IntegerField()
    quantity = models.IntegerField()
    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'order_items'
        managed = False  # Use existing table

    def __str__(self):
        return f"OrderItem {self.order_item_id}"
