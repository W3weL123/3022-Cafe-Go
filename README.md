# 3022 Cafe Go - Comprehensive System Documentation

## SYSTEM IDENTIFICATION

**System Title:** 3022 Cafe Go  
**Project Type:** Full-stack Web Application (Cafe Management System)  
**Primary Technologies:** Django REST Framework (Backend), React.js (Frontend), MySQL (Database)  
**Architecture Pattern:** Client-Server with REST API Communication  

---

## 1. Project Overview

**System Purpose:** 3022 Cafe Go is a comprehensive cafe management system designed to streamline operations for cafe owners while providing customers with an intuitive ordering experience.

**Primary Problem Solved:** 
- Centralized management of cafe operations (menu, orders, inventory, sales)
- Customer self-service ordering and tracking
- Real-time order queue management
- Inventory tracking and ingredient management
- Customer feedback and loyalty programs

**Real Users:**
- **Administrators:** Cafe owners/managers with full system access
- **Customers:** End users who browse menu, place orders, and manage profiles
- **Staff:** *Planned* - Cafe employees for order processing (not yet implemented)

**Core Features Currently Implemented:**
- User authentication and role-based access control
- Menu management with customizable items and add-ons
- Shopping cart functionality
- Order processing and tracking
- Inventory management with ingredient tracking
- Sales analytics and reporting
- Customer feedback system
- Announcement management
- Loyalty program integration
- Real-time notifications

---

## 2. System Architecture Overview

### Architecture Components

```
┌─────────────────┐    HTTP/HTTPS    ┌─────────────────┐
│   Frontend      │◄────────────────►│   Backend API   │
│   (React.js)    │                  │  (Django REST)  │
│  - Customer UI  │                  │  - Auth Layer   │
│  - Admin UI     │                  │  - Business     │
│  - Cart/Orders  │                  │    Logic        │
└─────────────────┘                  └─────────────────┘
                                               │
                                               ▼
                                    ┌─────────────────┐
                                    │   MySQL Database│
                                    │                 │
                                    │ - Users/Roles   │
                                    │ - Menu Items    │
                                    │ - Orders        │
                                    │ - Inventory     │
                                    │ - Feedback      │
                                    └─────────────────┘
```

### Data Flow Architecture

```
Customer Request → Frontend Validation → API Endpoint → Business Logic → Database Query
       ↑                                                              │
       │                                                              ▼
Response ← API Response ← Data Processing ← Database Result ← Database Operation
```

### Module Structure

**Backend Applications:**
- `authentication`: User management, authentication, role-based access
- `apps.dashboard`: Administrative interface and overview
- `apps.menu`: Menu items, categories, and add-ons management
- `apps.orders`: Order processing, tracking, and management
- `apps.cart`: Shopping cart functionality
- `apps.inventory`: Ingredient and stock management
- `apps.sales`: Sales analytics and reporting
- `apps.feedback`: Customer feedback and reviews
- `apps.announcements`: System announcements and notifications
- `apps.notifications`: User notification system

**Frontend Routes:**
- `/admin/*`: Administrative interface (protected)
- `/customer/*`: Customer interface (authentication required for most features)
- `/api/*`: REST API endpoints

---

## 3. Secure Software Development Life Cycle (SSDLC) Alignment

### Requirements
**Functional Requirements:**
- Multi-role user authentication (admin, customer)
- Real-time order processing and tracking
- Inventory management with automatic stock updates
- Customer feedback collection and response system
- Loyalty points accumulation and redemption

**Security Requirements:**
- Token-based authentication with JWT
- Role-based access control (RBAC)
- Input validation and sanitization
- CORS configuration for cross-origin requests
- Password hashing using SHA-256 (migrated from scrypt)

### Design
**Security Architecture Decisions:**
- Separation of concerns between admin and customer interfaces
- Custom authentication backends for different user roles
- Database-level constraints and foreign key relationships
- Environment-based configuration management
- RESTful API design with proper HTTP status codes

**Security Patterns:**
- Protected route components in frontend
- Middleware-based authentication in backend
- Database transaction isolation for order processing
- Audit logging for critical operations

### Development
**Secure Coding Practices:**
- Password hashing with SHA-256 (migration from scrypt)
- Input validation through Django forms and serializers
- SQL injection prevention through ORM usage
- XSS protection through React's built-in escaping
- CSRF protection enabled in Django middleware

**Code Quality:**
- Component-based architecture in React
- Modular Django app structure
- Environment variable configuration
- Error handling and logging mechanisms

### Testing
**Current Testing Status:** *Limited*
- No automated test suite currently implemented
- Manual testing through development environment
- Database schema validation through constraints
- Frontend route protection testing

**Testing Gaps:**
- Unit tests for business logic
- Integration tests for API endpoints
- Security testing for authentication flows
- Performance testing for concurrent users

### Deployment
**Deployment Configuration:**
- Environment-based settings management
- Database connection through environment variables
- CORS configuration for frontend-backend communication
- Static file serving configuration

