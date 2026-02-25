from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.db import connection
from django.utils import timezone
from datetime import datetime, date
from .models import Order
from authentication.permissions import IsAdminUser, IsOwnerOrAdmin

@api_view(['GET'])
@permission_classes([IsAdminUser])
def orders(request):
    """
    Get all orders from database
    """
    try:
        # Get query parameters for filtering
        status_filter = request.GET.get('status', 'all')
        search_query = request.GET.get('search', '')
        
        cursor = connection.cursor()
        
        # Build base query
        base_query = """
            SELECT o.order_id, o.user_id, o.total_amount, o.status, 
                   o.delivery_address, o.order_type, o.created_at, o.updated_at,
                   CONCAT(u.first_name, ' ', u.last_name) as customer_name
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.user_id
            WHERE o.is_active = 1
        """
        
        # Build WHERE conditions
        conditions = []
        params = []
        
        # Apply status filter
        if status_filter != 'all':
            if status_filter == 'exclude-completed':
                # Exclude completed, cancelled, and refunded orders from main display
                conditions.append("o.status NOT IN (%s, %s, %s)")
                params.extend(['Delivered/Completed', 'Cancelled', 'Refunded'])
            else:
                conditions.append("o.status = %s")
                params.append(status_filter)
        
        # Apply search filter (customer name, order ID)
        if search_query:
            conditions.append("(o.order_id LIKE %s OR u.first_name LIKE %s OR u.last_name LIKE %s)")
            search_term = f"%{search_query}%"
            params.extend([search_term, search_term, search_term])
        
        # Combine conditions
        if conditions:
            base_query += " AND " + " AND ".join(conditions)
        
        # Add ordering
        base_query += " ORDER BY o.created_at ASC"
        
        cursor.execute(base_query, params)
        orders_data = cursor.fetchall()
        
        # Convert to list of dictionaries
        orders_list = []
        for row in orders_data:
            # Get order items for this order
            cursor.execute("""
                SELECT oi.item_id, oi.quantity, oi.subtotal, mi.name as item_name, mi.price as item_price
                FROM order_items oi
                LEFT JOIN menu_items mi ON oi.item_id = mi.item_id
                WHERE oi.order_id = %s
            """, [row[0]])
            order_items = cursor.fetchall()
            
            # Convert order items to list of dictionaries
            items_list = []
            for item_row in order_items:
                items_list.append({
                    'item_id': item_row[0],
                    'quantity': item_row[1],
                    'subtotal': float(item_row[2]),
                    'name': item_row[3],
                    'price': float(item_row[4])
                })
            
            orders_list.append({
                'order_id': row[0],
                'user_id': row[1],
                'customer_name': row[8],
                'total_amount': float(row[2]),
                'status': row[3],
                'delivery_address': row[4],
                'order_type': row[5],
                'created_at': row[6].isoformat() if row[6] else None,
                'updated_at': row[7].isoformat() if row[7] else None,
                'items': items_list
            })
        
        return Response(orders_list, status=200)
        
    except Exception as e:
        return Response({
            'error': 'Failed to fetch orders',
            'details': str(e)
        }, status=500)

@api_view(['GET'])
@permission_classes([IsAdminUser])
def order_detail(request, order_id):
    """
    Get detailed information for a specific order
    """
    try:
        cursor = connection.cursor()
        
        query = """
            SELECT o.order_id, o.user_id, o.total_amount, o.status, 
                   o.delivery_address, o.order_type, o.created_at, o.updated_at,
                   CONCAT(u.first_name, ' ', u.last_name) as customer_name
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.user_id
            WHERE o.order_id = %s AND o.is_active = 1
        """
        
        cursor.execute(query, [order_id])
        order_data = cursor.fetchone()
        
        if not order_data:
            return Response({
                'error': 'Order not found'
            }, status=404)
        
        # Get order items for this order
        cursor.execute("""
            SELECT oi.item_id, oi.quantity, oi.subtotal, mi.name as item_name, mi.price as item_price
            FROM order_items oi
            LEFT JOIN menu_items mi ON oi.item_id = mi.item_id
            WHERE oi.order_id = %s
        """, [order_id])
        order_items = cursor.fetchall()
        
        # Convert order items to list of dictionaries
        items_list = []
        for item_row in order_items:
            items_list.append({
                'item_id': item_row[0],
                'quantity': item_row[1],
                'subtotal': float(item_row[2]),
                'name': item_row[3],  # Use 'name' instead of 'item_name' for frontend consistency
                'price': float(item_row[4])  # Use 'price' instead of 'item_price' for frontend consistency
            })
        
        order_response = {
            'order_id': order_data[0],
            'user_id': order_data[1],
            'customer_name': order_data[8],
            'total_amount': float(order_data[2]),
            'status': order_data[3],
            'delivery_address': order_data[4],
            'order_type': order_data[5],
            'created_at': order_data[6].isoformat() if order_data[6] else None,
            'updated_at': order_data[7].isoformat() if order_data[7] else None,
            'items': items_list
        }
        
        return Response(order_response, status=200)
        
    except Exception as e:
        return Response({
            'error': 'Failed to fetch order details',
            'details': str(e)
        }, status=500)

