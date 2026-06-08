# Google Apps Script & Google Sheets Setup - Detailed Guide

## 📊 Complete Guide to Setting Up Backend

### Understanding the Architecture

```
Frontend (HTML/CSS/JS)
        ↓
    API Calls
        ↓
Google Apps Script Web App
        ↓
   Google Sheets
   (Data Storage)
```

---

## STEP 1: Google Sheets Setup

### 1.1 Create Spreadsheet

1. Visit [https://sheets.google.com](https://sheets.google.com)
2. Click **"+ Create"** (blank spreadsheet)
3. Give it a name: **"SS Material Products and Orders"**
4. Right-click sheet tab → Rename to **"Products"**

### 1.2 Set Up Products Sheet

**Header Row (Row 1):**

```
A: ID
B: Product Name
C: Category
D: Price
E: Image URL
F: Description
G: Stock
H: Featured
```

**Sample Data (Row 2-6):**

| ID  | Product Name   | Category           | Price | Image URL                       | Description         | Stock | Featured |
| --- | -------------- | ------------------ | ----- | ------------------------------- | ------------------- | ----- | -------- |
| 1   | Premium Cement | Building Materials | 15.99 | https://via.placeholder.com/300 | High quality cement | 100   | TRUE     |
| 2   | Steel Rods     | Hardware           | 8.50  | https://via.placeholder.com/300 | Durable rods        | 50    | FALSE    |
| 3   | Bricks         | Building Materials | 0.50  | https://via.placeholder.com/300 | Clay bricks         | 500   | TRUE     |
| 4   | PVC Pipes      | Plumbing           | 12.00 | https://via.placeholder.com/300 | PVC pipes           | 75    | FALSE    |
| 5   | Wiring         | Electrical         | 0.75  | https://via.placeholder.com/300 | Electric wire       | 200   | TRUE     |

### 1.3 Create Orders Sheet

1. Click **"+" at bottom** to add new sheet
2. Name it: **"Orders"**
3. Add headers in first row:

```
A: Order ID
B: Date
C: Customer Name
D: Mobile
E: Address
F: Product
G: Quantity
H: Price
I: Total
J: Note
```

Leave empty - will be populated by orders.

### 1.4 Share Sheet (Important!)

1. Click **"Share"** button (top right)
2. In dialog:
   - Change to **"Anyone with the link can view"**
   - OR use your service account email
3. Get your Spreadsheet ID from URL:
   - URL: `https://docs.google.com/spreadsheets/d/COPY_THIS_ID/edit`

---

## STEP 2: Google Apps Script Setup

### 2.1 Create New Script Project

1. Go to [https://script.google.com](https://script.google.com)
2. Click **"Create new project"**
3. Name it: **"SS Material Backend"**

### 2.2 Add the Backend Code

1. Delete the default `myFunction()` code
2. Copy the entire code from `GoogleAppsScript.gs`
3. Paste into the editor

### 2.3 Update Spreadsheet ID

Find this line (around line 5):

```javascript
const SPREADSHEET_ID = "YOUR_SPREADSHEET_ID";
```

Replace with your actual ID:

```javascript
const SPREADSHEET_ID = "1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s0t";
```

### 2.4 Save & Test

1. Click **"Save"** (Ctrl+S)
2. Select function: **"initializeSheets"**
3. Click **"Run"** ▶️
4. Authorize when prompted:
   - Click "Review permissions"
   - Select your Google account
   - Click "Allow"

### 2.5 Check Results

1. Go back to your Google Sheet
2. Refresh (F5)
3. You should see:
   - Products sheet with sample data
   - Orders sheet with headers
   - If success: ✅ Script is working!

---

## STEP 3: Deploy as Web App

### 3.1 Create Deployment

1. In Apps Script editor, click **"Deploy"** (top right)
2. Select **"New deployment"** ⚙️
3. Select type: **"Web App"**

### 3.2 Configure Deployment

1. **Execute as:** Select your email
2. **Who has access:** Select "Anyone"
3. Click **"Deploy"**

### 3.3 Get Deployment URL

1. New window shows: "Deployment successful"
2. Copy the URL (format):
   ```
   https://script.google.com/macros/d/YOUR_DEPLOYMENT_ID/userweb
   ```
3. **SAVE THIS URL** - You'll need it!

### 3.4 Test Deployment

1. Copy the deployment URL
2. Add to URL: `?action=getProducts`
3. Paste in browser
4. You should see JSON with products:
   ```json
   {
     "success": true,
     "products": [
       {"ID": "1", "Product Name": "Premium Cement", ...}
     ]
   }
   ```

---

## STEP 4: Connect Frontend to Backend

### 4.1 Update API Configuration

**File:** `js/api.js`

Find (around line 9):

```javascript
BASE_URL: 'https://script.google.com/macros/d/YOUR_DEPLOYMENT_ID/userweb?v=1',
```

Update with your deployment URL:

```javascript
BASE_URL: 'https://script.google.com/macros/d/1a2b3c4d5e6f7/userweb?v=1',
```

### 4.2 Test Connection

1. Open `index.html` in browser
2. Open Developer Console (F12)
3. Scroll down home page
4. You should see products loading:
   - Featured Products section
   - New Arrivals section
   - Categories section

If products don't show:

- Check console for errors
- Verify API URL is correct
- Check Google Sheet is accessible

---

## STEP 5: Testing Orders

### 5.1 Place Test Order

1. Go to `order.html`
2. Fill form:
   ```
   Name: John Test
   Phone: +1-234-567-8900
   Address: 123 Test Street
   Select Product: Any product
   Quantity: 2
   ```
3. Accept terms
4. Click "Place Order"
5. Should see success message with Order ID

### 5.2 Check Order Saved

1. Go to your Google Sheet
2. Click "Orders" sheet tab
3. New row should appear with:
   - Order ID
   - Current date/time
   - Your information
   - Product details

---

## Understanding the Code

### Google Apps Script Functions

#### `doPost(e)` - Handles POST requests

```javascript
// Called when frontend sends POST request
// Used for: Submitting orders
```

#### `doGet(e)` - Handles GET requests

```javascript
// Called when frontend sends GET request
// Used for: Fetching products
```

#### `getProducts()` - Fetches all products

```javascript
// Returns: Array of all products from Products sheet
```

#### `submitOrder(orderData)` - Saves new order

```javascript
// Input: Order details object
// Action: Appends row to Orders sheet
// Returns: Confirmation with Order ID
```

---

## Frontend to Backend Communication

### Get Products Request

**JavaScript (Frontend):**

```javascript
fetch("https://...?action=getProducts");
```

**Google Apps Script (Backend):**

```javascript
function doGet(e) {
  if (e.parameter.action === "getProducts") {
    return getProducts();
  }
}

function getProducts() {
  // Read Products sheet
  // Convert to JSON
  // Return response
}
```

### Submit Order Request

**JavaScript (Frontend):**

```javascript
fetch("https://...", {
  method: "POST",
  body: JSON.stringify({
    action: "submitOrder",
    data: orderData,
  }),
});
```

**Google Apps Script (Backend):**

```javascript
function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  if (data.action === "submitOrder") {
    return submitOrder(data.data);
  }
}

function submitOrder(orderData) {
  // Generate Order ID
  // Append to Orders sheet
  // Return success response
}
```

---

## Troubleshooting

### Problem: "Failed to fetch products"

**Check:**

1. Deployment URL is correct in `js/api.js`
2. Deployment is still active (check Apps Script)
3. Web App deployment has "Anyone" access
4. Google Sheet is accessible

**Solution:**

```javascript
// Test URL in browser first
https://script.google.com/macros/d/YOUR_ID/userweb?action=getProducts
// Should show JSON response
```

### Problem: "Order not saved to sheet"

**Check:**

1. Orders sheet exists and is named "Orders"
2. Headers are in correct columns (A-J)
3. No formula protection on sheet
4. Script has permission to edit sheet

**Solution:**

1. Go back to Apps Script
2. Run `initializeSheets()` again
3. Try submitting order again

### Problem: "Permission Denied" error

**Solution:**

1. Go to Apps Script
2. Check deployment settings:
   - Click Deploy → Manage deployments
   - Edit → Who has access: "Anyone"
3. Redeploy if needed

### Problem: "Script says not accessible"

**Possible causes:**

1. Deployment URL is wrong
2. Web App not deployed
3. Deployment expired (redeploy)

**Solution:**

1. Create new deployment
2. Update URL in `js/api.js`
3. Test again

---

## Advanced: Modifying the Backend

### Add More Data to Products

In Google Sheet, Products sheet:

1. Add new row with product data
2. It automatically appears in frontend
3. No code changes needed

### Customize Order Fields

To add new fields to orders:

1. **Google Sheet:** Add new column header to Orders sheet
2. **Frontend:** Add new form field in `order.html`
3. **Frontend:** Update `orderData` object in `js/order.js`
4. **Backend:** Update `ORDER_COLUMNS` array in Apps Script
5. **Backend:** Update `submitOrder()` to include new field

Example - Add "Customer Email":

```javascript
// In Google Sheet Orders: Add column "Email"

// In order.html: Add field
<input type="email" id="customerEmail" ...>

// In js/order.js: Include in orderData
orderData.customerEmail = ...

// In GoogleAppsScript.gs
const ORDER_COLUMNS = [..., 'Email'];
const rowData = [..., orderData.customerEmail];
```

### Add Product Validation

In Apps Script `getProducts()`:

```javascript
// Filter out products with no stock
const products = allProducts.filter((p) => p["Stock"] > 0);
```

---

## Security Best Practices

1. **Script Protection:**
   - Use script locking
   - Monitor deployment access

2. **Data Protection:**
   - Regular backups
   - Archive old orders
   - Don't expose sensitive info

3. **Access Control:**
   - Keep deployment URL private
   - Use OAuth for sensitive data
   - Log all submissions

4. **Error Handling:**
   - Validate all inputs
   - Sanitize data
   - Proper error messages

---

## Performance Optimization

1. **Caching:**
   - Products cached for 1 hour
   - Reduces API calls
   - Faster page load

2. **Query Optimization:**
   - Only fetch needed data
   - Limit result size
   - Use filters

3. **Script Optimization:**
   - Minimize API calls
   - Batch operations
   - Use efficient queries

---

## Monitoring & Maintenance

### Check Script Execution

1. Go to Apps Script project
2. Click "Executions" (left sidebar)
3. See all function calls
4. Check for errors

### Monitor Google Sheet

1. **View activity:**
   - Click "Version history" (top)
   - See who changed what

2. **Export data:**
   - File → Download → CSV
   - Backup orders regularly

3. **Set up notifications:**
   - Tools → Notification rules
   - Email on changes

---

## Frequently Asked Questions

**Q: Can I use my existing Google Sheet?**
A: Yes! Just:

1. Create Products and Orders sheets
2. Add correct headers
3. Update SPREADSHEET_ID in script

**Q: How many products can I add?**
A: Unlimited! Google Sheets supports 10 million cells.

**Q: Will it work offline?**
A: No, needs internet. But frontend caches products for 1 hour.

**Q: Can I add payment processing?**
A: Yes! Integrate Stripe, PayPal, or other processors in the order form.

**Q: How do I get notified of new orders?**
A: Add email notification in Apps Script:

```javascript
MailApp.sendEmail("your@email.com", "New Order: " + orderId, orderDetails);
```

---

## Resources

- **Google Apps Script Docs:** https://developers.google.com/apps-script
- **Google Sheets API:** https://developers.google.com/sheets/api
- **JavaScript Fetch API:** https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
- **JSON Reference:** https://www.json.org/

---

**Congratulations!** 🎉

Your backend is now set up and ready to manage products and orders!

**Next:** Update `js/api.js` with your deployment URL and test the frontend.

---

**Version:** 1.0.0  
**Last Updated:** May 31, 2024