**Security Considerations:**
- DEBUG flag controlled by environment variable
- SECRET_KEY loaded from environment
- ALLOWED_HOSTS configurable
- Database credentials externalized

### Maintenance
**Logging and Monitoring:**
- Django's built-in logging framework
- Database audit logs table for tracking changes
- Error handling in API responses
- User activity tracking through authentication

**Update Considerations:**
- Database migration system for schema changes
- Version-controlled environment configurations
- Modular app structure for incremental updates

---

## 4. Key Assets (Derived from Code)

### Database Assets
**User Management:**
- `users` table: Customer and administrator accounts
- `roles` table: Role definitions (admin, owner, customer, staff)
- Authentication tokens and session data

**Business Data:**
- `menu_items`: Product catalog and pricing
- `inventory`: Ingredient stock levels and costs
- `orders`: Customer orders and transaction records
- `cart`: Active shopping cart sessions
- `payments`: Payment processing records

**Sensitive Information:**
- User passwords (SHA-256 hashed)
- Personal information (names, addresses, phone numbers)
- Email addresses for authentication
- Payment transaction amounts

**Audit and Monitoring:**
- `audit_logs`: Database change tracking
- `notifications`: System and user notifications
- `customer_feedback`: Customer reviews and ratings
- `announcements`: System communications

### Application Assets
**Configuration Files:**
- Environment variables (database credentials, API keys)
- CORS configuration for allowed origins
- JWT secret keys for token validation

**Session Management:**
- Authentication tokens
- User session data
- Shopping cart state

---

## 5. User Roles and Actors

### Role-Based Access Control

**Administrators (role_id: 4):**
- Full system access
- Menu and inventory management
- Order processing and fulfillment
- Sales analytics access
- User management capabilities
- Announcement creation and management

**Owners (role_id: 3):**
- Administrative privileges
- Business operations management
- Staff management (*planned*)

**Customers (role_id: 1):**
- Menu browsing and ordering
- Shopping cart management
- Order tracking
- Profile management
- Feedback submission
- Loyalty program participation

**Staff (role_id: 2):**
- *Planned* - Order processing
- *Planned* - Inventory updates
- *Planned* - Customer service

### Authentication Mechanisms
- **Token-based Authentication:** JWT tokens for API access
- **Role Validation:** Custom authentication backends for each role type
- **Protected Routes:** Frontend route guards based on authentication status
- **Session Management:** Token validation and refresh mechanisms

---

## 6. Data Classification

### Public Data
- Menu items and pricing
- Public announcements
- Product descriptions
- Cafe information

### Confidential Data
- Customer profiles (names, contact information)
- Order history and details
- Loyalty program points
- Feedback and reviews

### Highly Confidential Data
- User passwords (hashed)
- Authentication tokens
- Payment transaction records
- Personal identification information

### Restricted Data
- Administrative user credentials
- System configuration details
- Database connection strings
- Internal audit logs

---

## 7. Risk Assessment (System-Specific)

### 7.1 Risk Register

| Risk ID | Category | Description | Asset Affected | Likelihood | Impact | Risk Score | Risk Level | Mitigation |
|---------|----------|-------------|----------------|------------|--------|------------|------------|------------|
| R001 | Authentication | Weak password hashing migration from scrypt to SHA-256 | User passwords | 2 | 5 | 10 | High | Implement proper password strength requirements, consider bcrypt |
| R002 | Authorization | Insufficient role validation in API endpoints | System data | 3 | 4 | 12 | High | Implement comprehensive RBAC checks, audit role assignments |
| R003 | Data Integrity | SQL injection through ORM misuse | Database | 2 | 5 | 10 | High | Enforce ORM usage, implement query parameter validation |
| R004 | Availability | Database connection failures | System availability | 3 | 3 | 9 | Medium | Implement connection pooling, retry mechanisms |
| R005 | Confidentiality | CORS misconfiguration allowing unauthorized access | API endpoints | 2 | 4 | 8 | Medium | Review and tighten CORS policies, implement origin validation |
| R006 | Authentication | Token hijacking through insecure storage | User sessions | 3 | 4 | 12 | High | Implement token expiration, secure storage mechanisms |
| R007 | Data Privacy | PII exposure through logs or errors | Customer data | 2 | 5 | 10 | High | Implement data masking in logs, secure error handling |
| R008 | Business Logic | Race conditions in order processing | Order integrity | 3 | 3 | 9 | Medium | Implement database transactions, optimistic locking |
| R009 | Infrastructure | Environment variable exposure | System credentials | 2 | 5 | 10 | High | Secure environment variable storage, access controls |

### 7.2 Risk Assessment Matrix

**Likelihood Scale:**
- 1: Very Low (<10% chance)
- 2: Low (10-30% chance)
- 3: Medium (30-60% chance)
- 4: High (60-90% chance)
- 5: Very High (>90% chance)

**Impact Scale:**
- 1: Minimal (minor inconvenience)
- 2: Minor (limited data exposure)
- 3: Moderate (service disruption)
- 4: Major (significant data loss)
- 5: Critical (system compromise)

