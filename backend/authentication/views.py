from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import login
from django.http import HttpResponse
from .serializers import (
    AdminLoginSerializer, 
    CustomerLoginSerializer,
    CustomerRegistrationStep1Serializer,
    CustomerRegistrationStep2Serializer,
    CustomerRegistrationSerializer,
    CustomerProfileSerializer
)
from .auth_backends import SimpleTokenAuthentication
from .models import CustomUser
import hashlib
import time
import json
import base64
import jwt
from django.conf import settings

# Helper function to set secure httpOnly cookie
def set_secure_cookie(response, key, value, max_age=None):
    """Set secure httpOnly cookie"""
    cookie_settings = {
        'key': key,
        'value': value,
        'max_age': max_age or (24 * 60 * 60),  # 24 hours default
        'httponly': True,
        'samesite': 'Lax',
        'secure': not settings.DEBUG,  # True in production, False in development
    }
    response.set_cookie(**cookie_settings)

# Helper function to generate JWT token
def generate_customer_token(user):
    """Generate a JWT token for customer authentication with 5-day expiration"""
    secret_key = getattr(settings, 'JWT_SECRET_KEY', 'your-secret-key-change-in-production')
    current_time = int(time.time())
    
    payload = {
        'user_id': user.user_id,
        'email': user.email,
        'role_id': user.role_id.role_id,
        'exp': current_time + (5 * 24 * 60 * 60),  # 5 days expiry
        'iat': current_time,
        'last_activity': current_time,  # Track last activity
        'iss': '3022-cafe-go',
        'aud': '3022-cafe-go-customers'
    }
    
    token = jwt.encode(payload, secret_key, algorithm='HS256')
    return token

def generate_admin_token(user):
    """Generate a JWT token for admin authentication"""
    secret_key = getattr(settings, 'JWT_SECRET_KEY', 'your-secret-key-change-in-production')
    
    payload = {
        'user_id': user.user_id,
        'email': user.email,
        'role_id': user.role_id.role_id,
        'exp': int(time.time()) + (8 * 60 * 60),  # 8 hours expiry for admin
        'iat': int(time.time()),
        'iss': '3022-cafe-go',  # issuer
        'aud': '3022-cafe-go-admins'  # audience
    }
    
    token = jwt.encode(payload, secret_key, algorithm='HS256')
    return token

