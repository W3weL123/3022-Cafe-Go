from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.db import connection
from authentication.permissions import IsAdminUser

@api_view(['GET'])
@permission_classes([AllowAny])  # Menu items should be accessible to all for customer browsing
def menu_items(request):
    """
    Get real menu items from database (only active items)
    """
    try:
        cursor = connection.cursor()
        
        # Fetch only active menu items from database with ingredients
        cursor.execute("""
            SELECT mi.item_id, mi.name, mi.description, mi.price, mi.category, 
                   mi.image, mi.created_at, mi.updated_at
            FROM menu_items mi
            WHERE mi.is_active = 1
            ORDER BY mi.category, mi.name
        """)
        
        items_data = cursor.fetchall()
        
        # Convert to list of dictionaries
        menu_list = []
        for row in items_data:
            item_id = row[0]
            
            # Get ingredients for this menu item
            cursor.execute("""
                SELECT i.name, mi.quantity_needed, mi.unit
                FROM menu_ingredients mi
                JOIN inventory i ON mi.ingredient_id = i.ingredient_id
                WHERE mi.item_id = %s
            """, [item_id])
            ingredients_data = cursor.fetchall()
            
            # Format ingredients as string: "Ingredient1 (quantity unit), Ingredient2 (quantity unit)"
            ingredients_list = []
            for ing_row in ingredients_data:
                ingredients_list.append(f"{ing_row[0]} ({ing_row[1]} {ing_row[2]})")
            ingredients_string = ", ".join(ingredients_list)
            
            menu_list.append({
                'item_id': item_id,
                'name': row[1],
                'description': row[2],
                'price': float(row[3]),
                'category': row[4],
                'image': row[5],
                'ingredients': ingredients_string,
                'is_active': True,
                'created_at': row[6].isoformat() if row[6] else None,
                'updated_at': row[7].isoformat() if row[7] else None
            })
        
        return Response(menu_list, status=200)
        
    except Exception as e:
        return Response({
            'error': 'Failed to fetch menu items',
            'details': str(e)
        }, status=500)

@api_view(['PATCH'])
@permission_classes([AllowAny])  # Temporarily disable auth for testing
def update_menu_item(request, item_id):
    """
    Update a menu item (all fields)
    """
    try:
        from django.db import transaction
        
        with transaction.atomic():
            cursor = connection.cursor()
            
            # Check if item exists
            cursor.execute("SELECT item_id FROM menu_items WHERE item_id = %s", [item_id])
            if not cursor.fetchone():
                return Response({
                    'error': 'Menu item not found'
                }, status=404)
            
            # Build update query dynamically
            update_fields = []
            params = []
            
            if 'name' in request.data:
                update_fields.append("name = %s")
                params.append(request.data['name'])
            
            if 'description' in request.data:
                update_fields.append("description = %s")
                params.append(request.data['description'])
            
            if 'price' in request.data:
                update_fields.append("price = %s")
                params.append(request.data['price'])
            
            if 'category' in request.data:
                update_fields.append("category = %s")
                params.append(request.data['category'])
            
            if 'image' in request.data:
                update_fields.append("image = %s")
                params.append(request.data['image'])
            
            if 'is_active' in request.data:
                update_fields.append("is_active = %s")
                params.append(request.data['is_active'])
            
            if update_fields:
                # Add updated_at timestamp
                update_fields.append("updated_at = CURRENT_TIMESTAMP")
                
                # Execute update
                params.append(item_id)  # Add item_id for WHERE clause
                query = f"UPDATE menu_items SET {', '.join(update_fields)} WHERE item_id = %s"
                cursor.execute(query, params)
            
            # Handle ingredients separately since it's a relationship
            if 'ingredients' in request.data:
                ingredients_text = request.data.get('ingredients', '')
                if ingredients_text:
                    # Delete existing ingredient relationships
                    cursor.execute("DELETE FROM menu_ingredients WHERE item_id = %s", [item_id])
                    
                    # Parse format: "Ingredient1 (quantity unit), Ingredient2 (quantity unit)"
                    import re
                    pattern = r'([^,]+?)\s*\(([\d.]+)\s+([^)]+)\)'
                    matches = re.findall(pattern, ingredients_text)
                    
                    for ingredient_name, quantity, unit in matches:
                        ingredient_name = ingredient_name.strip()
                        quantity = float(quantity)
                        unit = unit.strip()
                        
                        # Find the ingredient in inventory (if it exists)
                        cursor.execute("SELECT ingredient_id FROM inventory WHERE name = %s AND is_active = 1", [ingredient_name])
                        result = cursor.fetchone()
                        
                        if result:
                            ingredient_id = result[0]
                            # Create menu ingredient relationship
                            cursor.execute("""
                                INSERT INTO menu_ingredients (item_id, ingredient_id, quantity_needed, unit)
                                VALUES (%s, %s, %s, %s)
                            """, [item_id, ingredient_id, quantity, unit])
            
            # Get updated item for response
            cursor.execute("""
                SELECT mi.item_id, mi.name, mi.description, mi.price, mi.category, 
                       mi.image, mi.is_active, mi.created_at, mi.updated_at
                FROM menu_items mi
                WHERE mi.item_id = %s
            """, [item_id])
            
            updated_item = cursor.fetchone()
            if updated_item:
                return Response({
                    'message': 'Menu item updated successfully',
                    'item_id': updated_item[0],
                    'name': updated_item[1],
                    'description': updated_item[2],
                    'price': float(updated_item[3]),
                    'category': updated_item[4],
                    'image': updated_item[5],
                    'is_active': updated_item[6],
                    'created_at': updated_item[7].isoformat() if updated_item[7] else None,
                    'updated_at': updated_item[8].isoformat() if updated_item[8] else None
                }, status=200)
            else:
                return Response({
                    'error': 'Menu item not found after update'
                }, status=404)
        
    except Exception as e:
        return Response({
            'error': 'Failed to update menu item',
            'details': str(e)
        }, status=500)