**Risk Classification:**
- Low: 1-4
- Medium: 5-9
- High: 10-15
- Critical: 16-25

**Risk Matrix:**
```
                Impact
                1   2   3   4   5
             ┌───┬───┬───┬───┬───┐
Likelihood 1 │ L │ L │ M │ M │ H │
           2 │ L │ M │ M │ H │ H │
           3 │ M │ M │ H │ H │ C │
           4 │ M │ H │ H │ C │ C │
           5 │ H │ H │ C │ C │ C │
```

---

## 8. Initial Threat Modeling — Activity Matrix Method

### 8.1 Identified System Components

**Frontend Components:**
- Customer login/register pages
- Admin dashboard interface
- Shopping cart and checkout
- Menu browsing interface
- Order tracking system

**Backend Components:**
- Authentication endpoints (`/api/`)
- Order processing API (`/api/dashboard/orders/`)
- Menu management API (`/api/dashboard/menu/`)
- Inventory management (`/api/dashboard/inventory/`)
- Cart management (`/api/cart/`)
- Feedback system (`/api/feedback/`)

**Database Components:**
- User authentication tables
- Order and transaction tables
- Inventory and menu tables
- Audit and logging tables

### 8.2 Activity Matrix

| Actor | Activity | System Component | Asset Involved | What Could Go Wrong |
|-------|----------|------------------|----------------|-------------------|
| Customer | Login authentication | `/api/` auth endpoints | User credentials | Credential theft, brute force attacks |
| Customer | Browse menu | Menu API endpoints | Menu data | Data manipulation, price tampering |
| Customer | Add to cart | Cart API | Shopping cart data | Cart manipulation, session hijacking |
| Customer | Place order | Order API | Order data, Payment info | Order injection, payment fraud |
| Customer | Submit feedback | Feedback API | Feedback data | Spam, malicious content injection |
| Admin | Manage menu | Menu management API | Menu items, pricing | Unauthorized price changes |
| Admin | Process orders | Order management API | Order status, fulfillment | Order manipulation, data corruption |
| Admin | Update inventory | Inventory API | Stock levels, costs | Inventory theft, data manipulation |
| Admin | View sales | Sales analytics API | Financial data | Data exposure, unauthorized access |
| System | Process payments | Payment processing | Transaction records | Payment fraud, financial data exposure |
| System | Send notifications | Notification system | User communications | Spam, notification flooding |

---

## 9. Existing Security Controls and Gaps

### Implemented Controls
**Authentication:**
- Token-based authentication with JWT
- Custom authentication backends for different roles
- Password hashing (SHA-256, migrated from scrypt)
- Session management through tokens

**Authorization:**
- Role-based access control in database
- Protected route components in frontend
- Middleware-based authentication checks

**Data Protection:**
- Django ORM preventing SQL injection
- CORS configuration for cross-origin requests
- Environment variable configuration
- Database constraints and foreign keys

**Infrastructure:**
- HTTPS enforcement in production
- Database connection security
- Error handling and logging

### Security Gaps
**Missing Controls:**
- No rate limiting on authentication endpoints
- No input sanitization beyond Django's built-in protection
- No security headers configuration
- No audit trail for admin actions
- No password complexity requirements
- No multi-factor authentication
- No API request logging for security monitoring

**Partial Controls:**
- CORS configuration allows all origins during development
- Limited input validation on custom endpoints
- Basic error handling without security-focused responses
- Session management without proper timeout mechanisms

---

## 10. Assumptions, Constraints, and Limitations

### Academic Scope
- Designed as an educational project demonstrating full-stack development
- Security analysis based on current implementation state
- Risk assessment assumes academic environment usage

### Non-Production Constraints
- Development database credentials in configuration
- Debug mode enabled in development environment
- CORS policies relaxed for development convenience
- No performance optimization for production scale

### Known Security Limitations
- Password migration from scrypt to SHA-256 may have security implications
- Token storage mechanism not optimized for security
- No comprehensive logging for security monitoring
- Limited input validation beyond framework defaults

### Architectural Limitations
- No microservices architecture (monolithic design)
- Limited scalability considerations
- No caching mechanisms implemented
- No distributed system considerations

---

## 11. Documentation & Academic Use Note

This README serves as comprehensive system documentation designed to support **Secure Software Development Life Cycle (SSDLC)** integration and academic analysis. The documentation enables:

- **Risk Assessment:** Direct mapping from system components to security risks
- **Threat Modeling:** Activity matrix approach for initial threat identification
- **Security Analysis:** Concrete examples of security controls and gaps
- **Educational Value:** Real-world implementation patterns and security considerations

The documentation is intentionally detailed to facilitate:
- Security code reviews and audits
- Penetration testing planning
- Security architecture analysis
- Academic research on web application security

**Note:** This system is designed for educational and development purposes. Production deployment requires additional security hardening, compliance considerations, and professional security assessment.
