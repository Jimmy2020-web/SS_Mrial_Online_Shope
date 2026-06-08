# SETUP INSTRUCTIONS - SS Material E-Commerce Website

## 🎯 Complete Step-by-Step Setup Guide

### PART 1: Google Sheets Setup

#### Step 1.1: Create Google Sheet

1. Go to [google.com/sheets](https://google.com/sheets)
2. Click "Create a new spreadsheet"
3. Name it: "SS Material Products & Orders"
4. Copy the Spreadsheet ID from URL:
   - URL: `https://docs.google.com/spreadsheets/d/YOUR_ID_HERE/edit`
   - Your ID is between `/d/` and `/edit`

#### Step 1.2: Create Products Sheet

1. In your new sheet, rename the first sheet to "Products"
2. Add these headers in the first row:

   ```
   ID | Product Name | Category | Price | Image URL | Description | Stock | Featured
   ```

3. Add sample products:
   ```
   1 | Premium Cement | Building Materials | 15.99 | https://via.placeholder.com/300x300?text=Cement | High quality cement for construction | 100 | TRUE
   2 | Steel Rods | Hardware | 8.50 | https://via.placeholder.com/300x300?text=Steel+Rods | Durable steel rods for reinforcement | 50 | FALSE
   3 | Bricks | Building Materials | 0.50 | https://via.placeholder.com/300x300?text=Bricks | Clay bricks for construction | 500 | FALSE
   4 | PVC Pipes | Plumbing | 12.00 | https://via.placeholder.com/300x300?text=PVC+Pipes | High quality PVC pipes | 75 | TRUE
   5 | Electric Wiring | Electrical | 0.75 | https://via.placeholder.com/300x300?text=Wiring | Copper electric wiring | 200 | FALSE
   ```

#### Step 1.3: Create Orders Sheet

1. Add a new sheet, name it "Orders"
2. Add these headers in the first row:
   ```
   Order ID | Date | Customer Name | Mobile | Address | Product | Quantity | Price | Total | Note
   ```
3. Leave empty (will be filled when customers order)

#### Step 1.4: Share Sheet

1. Click "Share" button (top right)
2. Change to "Anyone with the link can view"
3. Click "Copy link"
4. Keep this link for testing

---

### PART 2: Google Apps Script Setup

#### Step 2.1: Create Apps Script Project

1. Go to [script.google.com](https://script.google.com)
2. Click "New project"
3. Name it: "SS Material API"

#### Step 2.2: Add Code

1. Copy all code from `GoogleAppsScript.gs` file in your project
2. Paste it into the script editor
3. Replace this line with your actual Spreadsheet ID:
   ```javascript
   const SPREADSHEET_ID = "YOUR_SPREADSHEET_ID";
   ```
   Example:
   ```javascript
   const SPREADSHEET_ID = "1a2b3c4d5e6f7g8h9i0j_YOUR_ACTUAL_ID";
   ```

#### Step 2.3: Test the Script

1. Click "Run" to execute the `initializeSheets()` function
2. You'll be asked to authorize
3. Grant all permissions requested
4. Check that Products and Orders sheets are created

#### Step 2.4: Deploy as Web App

1. Click "Deploy" (top right)
2. Select "New Deployment"
3. Click the settings icon ⚙️
4. Select "Web App" from dropdown
5. Configure:
   - Execute as: `Your Email`
   - Who has access: `Anyone`
6. Click "Deploy"
7. Copy the deployment URL (looks like):
   ```
   https://script.google.com/macros/d/YOUR_DEPLOYMENT_ID/userweb
   ```
8. **Save this URL - you'll need it next!**

---

### PART 3: Website Configuration

#### Step 3.1: Update API Configuration

1. Open `js/api.js` file
2. Find this line (around line 9):
   ```javascript
   BASE_URL: 'https://script.google.com/macros/d/YOUR_DEPLOYMENT_ID/userweb?v=1',
   ```
3. Replace `YOUR_DEPLOYMENT_ID` with your actual deployment ID from the URL you saved
4. Save the file

Example (after replacement):

```javascript
BASE_URL: 'https://script.google.com/macros/d/1a2b3c4d5e6f7g8h9i0j/userweb?v=1',
```

#### Step 3.2: Update Contact Information

Update these placeholders in all HTML files:

**WhatsApp Numbers:**

- Search for: `wa.me/1234567890`
- Replace with: `wa.me/YOUR_PHONE_NUMBER`

**Footer Information:**

- Business Address: Update in all footer sections
- Phone Number: Update phone link
- Email Address: Update email link

**Company Name:**

- Replace "SS Material" with your store name
- Replace "SS Material Online Store" with your store title

#### Step 3.3: Add Your Images

1. Create folder: `assets/images/`
2. Add your product images there
3. Update image URLs in Google Sheet
4. Or use placeholder URLs from:
   - `https://via.placeholder.com/`
   - `https://picsum.photos/`

---

### PART 4: Testing

#### Test 1: Check Product Loading

1. Open `index.html` in browser
2. Scroll down
3. You should see products loading:
   - Featured products
   - New arrivals
   - Categories

If products don't load:

- Open browser console (F12)
- Check for error messages
- Verify API URL is correct
- Check Google Sheet is accessible

#### Test 2: Check Product Search

1. Go to `products.html`
2. Type in search box
3. Products should filter in real-time

#### Test 3: Check Product Details

1. Click on any product
2. Product details page should load
3. You should see:
   - Product image
   - Price
   - Description
   - Stock status
   - Order button

#### Test 4: Test Order Submission

1. Click "Order Now" button
2. Fill out the form:
   ```
   Name: Test User
   Phone: +1-234-567-8900
   Address: 123 Test St
   Select Product: Any product
   Quantity: 2
   ```
3. Click "Place Order"
4. You should see success message with Order ID
5. Check your Google Sheet "Orders" tab
6. Order should appear there

---

### PART 5: Customization

#### Change Colors

Edit `css/style.css`:

```css
:root {
  --primary: #007bff; /* Main blue */
  --secondary: #6c757d; /* Gray */
  --success: #198754; /* Green */
}
```

Popular color schemes:

```css
/* Red & Orange (Energetic) */
--primary: #e74c3c;
--secondary: #e67e22;

/* Blue & Cyan (Professional) */
--primary: #3498db;
--secondary: #1abc9c;

/* Purple & Violet (Premium) */
--primary: #9b59b6;
--secondary: #8e44ad;
```

#### Change Fonts

In `css/style.css`, update:

```css
body {
  font-family: "Your Font Name", sans-serif;
}
```

Recommended free fonts from Google Fonts:

- Inter
- Poppins
- Roboto
- Open Sans
- Playfair Display

#### Add Product Categories

Just add new categories in Google Sheet. They'll automatically appear on:

- Home page (Shop by Category)
- Products page (Category Filter)

---

### PART 6: Deployment

#### Option 1: Deploy on Netlify (Recommended)

1. Push your project to GitHub
2. Go to [netlify.com](https://netlify.com)
3. Click "New site from Git"
4. Connect your GitHub account
5. Select your repository
6. Deploy (automatic every time you push)

#### Option 2: Deploy on Vercel

1. Push your project to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Click "Deploy"

#### Option 3: Deploy on Firebase

1. Install Firebase CLI: `npm install -g firebase-tools`
2. Run: `firebase init`
3. Run: `firebase deploy`

#### Option 4: Traditional Hosting

1. Zip all files
2. Upload to your hosting provider
3. Extract to public_html folder
4. Visit your domain

---

### TROUBLESHOOTING

#### Problem: "Failed to load products"

**Solution:**

1. Check browser console (F12 > Console)
2. Verify API_CONFIG.BASE_URL in `js/api.js`
3. Check Apps Script deployment URL is correct
4. Test if deployment URL works by visiting it in browser
5. Ensure Google Sheet is shared publicly

#### Problem: "Products don't show on home page"

**Solution:**

1. Check Google Sheet has "Products" sheet
2. Verify headers are spelled correctly
3. Check products have IDs in first column
4. Ensure Stock column has numbers (not text)

#### Problem: "Order doesn't submit"

**Solution:**

1. Fill all required fields (name, phone, address, product)
2. Check browser console for errors
3. Verify Orders sheet exists
4. Check Orders sheet has all column headers
5. Ensure product is selected from dropdown

#### Problem: "Mobile site doesn't look good"

**Solution:**

1. Clear browser cache (Ctrl+Shift+Delete)
2. Check that Bootstrap CSS is loaded (F12 > Network tab)
3. Verify no CSS file errors
4. Test in different mobile browsers

#### Problem: "Images not showing"

**Solution:**

1. Check image URLs are working in browser
2. Use direct links (not Google Drive)
3. Check Image URL column in Google Sheet
4. Use placeholder URLs for testing

---

### SECURITY TIPS

1. **Keep deployment URL private** - Don't share deployment ID publicly
2. **Validate input** - Form validation is built-in
3. **Use HTTPS** - Always use secure connection
4. **Backup data** - Download orders periodically
5. **Monitor changes** - Check Google Sheet activity
6. **Update regularly** - Keep code updated

---

### PERFORMANCE TIPS

1. **Optimize images** - Compress large images
2. **Use CDN** - Already using Bootstrap & Font Awesome CDN
3. **Enable caching** - Products cached for 1 hour
4. **Minify code** - Minify CSS/JS for production
5. **Monitor database** - Keep Google Sheet organized

---

### NEXT STEPS

1. ✅ Complete all setup steps above
2. ✅ Test on desktop and mobile
3. ✅ Customize colors and branding
4. ✅ Add your products
5. ✅ Add high-quality images
6. ✅ Update contact information
7. ✅ Deploy to live server
8. ✅ Set up analytics (Google Analytics)
9. ✅ Promote your store
10. ✅ Monitor orders and respond to customers

---

### QUICK REFERENCE

| File                | Purpose               |
| ------------------- | --------------------- |
| index.html          | Home page             |
| products.html       | Product listing       |
| product-view.html   | Product details       |
| about.html          | About company         |
| order.html          | Order form            |
| css/style.css       | All styling           |
| js/api.js           | API & utilities       |
| js/app.js           | Home page logic       |
| js/products.js      | Products page logic   |
| js/product-view.js  | Product details logic |
| js/order.js         | Order form logic      |
| GoogleAppsScript.gs | Backend code          |

---

### SUPPORT RESOURCES

- **Bootstrap Docs**: https://getbootstrap.com/docs
- **Font Awesome**: https://fontawesome.com/icons
- **Google Apps Script**: https://developers.google.com/apps-script
- **JavaScript MDN**: https://developer.mozilla.org/en-US/docs/Web/JavaScript

---

**Last Updated:** May 31, 2024  
**Version:** 1.0.0  
**Status:** Ready to Deploy ✅

Good luck with your e-commerce store! 🚀
