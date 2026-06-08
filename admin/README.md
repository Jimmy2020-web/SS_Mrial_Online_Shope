# Admin Panel Documentation

## Overview

The admin panel provides a secure interface for managing orders and products from the SS Material Online Shop. It includes authentication, order management, filtering, and data export features.

## Files Created

### 1. **login.html**

- Admin login page with authentication
- Clean, modern UI with gradient background
- Demo credentials for testing

### 2. **orders.html**

- Main orders management dashboard
- Displays all orders in a responsive table
- Protected page (requires login)

### 3. **admin-login.js**

- Handles user authentication
- Session-based login with optional "Remember Me"
- Validates credentials and manages tokens

### 4. **admin-orders.js**

- Fetches orders from Google Apps Script API
- Implements filtering by Order ID, Status, and Date
- Allows order status updates
- Supports CSV export functionality
- Uses localStorage as fallback for order data

### 5. **admin-styles.css**

- Professional admin panel styling
- Responsive design for mobile and desktop
- Toast notifications
- Modal dialogs for order details

## Features

### Authentication

- **Demo Credentials:**
  - Username: `admin`
  - Password: `password123`
- Session-based authentication
- Auto-redirect to login if session expires

### Orders Management

- **View All Orders** - Display orders in a table format
- **Search Orders** - Filter by Order ID
- **Filter by Status** - Pending, Confirmed, Shipped, Delivered, Cancelled
- **Filter by Date** - Show orders from specific date
- **Order Details** - Click "View" to see detailed information
- **Update Status** - Change order status directly from modal
- **Export to CSV** - Download orders data as spreadsheet

### Data Integration

- Primary: Fetches from Google Apps Script API (`getOrders` action)
- Fallback: Uses localStorage if API is unavailable
- Auto-refresh capability

## How to Use

### First Time Setup

1. Deploy Google Apps Script with `getOrders` endpoint
2. Update `BASE_URL` in `../js/api.js` with your deployment URL (already done)

### Access Admin Panel

1. Navigate to `/admin/login.html`
2. Enter credentials (admin / password123)
3. Click Login

### View Orders

1. After login, you're automatically redirected to Orders page
2. Orders are loaded automatically
3. Use filters to search for specific orders

### View Order Details

1. Click "View" button on any order row
2. Modal shows:
   - Customer information
   - Order details
   - Product list
   - Shipping address
   - Total amount
3. Update status if needed

### Export Orders

1. Click "Export" button in header
2. CSV file downloads with current filtered orders

### Logout

1. Click "Logout" in navigation
2. You'll be redirected to login page

## API Integration

### Expected API Actions

**For getting orders:**

```
GET: {BASE_URL}?action=getOrders
Response: {
    success: true,
    orders: [
        {
            id: "SS-20260601-ABC123",
            customerName: "John Doe",
            email: "john@example.com",
            phone: "+1234567890",
            address: "123 Main St",
            city: "New York",
            postal: "10001",
            country: "USA",
            totalAmount: 150.50,
            status: "pending",
            timestamp: "2026-06-01T10:30:00Z",
            products: [
                {
                    name: "Product Name",
                    quantity: 2,
                    price: 75.25
                }
            ]
        }
    ]
}
```

**For updating orders:**

```
POST: {BASE_URL}
Body: {
    action: 'updateOrder',
    data: {
        orderId: 'SS-20260601-ABC123',
        status: 'confirmed'
    }
}
```

## Security Notes

⚠️ **Important:** This demo uses hardcoded credentials for demonstration purposes. For production:

1. Implement backend authentication
2. Use secure session tokens (JWT)
3. Add role-based access control
4. Validate all requests server-side
5. Use HTTPS for all communications
6. Implement rate limiting
7. Add audit logging
8. Encrypt sensitive data

## Troubleshooting

### Login doesn't work

- Clear browser cache
- Check console for errors (F12)
- Verify credentials are correct

### Orders not loading

- Check API URL in `../js/api.js`
- Verify Google Apps Script deployment is active
- Check browser console for CORS errors
- Ensure Google Sheet is properly configured

### Can't see modal details

- Check browser console for JavaScript errors
- Verify Bootstrap is loaded
- Check that order data contains required fields

### Export not working

- Ensure JavaScript is enabled
- Check browser console for errors
- Verify localStorage has space available

## Customization

### Change Demo Credentials

Edit `admin-login.js`:

```javascript
const ADMIN_CREDENTIALS = {
  username: "your_username",
  password: "your_password",
};
```

### Modify Table Columns

Edit `admin-orders.js` - `createOrderRow()` function

### Change Color Scheme

Edit `admin-styles.css` - Modify CSS variables in `:root`

### Add More Admin Pages

Create new HTML file in `/admin/` folder and include same auth check

## Browser Support

- Chrome/Edge 88+
- Firefox 85+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Dependencies

- Bootstrap 5.3.0
- Font Awesome 6.4.0
- Modern browser with ES6+ support
