# 3022 Cafe Go

## Introduction

3022 Cafe Go is a full-stack web application designed for comprehensive cafe management. It provides tools for managing menu items, processing orders, tracking inventory, analyzing sales, handling customer feedback, and more. The system supports multiple user roles including administrators, staff, and customers, enabling efficient operations for a cafe business.

## Functionality

The application offers the following key features:

### For Customers
- **User Registration and Authentication**: Secure login and registration with profile management
- **Menu Browsing**: View available menu items with descriptions, prices, and categories
- **Cart Management**: Add items to cart, modify quantities, and place orders
- **Order Tracking**: Real-time order status updates (Pending, Confirmed, Preparing, Ready, Out for Delivery, Delivered)
- **Order Types**: Support for Dine-in, Takeout, and Delivery orders
- **Customer Support**: In-app chat functionality for customer service

### For Administrators
- **Dashboard**: Overview of sales, orders, and key metrics
- **Menu Management**: Add, edit, and deactivate menu items with ingredient tracking
- **Inventory Control**: Monitor and manage stock levels of ingredients
- **Order Management**: View and update order statuses, manage order queue
- **Sales Analytics**: Generate reports and analyze sales performance
- **User Management**: Handle customer accounts and permissions
- **Announcements**: Create and broadcast announcements to customers
- **Feedback Review**: Monitor and respond to customer feedback
- **Notifications**: Send notifications to users

### Core Features
- **Real-time Updates**: Live order status and notification system
- **Inventory Integration**: Automatic ingredient deduction upon order completion
- **Multi-role Authentication**: Separate interfaces for customers and administrators
- **Responsive Design**: Mobile-friendly interface built with modern web technologies

## Structure

```
/3022_cafe_go/
├── backend/                    # Django REST API backend
│   ├── apps/                   # Django apps
│   │   ├── announcements/      # Announcement management
│   │   ├── authentication/     # User authentication and authorization
│   │   ├── cart/               # Shopping cart functionality
│   │   ├── dashboard/          # Administrative dashboard
│   │   ├── feedback/           # Customer feedback system
│   │   ├── inventory/          # Inventory management
│   │   ├── menu/               # Menu item management
│   │   ├── notifications/      # Notification system
│   │   ├── orders/             # Order processing
│   │   └── sales/              # Sales analytics
│   ├── config/                 # Django project settings
│   ├── manage.py               # Django management script
│   └── requirements.txt        # Python dependencies
├── frontend/                   # React frontend application
│   ├── public/                 # Static assets
│   ├── src/
│   │   ├── api/                # API service functions
│   │   ├── components/         # Reusable React components
│   │   ├── pages/
│   │   │   ├── admin/          # Admin interface pages
│   │   │   └── customer/       # Customer interface pages
│   │   ├── routes/             # Application routing
│   │   ├── theme/              # Styling and themes
│   │   └── utils/              # Utility functions
│   ├── package.json            # Node.js dependencies
│   └── vite.config.js          # Vite configuration
├── .env.example                # Environment variables template
├── 3022-Cafe-Go.sql            # Database schema
└── README.md                   # This file
```

## Architecture

### Backend Architecture
- **Framework**: Django 6.0.1 with Django REST Framework
- **Database**: MySQL with PyMySQL driver
- **Authentication**: Custom JWT-based authentication system
  - Separate authentication backends for customers and administrators
  - Token-based session management
- **API Structure**: RESTful API endpoints for all major functionalities
- **Middleware**: CORS support for cross-origin requests, session management
- **Data Models**: Managed=False models using existing database schema

### Frontend Architecture
- **Framework**: React 19.2.0 with Vite build tool
- **Routing**: React Router DOM for client-side navigation
- **Styling**: Tailwind CSS for responsive design
- **State Management**: React hooks for local state management
- **API Integration**: Axios-based API calls to backend endpoints

### Data Flow
1. **User Authentication**: JWT tokens obtained from backend on login
2. **API Requests**: Frontend makes authenticated requests to REST endpoints
3. **Business Logic**: Backend processes requests, interacts with MySQL database
4. **Response**: Data returned to frontend for rendering
5. **Real-time Updates**: WebSocket or polling for live order status updates

## Security

### Authentication & Authorization
- **JWT Tokens**: Secure token-based authentication with configurable secret keys
- **Role-based Access**: Separate authentication flows for customers and administrators
- **Password Security**: Django's built-in password validators including minimum length, common password checks, and attribute similarity validation

### Environment Security
- **Secret Management**: Sensitive configuration (database credentials, JWT secrets) stored in environment variables
- **CORS Configuration**: Restricted cross-origin resource sharing to specified frontend domains
- **DEBUG Mode**: Disabled in production to prevent information leakage

### Data Protection
- **SQL Injection Prevention**: Django ORM protects against SQL injection attacks
- **CSRF Protection**: Django's CSRF middleware enabled for state-changing operations
- **Input Validation**: Model field validation and serializer validation on all inputs

### Production Considerations
- **HTTPS Enforcement**: Recommended for all production deployments
- **Regular Updates**: Keep dependencies updated to address security vulnerabilities
- **Access Logging**: Monitor access patterns for suspicious activity
- **Backup Strategy**: Regular database backups for data integrity

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 16+
- MySQL 8.0+
- Git

### Backend Setup
1. Navigate to the backend directory
2. Create virtual environment: `python -m venv venv`
3. Activate virtual environment: `venv\Scripts\activate` (Windows) or `source venv/bin/activate` (Linux/Mac)
4. Install dependencies: `pip install -r requirements.txt`
5. Set up environment variables (copy .env.example to .env and configure)
6. Run database migrations: `python manage.py migrate`
7. Start development server: `python manage.py runserver`

### Frontend Setup
1. Navigate to the frontend directory
2. Install dependencies: `npm install`
3. Set up environment variables (copy .env.example to .env and configure)
4. Start development server: `npm run dev`

### Database Setup
1. Create MySQL database
2. Import the schema from `3022-Cafe-Go.sql`
3. Configure database connection in backend/.env

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is proprietary software. All rights reserved.