@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def update_order_status(request, order_id):
    """
    Update the status of an order and deduct inventory when completed
    """
    try:
        from django.db import transaction
        
        # Get current order status using raw SQL
        cursor = connection.cursor()
        cursor.execute("""
            SELECT status, is_active 
            FROM orders 
            WHERE order_id = %s
        """, [order_id])
        order_data = cursor.fetchone()
        
        if not order_data:
            return Response({
                'error': 'Order not found'
            }, status=404)
            
        old_status, is_active = order_data
        
        if not is_active:
            return Response({
                'error': 'Order not found'
            }, status=404)
        
        # Prevent status changes for finalized orders
        if old_status in ['Delivered/Completed', 'Cancelled', 'Refunded']:
            return Response({
                'error': 'Cannot modify the status of a finalized order',
                'message': f'This order has been marked as {old_status} and cannot be changed'
            }, status=400)
        
        # Update the status if provided
        if 'status' in request.data:
            new_status = request.data['status']
            
            # Validate status
            valid_statuses = [
                'Pending', 'Confirmed', 'Preparing', 
                'Ready for Pickup/Delivery', 'Ready for claim', 
                'Out for Delivery', 'Delivered/Completed', 
                'Cancelled', 'Refunded'
            ]
            
            if new_status not in valid_statuses:
                return Response({
                    'error': f'Invalid status. Must be one of: {", ".join(valid_statuses)}'
                }, status=400)
            
            # Update order status using raw SQL
            cursor.execute("""
                UPDATE orders 
                SET status = %s, updated_at = CURRENT_TIMESTAMP 
                WHERE order_id = %s
            """, [new_status, order_id])
            
            # If order is being marked as completed or refunded, deduct inventory
            if (new_status == 'Delivered/Completed' or new_status == 'Refunded') and old_status not in ['Delivered/Completed', 'Refunded']:
                try:
                    with transaction.atomic():
                        # Create a simple Order object for the inventory function
                        from .models import Order
                        order = Order(order_id=order_id)
                        order.status = new_status
                        deduct_inventory_for_order(order)
                except Exception as inventory_error:
                    # Log the inventory error but don't fail the order status update
                    print(f"Inventory deduction failed for order {order_id}: {inventory_error}")
                    # Continue with order status update even if inventory fails
                    pass
        
        return Response({
            'message': 'Order status updated successfully',
            'order_id': order_id,
            'status': new_status if 'status' in request.data else old_status,
            'updated_at': timezone.now().isoformat()
        }, status=200)
        
    except Exception as e:
        return Response({
            'error': 'Failed to update order status',
            'details': str(e)
        }, status=500)