@api_view(['POST'])
@permission_classes([AllowAny])
def admin_login(request):
    print(f"Request data: {request.data}")
    serializer = AdminLoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        
        # Generate JWT token for admin
        token = generate_admin_token(user)
        
        response = Response({
            'token': token,
            'user': {
                'id': user.user_id,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'role_id': user.role_id.role_id,
                'is_staff': user.is_staff,
                'is_superuser': user.is_superuser
            }
        }, status=status.HTTP_200_OK)
        
        # Set httpOnly cookie for admin
        set_secure_cookie(response, 'adminToken', token)
        return response
    else:
        print(f"Serializer errors: {serializer.errors}")
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def customer_login(request):
    """Customer login endpoint"""
    serializer = CustomerLoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        
        # Generate customer token
        token = generate_customer_token(user)
        
        response = Response({
            'token': token,
            'user': {
                'id': user.user_id,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'role_id': user.role_id.role_id,
                'phone': user.phone,
                'address': user.address
            }
        }, status=status.HTTP_200_OK)
        
        # Set httpOnly cookie for customer
        set_secure_cookie(response, 'customerToken', token)
        return response
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def customer_register_step1(request):
    """Customer registration step 1 - basic info"""
    serializer = CustomerRegistrationStep1Serializer(data=request.data)
    if serializer.is_valid():
        # Store temporary data (in production, use cache or session)
        return Response({
            'message': 'Step 1 completed successfully',
            'data': serializer.validated_data
        }, status=status.HTTP_200_OK)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def customer_register_step2(request):
    """Customer registration step 2 - personal info"""
    # In production, you'd retrieve step1 data from cache/session
    step1_data = request.data.get('step1_data', {})
    step2_data = request.data.get('step2_data', {})
    
    # Combine data from both steps
    combined_data = {
        **step1_data,
        **step2_data
    }
    
    serializer = CustomerRegistrationSerializer(data=combined_data)
    if serializer.is_valid():
        user = serializer.save()
        
        # Auto-login after registration
        token = generate_customer_token(user)
        
        response = Response({
            'message': 'Registration successful',
            'token': token,
            'user': {
                'id': user.user_id,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'role_id': user.role_id.role_id,
                'phone': user.phone,
                'address': user.address
            }
        }, status=status.HTTP_201_CREATED)
        
        # Set httpOnly cookie for customer
        set_secure_cookie(response, 'customerToken', token)
        return response
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def customer_register(request):
    """Complete customer registration in one step"""
    serializer = CustomerRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        
        # Auto-login after registration
        token = generate_customer_token(user)
        
        response = Response({
            'message': 'Registration successful',
            'token': token,
            'user': {
                'id': user.user_id,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'role_id': user.role_id.role_id,
                'phone': user.phone,
                'address': user.address
            }
        }, status=status.HTTP_201_CREATED)
        
        # Set httpOnly cookie for customer
        set_secure_cookie(response, 'customerToken', token)
        return response
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def customer_profile(request):
    """Get current customer profile"""
    try:
        user = request.user
        serializer = CustomerProfileSerializer(user)
        return Response(serializer.data, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def customer_update_profile(request):
    """Update customer profile"""
    try:
        user = request.user
        serializer = CustomerProfileSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def customer_logout(request):
    """Customer logout"""
    try:
        # In a stateless JWT system, logout is handled client-side
        # In production, you might want to implement token blacklisting
        return Response({'message': 'Logout successful'}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def customer_refresh_token(request):
    """Refresh customer token with activity-based expiration"""
    try:
        # Get the current token from cookie or header
        token = request.COOKIES.get('customerToken')
        if not token:
            auth_header = request.META.get('HTTP_AUTHORIZATION')
            if auth_header and auth_header.startswith('Bearer '):
                token = auth_header[7:]
        
        if not token:
            return Response({'error': 'No token provided'}, status=status.HTTP_401_UNAUTHORIZED)
        
        secret_key = getattr(settings, 'JWT_SECRET_KEY', 'your-secret-key-change-in-production')
        current_time = int(time.time())
        
        try:
            # Decode without verifying expiration to check last activity
            payload = jwt.decode(
                token, 
                secret_key, 
                algorithms=['HS256'], 
                options={'verify_exp': False},
                audience='3022-cafe-go-customers',
                issuer='3022-cafe-go'
            )
            
            # Check if token is within the refresh window (3 days of inactivity)
            last_activity = payload.get('last_activity', payload.get('iat', current_time))
            max_inactivity = 3 * 24 * 60 * 60  # 3 days in seconds
            
            if current_time - last_activity > max_inactivity:
                return Response(
                    {'error': 'Session expired due to inactivity'}, 
                    status=status.HTTP_401_UNAUTHORIZED
                )
            
            # Get user
            user = CustomUser.objects.get(
                user_id=payload.get('user_id'),
                email=payload.get('email'),
                is_active=True
            )
            
            # Verify it's still a customer
            if user.role_id.role_id != 1:
                return Response(
                    {'error': 'User is no longer a customer'}, 
                    status=status.HTTP_403_FORBIDDEN
                )
            
            # Generate new token with updated activity time
            new_token = generate_customer_token(user)
            
            response = Response({
                'message': 'Token refreshed successfully',
                'token': new_token,
                'user': {
                    'id': user.user_id,
                    'email': user.email,
                    'first_name': user.first_name,
                    'last_name': user.last_name,
                    'role_id': user.role_id.role_id,
                }
            }, status=status.HTTP_200_OK)
            
            # Set new cookie with 5-day expiration
            set_secure_cookie(
                response, 
                'customerToken', 
                new_token,
                max_age=5 * 24 * 60 * 60  # 5 days
            )
            return response
                
        except jwt.InvalidTokenError:
            return Response(
                {'error': 'Invalid token format'}, 
                status=status.HTTP_401_UNAUTHORIZED
            )
        except CustomUser.DoesNotExist:
            return Response(
                {'error': 'User not found'}, 
                status=status.HTTP_401_UNAUTHORIZED
            )
            
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_400_BAD_REQUEST
        )

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def admin_logout(request):
    """Admin logout"""
    try:
        # In a stateless JWT system, logout is handled client-side
        # In production, you might want to implement token blacklisting
        response = Response({'message': 'Logout successful'}, status=status.HTTP_200_OK)
        # Clear the admin token cookie
        response.delete_cookie('adminToken')
        return response
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def admin_refresh_token(request):
    """Refresh admin token"""
    try:
        # Get the current token from cookie or header
        token = request.COOKIES.get('adminToken')
        if not token:
            auth_header = request.META.get('HTTP_AUTHORIZATION')
            if auth_header and auth_header.startswith('Bearer '):
                token = auth_header[7:]
        
        if not token:
            return Response({'error': 'No token provided'}, status=status.HTTP_401_UNAUTHORIZED)
        
        # Verify the current token (even if expired)
        secret_key = getattr(settings, 'JWT_SECRET_KEY', 'your-secret-key-change-in-production')
        
        try:
            # Decode without verifying expiration to get user info
            payload = jwt.decode(
                token, 
                secret_key, 
                algorithms=['HS256'], 
                options={'verify_exp': False},
                audience='3022-cafe-go-admins',
                issuer='3022-cafe-go'
            )
            
            # Get user
            user = CustomUser.objects.get(
                user_id=payload.get('user_id'),
                email=payload.get('email'),
                is_active=True
            )
            
            # Verify it's still an admin
            admin_role_ids = [3, 4]
            if user.role_id.role_id not in admin_role_ids:
                return Response({'error': 'User is no longer an admin'}, status=status.HTTP_403_FORBIDDEN)
            
            # Generate new token
            new_token = generate_admin_token(user)
            
            response = Response({
                'message': 'Token refreshed successfully',
                'token': new_token,
                'user': {
                    'id': user.user_id,
                    'email': user.email,
                    'first_name': user.first_name,
                    'last_name': user.last_name,
                    'role_id': user.role_id.role_id,
                    'is_staff': user.is_staff,
                    'is_superuser': user.is_superuser
                }
            }, status=status.HTTP_200_OK)
            
            # Set new cookie
            set_secure_cookie(response, 'adminToken', new_token)
            return response
            
        except jwt.InvalidTokenError:
            return Response({'error': 'Invalid token format'}, status=status.HTTP_401_UNAUTHORIZED)
        except CustomUser.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_401_UNAUTHORIZED)
            
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
