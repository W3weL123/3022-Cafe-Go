from django.db import models

class Inventory(models.Model):
    ingredient_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=255, unique=True)
    stock = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(max_length=50)
    reorder_level = models.IntegerField(default=0)
    last_updated = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'inventory'
        managed = False  # Use existing table

    def __str__(self):
        return self.name


class AddOn(models.Model):
    add_on_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=255)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    category = models.CharField(max_length=100, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'add_ons'
        managed = False  # Use existing table

    def __str__(self):
        return self.name