def deduct_inventory_for_order(order):
    """
    Deduct inventory ingredients for a completed order with unit conversion
    """
    try:
        from django.db import connection
        
        # Unit conversion constants
        UNIT_CONVERSIONS = {
            # Weight conversions
            'kg_to_g': 1000,
            'g_to_kg': 0.001,
            'kg_to_lb': 2.20462,
            'lb_to_kg': 0.453592,
            'lb_to_oz': 16,
            'oz_to_lb': 0.0625,
            'g_to_oz': 0.035274,
            'oz_to_g': 28.3495,
            
            # Volume conversions
            'l_to_ml': 1000,
            'ml_to_l': 0.001,
            'gal_to_l': 3.78541,
            'l_to_gal': 0.264172,
            'qt_to_l': 0.946353,
            'l_to_qt': 1.05669,
            'cup_to_ml': 236.588,
            'ml_to_cup': 0.00423,
            'tbsp_to_ml': 14.7868,
            'ml_to_tbsp': 0.067628,
            'tsp_to_ml': 4.92892,
            'ml_to_tsp': 0.202884,
            
            # Other common conversions
            'dozen_to_unit': 12,
            'unit_to_dozen': 0.0833,
        }
        
        def convert_units(value, from_unit, to_unit):
            """Convert value from one unit to another"""
            try:
                if not from_unit or not to_unit:
                    return value
                
                if from_unit.lower() == to_unit.lower():
                    return value
                
                # Normalize units (lowercase and remove spaces)
                from_unit = from_unit.lower().strip()
                to_unit = to_unit.lower().strip()
                
                # Simple direct conversions first
                conversion_key = f"{from_unit}_to_{to_unit}"
                if conversion_key in UNIT_CONVERSIONS:
                    return value * UNIT_CONVERSIONS[conversion_key]
                
                # Weight conversions to kg as base
                weight_to_kg = {
                    'kg': 1.0,
                    'kilogram': 1.0,
                    'kilograms': 1.0,
                    'g': 0.001,
                    'gram': 0.001,
                    'grams': 0.001,
                    'lb': 0.453592,
                    'pound': 0.453592,
                    'pounds': 0.453592,
                    'oz': 0.0283495,
                    'ounce': 0.0283495,
                    'ounces': 0.0283495
                }
                
                # Volume conversions to liters as base
                volume_to_l = {
                    'l': 1.0,
                    'liter': 1.0,
                    'liters': 1.0,
                    'ml': 0.001,
                    'milliliter': 0.001,
                    'milliliters': 0.001,
                    'gal': 3.78541,
                    'gallon': 3.78541,
                    'gallons': 3.78541,
                    'qt': 0.946353,
                    'quart': 0.946353,
                    'quarts': 0.946353,
                    'cup': 0.236588,
                    'cups': 0.236588,
                    'tbsp': 0.0147868,
                    'tablespoon': 0.0147868,
                    'tablespoons': 0.0147868,
                    'tsp': 0.00492892,
                    'teaspoon': 0.00492892,
                    'teaspoons': 0.00492892
                }
                
                # Count conversions to units as base
                count_to_unit = {
                    'unit': 1.0,
                    'units': 1.0,
                    'pcs': 1.0,
                    'pieces': 1.0,
                    'piece': 1.0,
                    'dozen': 12,
                    'dozens': 12
                }
                
                # Convert to base unit
                base_value = value
                
                # Try weight conversion
                if from_unit in weight_to_kg and to_unit in weight_to_kg:
                    kg_value = value * weight_to_kg[from_unit]
                    return kg_value / weight_to_kg[to_unit]
                
                # Try volume conversion
                elif from_unit in volume_to_l and to_unit in volume_to_l:
                    l_value = value * volume_to_l[from_unit]
                    return l_value / volume_to_l[to_unit]
                
                # Try count conversion
                elif from_unit in count_to_unit and to_unit in count_to_unit:
                    unit_value = value * count_to_unit[from_unit]
                    return unit_value / count_to_unit[to_unit]
                
                # If no conversion found, return original value
                print(f"Warning: No conversion found from {from_unit} to {to_unit}")
                return value
                
            except Exception as e:
                print(f"Error converting {value} {from_unit} to {to_unit}: {e}")
                return value
        
        with connection.cursor() as cursor:
            # Get all order items for this order
            cursor.execute("""
                SELECT oi.item_id, oi.quantity
                FROM order_items oi
                WHERE oi.order_id = %s
            """, [order.order_id])
            order_items = cursor.fetchall()
            
            print(f"Processing order {order.order_id} with {len(order_items)} items")
            
            for item_id, quantity in order_items:
                try:
                    # Get menu ingredients for this menu item
                    cursor.execute("""
                        SELECT mi.ingredient_id, mi.quantity_needed, mi.unit, i.name as ingredient_name, i.stock, i.unit as inventory_unit
                        FROM menu_ingredients mi
                        JOIN inventory i ON mi.ingredient_id = i.ingredient_id
                        WHERE mi.item_id = %s AND i.is_active = 1
                    """, [item_id])
                    ingredients = cursor.fetchall()
                    
                    print(f"Item {item_id} has {len(ingredients)} ingredients")
                    
                    for ingredient_id, quantity_needed, ingredient_unit, ingredient_name, current_stock, inventory_unit in ingredients:
                        try:
                            # Calculate total quantity needed (ingredient quantity per item * number of items)
                            total_needed = float(quantity_needed) * float(quantity)
                            
                            print(f"Ingredient {ingredient_name}: need {total_needed} {ingredient_unit}, have {current_stock} {inventory_unit}")
                            
                            # Convert units if necessary
                            if ingredient_unit and inventory_unit and ingredient_unit.lower() != inventory_unit.lower():
                                total_needed_converted = convert_units(total_needed, ingredient_unit, inventory_unit)
                                print(f"Converted {total_needed} {ingredient_unit} to {total_needed_converted} {inventory_unit}")
                            else:
                                total_needed_converted = total_needed
                            
                            # Deduct from inventory
                            new_stock = float(current_stock) - total_needed_converted
                            
                            if new_stock < 0:
                                new_stock = 0  # Don't allow negative stock
                                print(f"Warning: Stock would go negative for {ingredient_name}, setting to 0")
                            
                            cursor.execute("""
                                UPDATE inventory 
                                SET stock = %s, last_updated = CURRENT_TIMESTAMP
                                WHERE ingredient_id = %s
                            """, [new_stock, ingredient_id])
                            
                            print(f"Deducted {total_needed_converted} {inventory_unit} from {ingredient_name}. New stock: {new_stock}")
                            
                        except Exception as e:
                            print(f"Error processing ingredient {ingredient_name}: {e}")
                            continue
                            
                except Exception as e:
                    print(f"Error processing item {item_id}: {e}")
                    continue
    
    except Exception as e:
        print(f"Error in deduct_inventory_for_order for order {order.order_id}: {e}")
        import traceback
        traceback.print_exc()
        raise e

