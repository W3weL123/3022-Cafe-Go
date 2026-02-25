from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.db import connection
from authentication.permissions import IsAdminUser

@api_view(['GET'])
@permission_classes([IsAdminUser])
def inventory_items(request):
    """
    Get inventory items from database
    """
    try:
        cursor = connection.cursor()
        
        # Fetch all active inventory items
        cursor.execute("""
            SELECT ingredient_id, name, stock, unit, reorder_level, 
                   last_updated, is_active
            FROM inventory 
            WHERE is_active = 1
            ORDER BY name
        """)
        
        items_data = cursor.fetchall()
        
        # Convert to list of dictionaries
        inventory_list = []
        for row in items_data:
            stock_value = float(row[2])
            reorder_level = float(row[4]) if row[4] else 0
            stock_level = 'Low Stock' if stock_value <= reorder_level else 'In Stock'
            inventory_list.append({
                'ingredient_id': row[0],
                'name': row[1],
                'stock': stock_value,
                'unit': row[3],
                'reorder_level': reorder_level,
                'last_updated': row[5].isoformat() if row[5] else None,
                'is_active': row[6],
                'status': stock_level
            })
        
        return Response(inventory_list, status=200)
        
    except Exception as e:
        return Response({
            'error': 'Failed to fetch inventory items',
            'details': str(e)
        }, status=500)

@api_view(['POST'])
@permission_classes([AllowAny])  # Temporarily disable auth for testing
def create_inventory_item(request):
    """
    Create a new inventory item
    """
    try:
        cursor = connection.cursor()
        
        # Create new inventory item
        cursor.execute("""
            INSERT INTO inventory (name, stock, unit, reorder_level, is_active, last_updated)
            VALUES (%s, %s, %s, %s, 1, CURRENT_TIMESTAMP)
        """, [
            request.data.get('name'),
            request.data.get('stock'),
            request.data.get('unit'),
            request.data.get('reorder_level', 0)
        ])
        
        # Get the created item
        cursor.execute("SELECT LAST_INSERT_ID()")
        new_id = cursor.fetchone()[0]
        
        # Get the created item for response
        cursor.execute("""
            SELECT ingredient_id, name, stock, unit, reorder_level, is_active, last_updated
            FROM inventory 
            WHERE ingredient_id = %s
        """, [new_id])
        
        item_data = cursor.fetchone()
        if item_data:
            stock_value = float(item_data[2])
            reorder_level = float(item_data[4]) if item_data[4] else 0
            stock_level = 'Low Stock' if stock_value <= reorder_level else 'In Stock'
            
            return Response({
                'message': 'Inventory item created successfully',
                'ingredient_id': item_data[0],
                'name': item_data[1],
                'stock': stock_value,
                'unit': item_data[3],
                'reorder_level': reorder_level,
                'status': stock_level
            }, status=201)
        
    except Exception as e:
        return Response({
            'error': 'Failed to create inventory item',
            'details': str(e)
        }, status=500)

@api_view(['PATCH'])
@permission_classes([AllowAny])  # Temporarily disable auth for testing
def update_inventory_item(request, ingredient_id):
    """
    Update an inventory item (for edit and restock operations)
    """
    try:
        cursor = connection.cursor()
        
        # Check if item exists
        cursor.execute("SELECT ingredient_id FROM inventory WHERE ingredient_id = %s", [ingredient_id])
        if not cursor.fetchone():
            return Response({
                'error': 'Inventory item not found'
            }, status=404)
        
        # Build update query dynamically
        update_fields = []
        params = []
        
        if 'name' in request.data:
            update_fields.append("name = %s")
            params.append(request.data['name'])
        
        if 'stock' in request.data:
            update_fields.append("stock = %s")
            params.append(request.data['stock'])
        
        if 'unit' in request.data:
            update_fields.append("unit = %s")
            params.append(request.data['unit'])
        
        if 'reorder_level' in request.data:
            update_fields.append("reorder_level = %s")
            params.append(request.data['reorder_level'])
        
        if update_fields:
            # Add last_updated timestamp
            update_fields.append("last_updated = CURRENT_TIMESTAMP")
            
            # Execute update
            params.append(ingredient_id)  # Add ingredient_id for WHERE clause
            query = f"UPDATE inventory SET {', '.join(update_fields)} WHERE ingredient_id = %s"
            cursor.execute(query, params)
        
        # Get updated item for response
        cursor.execute("""
            SELECT ingredient_id, name, stock, unit, reorder_level, is_active
            FROM inventory 
            WHERE ingredient_id = %s
        """, [ingredient_id])
        
        updated_item = cursor.fetchone()
        if updated_item:
            stock_value = float(updated_item[2])
            reorder_level = float(updated_item[4]) if updated_item[4] else 0
            stock_level = 'Low Stock' if stock_value <= reorder_level else 'In Stock'
            
            return Response({
                'message': 'Inventory item updated successfully',
                'ingredient_id': updated_item[0],
                'name': updated_item[1],
                'stock': stock_value,
                'unit': updated_item[3],
                'reorder_level': reorder_level,
                'status': stock_level
            }, status=200)
        else:
            return Response({
                'error': 'Inventory item not found after update'
            }, status=404)
        
    except Exception as e:
        return Response({
            'error': 'Failed to update inventory item',
            'details': str(e)
        }, status=500)

