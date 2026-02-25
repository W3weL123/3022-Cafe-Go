from rest_framework import serializers
from .models import CustomUser
import hashlib
import time

class AdminLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')

        if email and password:
            try:
                user = CustomUser.objects.get(email=email)
                if not user.check_password(password):
                    raise serializers.ValidationError('Invalid credentials')
                if not user.is_staff:
                    raise serializers.ValidationError('User is not an admin')
                if not user.is_active:
                    raise serializers.ValidationError('User account is inactive')
                attrs['user'] = user
                return attrs
            except CustomUser.DoesNotExist:
                raise serializers.ValidationError('Invalid credentials')
        else:
            raise serializers.ValidationError('Both email and password are required')

class CustomerLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')

        if email and password:
            try:
                user = CustomUser.objects.get(email=email)
                
                # Check if user has old scrypt hash
                is_old_hash = user.is_scrypt_hash(user.password)
                
                if not user.check_password(password):
                    raise serializers.ValidationError('Invalid credentials')
                    
                # Log successful migration if it happened
                if is_old_hash and not user.is_scrypt_hash(user.password):
                    print(f"Successfully migrated password for user: {user.email}")
                
                if user.role_id.role_id != 1:  # Assuming role_id 1 is for customers
                    raise serializers.ValidationError('User is not a customer')
                if not user.is_active:
                    raise serializers.ValidationError('User account is inactive')
                attrs['user'] = user
                return attrs
            except CustomUser.DoesNotExist:
                raise serializers.ValidationError('Invalid credentials')
        else:
            raise serializers.ValidationError('Both email and password are required')

class CustomerRegistrationStep1Serializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    phone = serializers.CharField(max_length=20)

    def validate_email(self, value):
        if CustomUser.objects.filter(email=value).exists():
            raise serializers.ValidationError('Email already exists')
        return value

    def validate_phone(self, value):
        if CustomUser.objects.filter(phone=value).exists():
            raise serializers.ValidationError('Phone number already exists')
        return value

class CustomerRegistrationStep2Serializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    
    class Meta:
        model = CustomUser
        fields = ['first_name', 'middle_name', 'last_name', 'address', 'gender', 'birthday', 'password']

class CustomerRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True)
    
    class Meta:
        model = CustomUser
        fields = ['first_name', 'middle_name', 'last_name', 'email', 'phone', 'address', 'gender', 'birthday', 'password', 'confirm_password']

    def validate_email(self, value):
        if CustomUser.objects.filter(email=value).exists():
            raise serializers.ValidationError('Email already exists')
        return value

    def validate_phone(self, value):
        if CustomUser.objects.filter(phone=value).exists():
            raise serializers.ValidationError('Phone number already exists')
        return value

    def validate(self, attrs):
        if attrs.get('password') != attrs.get('confirm_password'):
            raise serializers.ValidationError("Passwords don't match")
        return attrs

    def create(self, validated_data):
        validated_data.pop('confirm_password')
        
        # Get customer role object
        from .models import Role
        try:
            customer_role = Role.objects.get(role_id=1)
        except Role.DoesNotExist:
            # Create customer role if it doesn't exist
            customer_role = Role.objects.create(role_id=1, role_name='customer')
        
        validated_data['role_id'] = customer_role
        
        # Create user with hashed password
        password = validated_data.pop('password')
        user = CustomUser(**validated_data)
        user.set_password(password)
        user.save()
        
        return user

class CustomerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ['user_id', 'first_name', 'middle_name', 'last_name', 'email', 'phone', 'address', 'gender', 'birthday', 'created_at']
        read_only_fields = ['user_id', 'email', 'created_at']