@api_view(['POST'])
@permission_classes([AllowAny])  # Temporarily disable auth for testing
def create_menu_item_with_ingredients(request):
    """
    Create a new menu item with ingredients
    """
    try:
        cursor = connection.cursor()
        
        # Create the menu item first
        cursor.execute("""
            INSERT INTO menu_items (name, description, price, category, image, is_active, created_at, updated_at)
            VALUES (%s, %s, %s, %s, %s, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        """, [
            request.data.get('name'),
            request.data.get('description', ''),
            request.data.get('price'),
            request.data.get('category', ''),
            request.data.get('image', '')
        ])
        
        # Get the created menu item ID
        cursor.execute("SELECT LAST_INSERT_ID()")
        menu_item_id = cursor.fetchone()[0]
        
        # Parse ingredients from the ingredients field
        ingredients_text = request.data.get('ingredients', '')
        if ingredients_text:
            # Parse format: "Ingredient1 (quantity unit), Ingredient2 (quantity unit)"
            import re
            pattern = r'([^,]+?)\s*\(([\d.]+)\s+([^)]+)\)'
            matches = re.findall(pattern, ingredients_text)
            
            for ingredient_name, quantity, unit in matches:
                ingredient_name = ingredient_name.strip()
                quantity = float(quantity)
                unit = unit.strip()
                
                # Find the ingredient in inventory (if it exists)
                cursor.execute("SELECT ingredient_id FROM inventory WHERE name = %s AND is_active = 1", [ingredient_name])
                result = cursor.fetchone()
                
                if result:
                    ingredient_id = result[0]
                    # Create menu ingredient relationship
                    cursor.execute("""
                        INSERT INTO menu_ingredients (item_id, ingredient_id, quantity_needed, unit)
                        VALUES (%s, %s, %s, %s)
                    """, [menu_item_id, ingredient_id, quantity, unit])
        
        return Response({
            'message': 'Menu item created successfully',
            'item_id': menu_item_id,
            'name': request.data.get('name'),
            'price': float(request.data.get('price')),
            'category': request.data.get('category'),
            'image': request.data.get('image')
        }, status=201)
        
    except Exception as e:
        return Response({
            'error': 'Failed to create menu item',
            'details': str(e)
        }, status=500)
