/**
 * Google Apps Script Backend
 * This script should be deployed as a Web App
 *
 * Setup Instructions:
 * 1. Go to apps.google.com
 * 2. Click "Create" and select "Sheet"
 * 3. Create sheets with headers as specified below
 * 4. Share the sheet with the service account (if using service account)
 * 5. Copy this code into Google Apps Script (Extensions > Apps Script)
 * 6. Deploy as Web App (New Deployment > Web App)
 * 7. Copy the deployment URL and paste it in api.js (API_CONFIG.BASE_URL)
 */

// Configuration
const SPREADSHEET_ID = "YOUR_SPREADSHEET_ID"; // Replace with your Google Sheet ID
const PRODUCTS_SHEET = "Products"; // Sheet name for products
const ORDERS_SHEET = "Orders"; // Sheet name for orders

// Column headers
const PRODUCT_COLUMNS = [
  "ID",
  "Product Name",
  "Category",
  "Price",
  "Image URL",
  "Description",
  "Stock",
  "Featured",
];
const ORDER_COLUMNS = [
  "Order ID",
  "Date",
  "Customer Name",
  "Mobile",
  "Address",
  "Product",
  "Quantity",
  "Price",
  "Total",
  "Note",
  "Status",
];

/**
 * Main handler for all requests
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;

    switch (action) {
      case "submitOrder":
        return submitOrder(data.data);
      case "updateOrderStatus":
        return updateOrderStatus(data.data);
      default:
        return createErrorResponse("Unknown action");
    }
  } catch (error) {
    Logger.log("Error: " + error);
    return createErrorResponse(error.toString());
  }
}

/**
 * Handler for GET requests
 */
function doGet(e) {
  try {
    const action = e.parameter.action;

    switch (action) {
      case "getProducts":
        return getProducts();
      case "getOrders":
      case "getOrderList":
      case "getOrdersList":
        return getOrders();
      default:
        return createErrorResponse("Unknown action");
    }
  } catch (error) {
    Logger.log("Error: " + error);
    return createErrorResponse(error.toString());
  }
}

/**
 * Get all products from Google Sheet
 */
function getProducts() {
  try {
    const sheet =
      SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(PRODUCTS_SHEET);
    if (!sheet) {
      return createErrorResponse("Products sheet not found");
    }

    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const products = [];

    // Convert rows to objects
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const product = {};
      headers.forEach((header, index) => {
        product[header] = row[index];
      });
      // Skip empty rows
      if (product["ID"]) {
        products.push(product);
      }
    }

    return createSuccessResponse({
      success: true,
      products: products,
      count: products.length,
    });
  } catch (error) {
    Logger.log("Get Products Error: " + error);
    return createErrorResponse("Failed to fetch products: " + error.toString());
  }
}

/**
 * Get all orders from Google Sheet
 */
function getOrders() {
  try {
    const sheet =
      SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ORDERS_SHEET);
    if (!sheet) {
      return createErrorResponse("Orders sheet not found");
    }

    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const orders = [];

    // Convert rows to objects
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const order = {};
      headers.forEach((header, index) => {
        order[header] = row[index];
      });
      // Skip empty rows
      if (order["Order ID"]) {
        // Map sheet column names to API field names for compatibility
        orders.push({
          orderId: order["Order ID"],
          timestamp: order["Date"],
          customerName: order["Customer Name"],
          customerPhone: order["Mobile"],
          customerAddress: order["Address"],
          productName: order["Product"],
          quantity: order["Quantity"],
          productPrice: order["Price"],
          totalPrice: order["Total"],
          note: order["Note"],
          status: order["Status"] || "pending",
        });
      }
    }

    return createSuccessResponse({
      success: true,
      orders: orders,
      count: orders.length,
    });
  } catch (error) {
    Logger.log("Get Orders Error: " + error);
    return createErrorResponse("Failed to fetch orders: " + error.toString());
  }
}

/**
 * Submit order to Google Sheet
 */
function getOrdersList() {
  return getOrders();
}

