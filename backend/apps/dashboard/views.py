from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.db import connection
from django.utils import timezone
from datetime import datetime, date
from authentication.permissions import IsAdminUser

@api_view(['GET'])
@permission_classes([IsAdminUser])
def dashboard_stats(request):
    """
    Get real dashboard statistics from the database
    """
    try:
        cursor = connection.cursor()
        
        # Simple query first to test
        cursor.execute("SELECT COUNT(*) FROM orders WHERE is_active = 1")
        total_orders = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM orders WHERE status = 'Pending' AND is_active = 1")
        pending_orders = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM orders WHERE status = 'Delivered/Completed' AND is_active = 1")
        completed_orders = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM orders WHERE status = 'Cancelled' AND is_active = 1")
        canceled_orders = cursor.fetchone()[0]
        
        cursor.execute("SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE DATE(created_at) = CURDATE() AND is_active = 1")
        sales_today = cursor.fetchone()[0]
        
        stats = {
            'total_orders': total_orders or 0,
            'sales_today': float(sales_today or 0),
            'pending_orders': pending_orders or 0,
            'completed_orders': completed_orders or 0,
            'canceled_orders': canceled_orders or 0
        }
        
        return Response(stats, status=200)
        
    except Exception as e:
        return Response({
            'error': 'Failed to fetch dashboard stats',
            'details': str(e)
        }, status=500)