@api_view(['GET', 'POST', 'PATCH', 'DELETE'])
@permission_classes([AllowAny])  # Temporarily disable auth for testing
def inventory_item_detail(request, ingredient_id):
    """
    Handle GET, PATCH, DELETE for a specific inventory item
    """
    try:
        cursor = connection.cursor()
        
        if request.method == 'GET':
            # Get specific item
            cursor.execute("""
                SELECT ingredient_id, name, stock, unit, reorder_level, 
                       last_updated, is_active
                FROM inventory 
                WHERE ingredient_id = %s AND is_active = 1
            """, [ingredient_id])
            
            item_data = cursor.fetchone()
            if not item_data:
                return Response({
                    'error': 'Inventory item not found'
                }, status=404)
            
            stock_value = float(item_data[2])
            reorder_level = float(item_data[4]) if item_data[4] else 0
            stock_level = 'Low Stock' if stock_value <= reorder_level else 'In Stock'
            
            return Response({
                'ingredient_id': item_data[0],
                'name': item_data[1],
                'stock': stock_value,
                'unit': item_data[3],
                'reorder_level': reorder_level,
                'last_updated': item_data[5].isoformat() if item_data[5] else None,
                'is_active': item_data[6],
                'status': stock_level
            }, status=200)
        
        elif request.method == 'PATCH':
            # Update item
            # Check if item exists
            cursor.execute("SELECT ingredient_id FROM inventory WHERE ingredient_id = %s", [ingredient_id])
            if not cursor.fetchone():
                return Response({
                    'error': 'Inventory item not found'
                }, status=404)
            
            # Build update query dynamically
            update_fields = []
            params = []
            
            if 'name' in request.data:
                update_fields.append("name = %s")
                params.append(request.data['name'])
            
            if 'stock' in request.data:
                update_fields.append("stock = %s")
                params.append(request.data['stock'])
            
            if 'unit' in request.data:
                update_fields.append("unit = %s")
                params.append(request.data['unit'])
            
            if 'reorder_level' in request.data:
                update_fields.append("reorder_level = %s")
                params.append(request.data['reorder_level'])
            
            if update_fields:
                # Add last_updated timestamp
                update_fields.append("last_updated = CURRENT_TIMESTAMP")
                
                # Execute update
                params.append(ingredient_id)  # Add ingredient_id for WHERE clause
                query = f"UPDATE inventory SET {', '.join(update_fields)} WHERE ingredient_id = %s"
                cursor.execute(query, params)
            
            # Get updated item for response
            cursor.execute("""
                SELECT ingredient_id, name, stock, unit, reorder_level, is_active
                FROM inventory 
                WHERE ingredient_id = %s
            """, [ingredient_id])
            
            updated_item = cursor.fetchone()
            if updated_item:
                stock_value = float(updated_item[2])
                reorder_level = float(updated_item[4]) if updated_item[4] else 0
                stock_level = 'Low Stock' if stock_value <= reorder_level else 'In Stock'
                
                return Response({
                    'message': 'Inventory item updated successfully',
                    'ingredient_id': updated_item[0],
                    'name': updated_item[1],
                    'stock': stock_value,
                    'unit': updated_item[3],
                    'reorder_level': reorder_level,
                    'status': stock_level
                }, status=200)
            else:
                return Response({
                    'error': 'Inventory item not found after update'
                }, status=404)
        
        elif request.method == 'DELETE':
            # Delete item
            # Check if item exists
            cursor.execute("SELECT ingredient_id FROM inventory WHERE ingredient_id = %s", [ingredient_id])
            if not cursor.fetchone():
                return Response({
                    'error': 'Inventory item not found'
                }, status=404)
            
            # Delete the item
            cursor.execute("DELETE FROM inventory WHERE ingredient_id = %s", [ingredient_id])
            
            return Response({
                'message': 'Inventory item deleted successfully',
                'ingredient_id': int(ingredient_id)
            }, status=200)
        
        else:
            return Response({
                'error': 'Method not allowed'
            }, status=405)
        
    except Exception as e:
        return Response({
            'error': f'Failed to process inventory item request',
            'details': str(e)
        }, status=500)
