from .models import Notification
from django.contrib.auth import get_user_model


def create_notification(user_id, message):
    """
    Create a notification for a specific user
    """
    try:
        User = get_user_model()
        user = User.objects.get(id=user_id) if user_id else None
        notification = Notification.objects.create(
            user=user,
            message=message
        )
        return notification
    except User.DoesNotExist:
        return None


def create_notification_for_all_users(message, exclude_staff=False):
    """
    Create a notification for all users
    If exclude_staff is True, only non-staff users will receive the notification
    """
    User = get_user_model()
    users = User.objects.all()
    if exclude_staff:
        users = users.filter(is_staff=False)
    
    notifications = []
    for user in users:
        notification = Notification.objects.create(
            user=user,
            message=message
        )
        notifications.append(notification)
    
    return notifications


def create_order_notification(user_id, order_id):
    """
    Create notification for new order
    """
    message = f"New order #{order_id} received"
    return create_notification(user_id, message)


def create_inventory_notification(user_id, item_name, quantity):
    """
    Create notification for low inventory
    """
    message = f"Low inventory alert: {item_name} (Only {quantity} left)"
    return create_notification(user_id, message)


def create_staff_schedule_notification(user_id):
    """
    Create notification for staff schedule update
    """
    message = "Staff schedule updated"
    return create_notification(user_id, message)


def create_feedback_notification(user_id, feedback_id):
    """
    Create notification for new feedback
    """
    message = f"New feedback #{feedback_id} received"
    return create_notification(user_id, message)


def create_system_notification(message):
    """
    Create system-wide notification (for all users)
    """
    return create_notification_for_all_users(message)