@api_view(['POST'])
@permission_classes([IsAdminUser])
def create_order(request):
    """
    Create a new order
    """
    try:
        cursor = connection.cursor()
        
        data = request.data
        
        # Validate required fields
        if not data.get('items') or len(data['items']) == 0:
            return Response({
                'error': 'Items are required and at least one item is needed'
            }, status=400)
        
        # Calculate total amount from items
        total_amount = 0
        for item_data in data['items']:
            # Get menu item to verify it exists and get price
            cursor.execute("SELECT item_id, price FROM menu_items WHERE item_id = %s AND is_active = 1", [item_data['item_id']])
            menu_item = cursor.fetchone()
            
            if not menu_item:
                return Response({
                    'error': f'Menu item with ID {item_data["item_id"]} not found'
                }, status=400)
            
            # Add to total amount
            total_amount += menu_item[1] * item_data['quantity']
        
        # Create the order
        cursor.execute("""
            INSERT INTO orders (user_id, total_amount, status, delivery_address, order_type, created_at, is_active)
            VALUES (%s, %s, %s, %s, %s, CURRENT_TIMESTAMP, 1)
        """, [
            1,  # Default user for admin-created orders
            total_amount,  # Calculated from items
            'Pending',
            data.get('delivery_address'),
            data['order_type']
        ])
        
        # Get the created order ID
        cursor.execute("SELECT LAST_INSERT_ID()")
        order_id = cursor.fetchone()[0]
        
        # Create order items
        for item_data in data['items']:
            # Get menu item again for price calculation
            cursor.execute("SELECT item_id, price FROM menu_items WHERE item_id = %s AND is_active = 1", [item_data['item_id']])
            menu_item = cursor.fetchone()
            
            # Create order item
            cursor.execute("""
                INSERT INTO order_items (order_id, item_id, quantity, subtotal)
                VALUES (%s, %s, %s, %s)
            """, [
                order_id,
                item_data['item_id'],
                item_data['quantity'],
                menu_item[1] * item_data['quantity']  # price * quantity
            ])
        
        # Get customer name from users table (using user_id = 1 as default)
        cursor.execute("SELECT CONCAT(first_name, ' ', last_name) as customer_name FROM users WHERE user_id = %s", [1])
        customer_result = cursor.fetchone()
        customer_name = customer_result[0] if customer_result else 'Admin User'
        
        # Return the created order with full details
        order_data = {
            'order_id': order_id,
            'user_id': 1,
            'customer_name': customer_name,
            'total_amount': float(total_amount),
            'status': 'Pending',
            'delivery_address': data.get('delivery_address'),
            'order_type': data['order_type'],
            'created_at': timezone.now().isoformat(),
            'items': data['items']
        }
        
        return Response(order_data, status=201)
        
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        return Response({
            'error': 'Failed to create order',
            'details': str(e)
        }, status=500)

