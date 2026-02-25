from django.db import models

class MenuItem(models.Model):
    item_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    category = models.CharField(max_length=100, blank=True, null=True)
    image = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'menu_items'
        managed = False  # Use existing table

    def __str__(self):
        return self.name
    
    @property
    def ingredients(self):
        """Get ingredients as a formatted string from menu_ingredients table using raw SQL"""
        try:
            from django.db import connection
            with connection.cursor() as cursor:
                cursor.execute("""
                    SELECT i.name, mi.quantity_needed, mi.unit 
                    FROM menu_ingredients mi
                    JOIN inventory i ON mi.ingredient_id = i.ingredient_id
                    WHERE mi.item_id = %s
                """, [self.item_id])
                rows = cursor.fetchall()
                
                ingredient_list = []
                for name, quantity, unit in rows:
                    ingredient_list.append(f"{name} ({quantity} {unit})")
                return ', '.join(ingredient_list)
        except:
            return ""

class MenuIngredient(models.Model):
    item_id = models.IntegerField()
    ingredient_id = models.IntegerField()
    quantity_needed = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(max_length=50)

    class Meta:
        db_table = 'menu_ingredients'
        managed = False  # Use existing table
        unique_together = ('item_id', 'ingredient_id')

    def __str__(self):
        return f"Menu Item {self.item_id} - Ingredient {self.ingredient_id}"
