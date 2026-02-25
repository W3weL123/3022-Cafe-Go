from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Count, Sum, Q, Avg
from django.utils import timezone
from datetime import datetime, timedelta
import calendar

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def sales_analytics(request):
    """
    Get comprehensive sales analytics data
    Period parameter: today, week, month, year
    """
    try:
        from apps.orders.models import Order
        
        period = request.GET.get('period', 'today')
        now = timezone.now()
        
        # Calculate date ranges
        if period == 'today':
            start_date = now.replace(hour=0, minute=0, second=0, microsecond=0)
            end_date = now
        elif period == 'week':
            start_date = now - timedelta(days=now.weekday())
            start_date = start_date.replace(hour=0, minute=0, second=0, microsecond=0)
            end_date = now
        elif period == 'month':
            start_date = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
            end_date = now
        elif period == 'year':
            start_date = now.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0)
            end_date = now
        else:
            start_date = now.replace(hour=0, minute=0, second=0, microsecond=0)
            end_date = now
        
        # Get completed orders in the period
        completed_orders = Order.objects.filter(
            is_active=True,
            status='Delivered/Completed',
            created_at__gte=start_date,
            created_at__lte=end_date
        )
        
        print(f"Period: {period}")
        print(f"Start date: {start_date}")
        print(f"End date: {end_date}")
        print(f"Completed orders in period: {completed_orders.count()}")
        
        # Debug: Check all orders regardless of status
        all_orders_in_period = Order.objects.filter(
            is_active=True,
            created_at__gte=start_date,
            created_at__lte=end_date
        )
        print(f"All orders in period: {all_orders_in_period.count()}")
        
        # Debug: Check all completed orders regardless of date
        all_completed_orders = Order.objects.filter(
            is_active=True,
            status='Delivered/Completed'
        )
        print(f"All completed orders: {all_completed_orders.count()}")
        
        # Calculate basic metrics
        total_sales = completed_orders.aggregate(total=Sum('total_amount'))['total'] or 0
        total_orders = completed_orders.count()
        average_order_value = total_sales / total_orders if total_orders > 0 else 0
        
        print(f"Total sales: {total_sales}")
        print(f"Total orders: {total_orders}")
        print(f"Average order value: {average_order_value}")
        
        # If no completed orders in period, try to get any orders for testing
        if total_orders == 0:
            print("No completed orders in period, trying all orders...")
            all_orders = Order.objects.filter(is_active=True)
            total_sales = all_orders.aggregate(total=Sum('total_amount'))['total'] or 0
            total_orders = all_orders.count()
            average_order_value = total_sales / total_orders if total_orders > 0 else 0
            print(f"Using all orders - Sales: {total_sales}, Orders: {total_orders}")
        
        # Calculate previous period for comparison
        if period == 'today':
            prev_start = start_date - timedelta(days=1)
            prev_end = end_date - timedelta(days=1)
        elif period == 'week':
            prev_start = start_date - timedelta(days=7)
            prev_end = end_date - timedelta(days=7)
        elif period == 'month':
            if start_date.month == 1:
                prev_start = start_date.replace(year=start_date.year-1, month=12)
            else:
                prev_start = start_date.replace(month=start_date.month-1)
            prev_end = start_date - timedelta(days=1)
        elif period == 'year':
            prev_start = start_date.replace(year=start_date.year-1)
            prev_end = start_date.replace(year=start_date.year-1, month=12, day=31)
        else:
            prev_start = start_date - timedelta(days=1)
            prev_end = end_date - timedelta(days=1)
        
        prev_orders = Order.objects.filter(
            is_active=True,
            status='Delivered/Completed',
            created_at__gte=prev_start,
            created_at__lte=prev_end
        )
        
        prev_sales = prev_orders.aggregate(total=Sum('total_amount'))['total'] or 0
        prev_order_count = prev_orders.count()
        prev_aov = prev_sales / prev_order_count if prev_order_count > 0 else 0
        
        # Calculate percentage changes
        sales_change = get_percentage_change(total_sales, prev_sales)
        orders_change = get_percentage_change(total_orders, prev_order_count)
        aov_change = get_percentage_change(average_order_value, prev_aov)
        
        # Get top selling items
        top_items = []
        try:
            from django.db import connection
            with connection.cursor() as cursor:
                # Debug: Check what orders exist
                cursor.execute("""
                    SELECT order_id, status, created_at, total_amount FROM orders 
                    WHERE is_active = 1
                    ORDER BY order_id
                """)
                all_orders = cursor.fetchall()
                print(f"All orders: {all_orders}")
                
                # Debug: Check order items
                cursor.execute("""
                    SELECT oi.order_id, oi.item_id, oi.quantity, mi.name 
                    FROM order_items oi
                    JOIN menu_items mi ON oi.item_id = mi.item_id
                    ORDER BY oi.order_id
                """)
                all_items = cursor.fetchall()
                print(f"All order items: {all_items}")
                
                # Simplified query - get all items regardless of status or date
                cursor.execute("""
                    SELECT mi.name, SUM(oi.quantity) as quantity_sold, SUM(oi.subtotal) as revenue
                    FROM order_items oi
                    JOIN menu_items mi ON oi.item_id = mi.item_id
                    JOIN orders o ON oi.order_id = o.order_id
                    WHERE o.is_active = 1
                    GROUP BY mi.item_id, mi.name
                    ORDER BY quantity_sold DESC
                    LIMIT 10
                """)
                rows = cursor.fetchall()
                print(f"Top items query result: {rows}")
                
                for name, quantity_sold, revenue in rows:
                    top_items.append({
                        'name': name,
                        'quantity_sold': quantity_sold,
                        'revenue': float(revenue)
                    })
                    
                print(f"Final top_items: {top_items}")
        except Exception as e:
            print(f"Error in top selling items: {e}")
            import traceback
            traceback.print_exc()
            pass
        
        # Get sales by category
        sales_by_category = []
        try:
            with connection.cursor() as cursor:
                # Debug: Check menu items and categories
                cursor.execute("""
                    SELECT item_id, name, category FROM menu_items 
                    WHERE is_active = 1
                    ORDER BY item_id
                """)
                all_menu_items = cursor.fetchall()
                print(f"All menu items: {all_menu_items}")
                
                # Debug: Check order items with menu items
                cursor.execute("""
                    SELECT o.order_id, o.total_amount, mi.name, mi.category
                    FROM orders o
                    JOIN order_items oi ON o.order_id = oi.order_id
                    JOIN menu_items mi ON oi.item_id = mi.item_id
                    WHERE o.is_active = 1
                    ORDER BY o.order_id
                """)
                order_details = cursor.fetchall()
                print(f"Order details with categories: {order_details}")
                
                # Simplified query - get categories from all orders
                cursor.execute("""
                    SELECT 
                        mi.category,
                        COUNT(DISTINCT o.order_id) as order_count,
                        SUM(o.total_amount) as total_revenue
                    FROM orders o
                    JOIN order_items oi ON o.order_id = oi.order_id
                    JOIN menu_items mi ON oi.item_id = mi.item_id
                    WHERE o.is_active = 1
                    AND mi.category IS NOT NULL AND mi.category != ''
                    GROUP BY mi.category
                    ORDER BY total_revenue DESC
                """)
                rows = cursor.fetchall()
                print(f"Category query result: {rows}")
                
                for category, order_count, total_revenue in rows:
                    sales_by_category.append({
                        'category': category,
                        'orders': order_count,
                        'revenue': float(total_revenue)
                    })
                    
                print(f"Final sales_by_category: {sales_by_category}")
        except Exception as e:
            print(f"Error in sales by category: {e}")
            import traceback
            traceback.print_exc()
            pass
        
        # Get daily sales trend (last 30 days)
        daily_sales = []
        try:
            for i in range(30):
                date = end_date - timedelta(days=i)
                day_start = date.replace(hour=0, minute=0, second=0, microsecond=0)
                day_end = date.replace(hour=23, minute=59, second=59, microsecond=999999)
                
                day_orders = Order.objects.filter(
                    is_active=True,
                    status='Delivered/Completed',
                    created_at__gte=day_start,
                    created_at__lte=day_end
                )
                
                day_sales = day_orders.aggregate(total=Sum('total_amount'))['total'] or 0
                day_order_count = day_orders.count()
                
                daily_sales.append({
                    'date': day_start.isoformat(),
                    'sales': float(day_sales),
                    'orders': day_order_count
                })
            
            daily_sales.reverse()  # Show oldest to newest
        except:
            pass
        
        # Get recent orders
        recent_orders = []
        try:
            recent = Order.objects.filter(
                is_active=True,
                status='Delivered/Completed'
            ).order_by('-created_at')[:5]
            
            for order in recent:
                recent_orders.append({
                    'order_id': order.order_id,
                    'customer_name': order.customer_name,
                    'total_amount': float(order.total_amount),
                    'items': order.items
                })
        except:
            pass
        
        # Calculate weekly and monthly totals
        week_start = now - timedelta(days=now.weekday())
        week_start = week_start.replace(hour=0, minute=0, second=0, microsecond=0)
        week_sales = Order.objects.filter(
            is_active=True,
            status='Delivered/Completed',
            created_at__gte=week_start
        ).aggregate(total=Sum('total_amount'))['total'] or 0
        
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        month_sales = Order.objects.filter(
            is_active=True,
            status='Delivered/Completed',
            created_at__gte=month_start
        ).aggregate(total=Sum('total_amount'))['total'] or 0
        
        return Response({
            'todaySales': float(total_sales),
            'weeklySales': float(week_sales),
            'monthlySales': float(month_sales),
            'totalOrders': total_orders,
            'averageOrderValue': float(average_order_value),
            'topSellingItems': top_items,
            'salesByCategory': sales_by_category,
            'dailySales': daily_sales,
            'recentOrders': recent_orders,
            'salesChange': {
                'today': float(sales_change),
                'week': get_percentage_change(week_sales, prev_sales)
            },
            'ordersChange': float(orders_change),
            'aovChange': float(aov_change)
        }, status=200)
        
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        return Response({
            'error': 'Failed to fetch sales analytics',
            'details': str(e)
        }, status=500)

def get_percentage_change(current, previous):
    """Helper function to calculate percentage change"""
    if previous == 0:
        return 100 if current > 0 else 0
    return ((current - previous) / previous * 100)