function submitOrder(orderData) {
  try {
    const sheet =
      SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ORDERS_SHEET);
    if (!sheet) {
      return createErrorResponse("Orders sheet not found");
    }

    // Prepare row data - must match ORDER_COLUMNS order
    const rowData = [
      orderData.orderId,
      formatDate(new Date()),
      orderData.customerName,
      orderData.customerPhone,
      orderData.customerAddress,
      orderData.productName,
      orderData.quantity,
      orderData.productPrice,
      orderData.totalPrice,
      orderData.orderNotes,
      orderData.status || "pending", // Default status is "pending"
    ];

    // Append to sheet
    sheet.appendRow(rowData);

    return createSuccessResponse({
      success: true,
      orderId: orderData.orderId,
      message: "Order submitted successfully",
    });
  } catch (error) {
    Logger.log("Submit Order Error: " + error);
    return createErrorResponse("Failed to submit order: " + error.toString());
  }
}

/**
 * Update order status in Google Sheet
 */
function updateOrderStatus(data) {
  try {
    const sheet =
      SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ORDERS_SHEET);
    if (!sheet) {
      return createErrorResponse("Orders sheet not found");
    }

    const orderId = data.orderId;
    const newStatus = data.status;

    if (!orderId || !newStatus) {
      return createErrorResponse("Order ID and status are required");
    }

    // Get all data
    const range = sheet.getDataRange();
    const values = range.getValues();

    // Find the row with matching Order ID (Order ID is in column A, index 0)
    let rowIndex = -1;
    for (let i = 1; i < values.length; i++) {
      if (values[i][0] === orderId) {
        rowIndex = i;
        break;
      }
    }

    if (rowIndex === -1) {
      return createErrorResponse("Order not found");
    }

    // Update the Status column (column K, index 10)
    const statusColumnIndex = 11; // Status is the 11th column (0-indexed = 10)
    sheet.getRange(rowIndex + 1, statusColumnIndex).setValue(newStatus);

    return createSuccessResponse({
      success: true,
      orderId: orderId,
      message: "Order status updated successfully",
    });
  } catch (error) {
    Logger.log("Update Order Status Error: " + error);
    return createErrorResponse(
      "Failed to update order status: " + error.toString(),
    );
  }
}

/**
 * Initialize sheets with headers (call this once manually if needed)
 */
function initializeSheets() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

    // Create/Initialize Products Sheet
    let productsSheet = ss.getSheetByName(PRODUCTS_SHEET);
    if (!productsSheet) {
      productsSheet = ss.insertSheet(PRODUCTS_SHEET);
      productsSheet.appendRow(PRODUCT_COLUMNS);

      // Add sample data
      productsSheet.appendRow([
        "1",
        "Premium Cement",
        "Building Materials",
        "15.99",
        "https://via.placeholder.com/300x300?text=Cement",
        "High quality cement for construction",
        "100",
        "TRUE",
      ]);

      productsSheet.appendRow([
        "2",
        "Steel Rods",
        "Hardware",
        "8.50",
        "https://via.placeholder.com/300x300?text=Steel+Rods",
        "Durable steel rods for reinforcement",
        "50",
        "FALSE",
      ]);
    }

    // Create/Initialize Orders Sheet
    let ordersSheet = ss.getSheetByName(ORDERS_SHEET);
    if (!ordersSheet) {
      ordersSheet = ss.insertSheet(ORDERS_SHEET);
      ordersSheet.appendRow(ORDER_COLUMNS);
    }

    Logger.log("Sheets initialized successfully");
    return "Sheets initialized";
  } catch (error) {
    Logger.log("Init Error: " + error);
    return "Error: " + error;
  }
}

/**
 * Format date to readable format
 */
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * Create success response
 */
function createSuccessResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

/**
 * Create error response
 */
function createErrorResponse(error) {
  return ContentService.createTextOutput(
    JSON.stringify({
      success: false,
      error: error,
    }),
  ).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Test function to check if everything is working
 */
function testAPI() {
  Logger.log("Testing API...");

  try {
    // Test getProducts
    const productsResult = getProducts();
    Logger.log("Products Result: " + productsResult);

    // Test order submission (simulated)
    const testOrder = {
      orderId: "TEST-" + new Date().getTime(),
      customerName: "Test User",
      customerPhone: "1234567890",
      customerAddress: "Test Address",
      productName: "Test Product",
      productPrice: 99.99,
      quantity: 1,
      totalPrice: 99.99,
      orderNotes: "Test order",
    };

    Logger.log("Test completed successfully");
  } catch (error) {
    Logger.log("Test Error: " + error);
  }
}