@api_view(['GET'])
@permission_classes([IsAdminUser])
def order_queue(request):
    """
    Get active orders for order queue (excluding completed, cancelled, and refunded orders)
    Orders are sorted by created_at ascending for FIFO (first in, first out) processing
    """
    try:
        cursor = connection.cursor()
        
        # Get only active orders that are not completed, cancelled, or refunded
        # This includes: Pending, Confirmed, Preparing, Ready for Pickup/Delivery, Ready for claim, Out for Delivery
        excluded_statuses = ['Delivered/Completed', 'Cancelled', 'Refunded']
        
        query = """
            SELECT o.order_id, o.user_id, o.total_amount, o.status, 
                   o.delivery_address, o.order_type, o.created_at, o.updated_at,
                   CONCAT(u.first_name, ' ', u.last_name) as customer_name
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.user_id
            WHERE o.is_active = 1 AND o.status NOT IN (%s, %s, %s)
            ORDER BY o.created_at ASC
        """
        
        cursor.execute(query, excluded_statuses)
        orders_data = cursor.fetchall()
        
        # Convert to list of dictionaries with all required data
        orders_list = []
        for row in orders_data:
            # Get order items for this order
            cursor.execute("""
                SELECT oi.item_id, oi.quantity, oi.subtotal, mi.name as item_name, mi.price as item_price
                FROM order_items oi
                LEFT JOIN menu_items mi ON oi.item_id = mi.item_id
                WHERE oi.order_id = %s
            """, [row[0]])
            order_items = cursor.fetchall()
            
            # Convert order items to list of dictionaries
            items_list = []
            for item_row in order_items:
                items_list.append({
                    'item_id': item_row[0],
                    'quantity': item_row[1],
                    'subtotal': float(item_row[2]),
                    'name': item_row[3],
                    'price': float(item_row[4])
                })
            
            orders_list.append({
                'order_id': row[0],
                'user_id': row[1],
                'customer_name': row[8],
                'total_amount': float(row[2]),
                'status': row[3],
                'delivery_address': row[4],
                'order_type': row[5],
                'created_at': row[6].isoformat() if row[6] else None,
                'updated_at': row[7].isoformat() if row[7] else None,
                'items': items_list
            })
        
        return Response(orders_list, status=200)
        
    except Exception as e:
        return Response({
            'error': 'Failed to fetch order queue',
            'details': str(e)
        }, status=500)

@api_view(['GET'])
@permission_classes([IsAdminUser])
def order_history(request):
    """
    Get order history (completed, cancelled, and refunded orders)
    Orders are sorted by created_at descending (newest first)
    """
    try:
        cursor = connection.cursor()
        
        # Get only orders that are completed, cancelled, or refunded
        included_statuses = ['Delivered/Completed', 'Cancelled', 'Refunded']
        
        query = """
            SELECT o.order_id, o.user_id, o.total_amount, o.status, 
                   o.delivery_address, o.order_type, o.created_at, o.updated_at,
                   CONCAT(u.first_name, ' ', u.last_name) as customer_name
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.user_id
            WHERE o.is_active = 1 AND o.status IN (%s, %s, %s)
            ORDER BY o.created_at DESC
        """
        
        cursor.execute(query, included_statuses)
        orders_data = cursor.fetchall()
        
        # Convert to list of dictionaries with all required data
        orders_list = []
        for row in orders_data:
            # Get order items for this order
            cursor.execute("""
                SELECT oi.item_id, oi.quantity, oi.subtotal, mi.name as item_name, mi.price as item_price
                FROM order_items oi
                LEFT JOIN menu_items mi ON oi.item_id = mi.item_id
                WHERE oi.order_id = %s
            """, [row[0]])
            order_items = cursor.fetchall()
            
            # Convert order items to list of dictionaries
            items_list = []
            for item_row in order_items:
                items_list.append({
                    'item_id': item_row[0],
                    'quantity': item_row[1],
                    'subtotal': float(item_row[2]),
                    'name': item_row[3],
                    'price': float(item_row[4])
                })
            
            orders_list.append({
                'order_id': row[0],
                'user_id': row[1],
                'customer_name': row[8],
                'total_amount': float(row[2]),
                'status': row[3],
                'delivery_address': row[4],
                'order_type': row[5],
                'created_at': row[6].isoformat() if row[6] else None,
                'updated_at': row[7].isoformat() if row[7] else None,
                'items': items_list
            })
        
        return Response(orders_list, status=200)
        
    except Exception as e:
        return Response({
            'error': 'Failed to fetch order history',
            'details': str(e)
        }, status=500)
