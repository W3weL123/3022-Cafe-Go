from django.shortcuts import get_object_or_404
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth.decorators import login_required
from django.db import transaction
from django.db.models import Sum, F, FloatField
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
import json

from .models import Cart, CartItem, CartItemAddOn
from apps.menu.models import MenuItem


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_cart(request):
    """Get current user's cart with all items and add-ons"""
    try:
        user = request.user
        cart, created = Cart.objects.get_or_create(
            user=user,
            defaults={'is_active': True}
        )
        
        cart_items = CartItem.objects.filter(cart=cart).select_related('item')
        
        items_data = []
        for cart_item in cart_items:
            # Get add-ons for this cart item
            add_ons = CartItemAddOn.objects.filter(cart_item=cart_item)
            add_ons_data = []
            
            for add_on in add_ons:
                add_ons_data.append({
                    'add_on_id': add_on.add_on_id,
                    'quantity': add_on.quantity,
                    'additional_price': float(add_on.additional_price)
                })
            
            items_data.append({
                'cart_item_id': cart_item.cart_item_id,
                'item_id': cart_item.item.item_id,
                'name': cart_item.item.name,
                'description': cart_item.item.description,
                'price': float(cart_item.item.price),
                'category': cart_item.item.category,
                'image': cart_item.item.image,
                'quantity': cart_item.quantity,
                'add_ons': add_ons_data,
                'added_at': cart_item.added_at.isoformat()
            })
        
        return Response({
            'cart_id': cart.cart_id,
            'items': items_data,
            'created_at': cart.created_at.isoformat(),
            'updated_at': cart.updated_at.isoformat()
        })
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    """Add item to cart with optional add-ons"""
    try:
        data = json.loads(request.body)
        item_id = data.get('item_id')
        quantity = data.get('quantity', 1)
        add_ons = data.get('add_ons', [])
        
        if not item_id or quantity <= 0:
            return Response(
                {'error': 'Invalid item_id or quantity'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate menu item exists
        menu_item = get_object_or_404(MenuItem, item_id=item_id, is_active=True)
        
        user = request.user
        cart, created = Cart.objects.get_or_create(
            user=user,
            defaults={'is_active': True}
        )
        
        with transaction.atomic():
            # Check if item already exists in cart (without add-ons)
            existing_cart_item = CartItem.objects.filter(
                cart=cart, 
                item_id=item_id
            ).first()
            
            if existing_cart_item and not add_ons:
                # Update quantity if item exists and no add-ons
                existing_cart_item.quantity += quantity
                existing_cart_item.save()
                cart_item = existing_cart_item
            else:
                # Create new cart item
                cart_item = CartItem.objects.create(
                    cart=cart,
                    item_id=item_id,
                    quantity=quantity
                )
            
            # Add add-ons if provided
            if add_ons:
                for add_on in add_ons:
                    CartItemAddOn.objects.create(
                        cart_item=cart_item,
                        add_on_id=add_on['add_on_id'],
                        quantity=add_on.get('quantity', 1),
                        additional_price=add_on.get('additional_price', 0.00)
                    )
        
        return Response({
            'message': 'Item added to cart successfully',
            'cart_item_id': cart_item.cart_item_id
        }, status=status.HTTP_201_CREATED)
        
    except json.JSONDecodeError:
        return Response(
            {'error': 'Invalid JSON'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_cart_item(request, cart_item_id):
    """Update cart item quantity"""
    try:
        data = json.loads(request.body)
        quantity = data.get('quantity')
        
        if not quantity or quantity <= 0:
            return Response(
                {'error': 'Invalid quantity'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user = request.user
        cart = get_object_or_404(Cart, user=user, is_active=True)
        cart_item = get_object_or_404(CartItem, cart_item_id=cart_item_id, cart=cart)
        
        cart_item.quantity = quantity
        cart_item.save()
        
        return Response({
            'message': 'Cart item updated successfully',
            'quantity': cart_item.quantity
        })
        
    except json.JSONDecodeError:
        return Response(
            {'error': 'Invalid JSON'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def remove_from_cart(request, cart_item_id):
    """Remove item from cart"""
    try:
        user = request.user
        cart = get_object_or_404(Cart, user=user, is_active=True)
        cart_item = get_object_or_404(CartItem, cart_item_id=cart_item_id, cart=cart)
        
        cart_item.delete()
        
        return Response({
            'message': 'Item removed from cart successfully'
        })
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def clear_cart(request):
    """Clear all items from cart"""
    try:
        user = request.user
        cart = get_object_or_404(Cart, user=user, is_active=True)
        
        CartItem.objects.filter(cart=cart).delete()
        
        return Response({
            'message': 'Cart cleared successfully'
        })
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def cart_summary(request):
    """Get cart summary with totals"""
    try:
        user = request.user
        cart = get_object_or_404(Cart, user=user, is_active=True)
        
        cart_items = CartItem.objects.filter(cart=cart).select_related('item')
        
        total_items = 0
        subtotal = 0
        
        for cart_item in cart_items:
            total_items += cart_item.quantity
            item_total = float(cart_item.item.price) * cart_item.quantity
            subtotal += item_total
            
            # Add add-on prices
            add_ons_total = CartItemAddOn.objects.filter(
                cart_item=cart_item
            ).aggregate(
                total=Sum(F('additional_price') * F('quantity'), output_field=FloatField())
            )['total'] or 0
            
            subtotal += add_ons_total
        
        return Response({
            'cart_id': cart.cart_id,
            'total_items': total_items,
            'subtotal': round(subtotal, 2),
            'item_count': cart_items.count()
        })
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
