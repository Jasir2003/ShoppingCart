// =========================================================
// Global Constants and Utility Functions (UNCHANGED)
// =========================================================

const CART_COOKIE_NAME = "cartItems";
const USER_COOKIE_NAME = "userName";

function setCookie(cname, cvalue) {
    let myCookie = cname + "=" + cvalue;
    let d = new Date();
    // This sets the expiration for 2 minutes for ALL cookies
    d.setMinutes(d.getMinutes() + 2);
    document.cookie = myCookie + ";expires=" + d.toUTCString() + ";path=/";
}

function getCookie(cname) {
    let myCookie = cname + "=";
    let allCookies = decodeURIComponent(document.cookie);
    let cookieArray = allCookies.split(";");

    for (let k = 0; k < cookieArray.length; k++) {
        let cookie = cookieArray[k].trim();
        if (cookie.startsWith(myCookie)) {
            let cvalue = cookie.substring(myCookie.length);
            return cvalue === "" ? "" : cvalue;
        }
    }
    return "";
}

// =========================================================
// Cart Rendering and Actions (for Top-Right Cart Display)
// =========================================================

function getCartItemHTML(product_id, product_name, price, quantity) {
    // UNCHANGED: Price is calculated as (price * 1) to prevent subtotal change
    return `
        <div id="${product_id}">
            <label>Product Name:</label><span style="margin-left:20px;">${product_name}</span><br>
            <label>Quantity:</label>
            <input style="margin-left:10px;text-align:center;" type="number" id="i${product_id}" value="${quantity}" min="1" onchange="populateQuantity(${product_id}, this.value)"><br>
            <label>Price:</label><span style="margin-left:90px;">₹${(price * 1).toLocaleString('en-IN')}</span><br>
            <hr>
            <button class="badge badge-pill badge-danger" style="padding:10px;" onclick="removeItem(${product_id})">
                <i class="bi bi-trash3-fill"></i>
            </button>
        </div>`;
}

function renderCartView() {
    const cartContainer = document.getElementById('cartContainer');
    let cartJson = getCookie(CART_COOKIE_NAME);
    let cart = cartJson ? JSON.parse(cartJson) : [];
    const userName = getCookie(USER_COOKIE_NAME) || "Guest";

    if (cart.length === 0) {
        if (cartContainer) {
            cartContainer.style.display = 'none';
            cartContainer.innerHTML = '';
        }
        return;
    }
    
    let allItemsHTML = "";
    cart.forEach(product => {
        allItemsHTML += getCartItemHTML(product.product_id, product.product_name, product.price, product.quantity);
    });

    const finalCartHTML = `
        <h2>Welcome, ${userName}</h2>
        <div id="flexContainer">
            ${allItemsHTML}
        </div>
        <div id="buttons">
            <button class="btn btn-danger" onclick="clearCart()" style="float:left;margin:auto auto auto 10px;">Clear Cart</button>
            <button class="btn btn-success" style="float:right;margin:auto 10px auto auto;" onclick="checkOut()">Check-Out</button>
        </div>`;

    cartContainer.innerHTML = finalCartHTML;
    cartContainer.style.display = 'block'; 
}

function removeItem(product_id) {
    let cartJson = getCookie(CART_COOKIE_NAME);
    let cart = cartJson ? JSON.parse(cartJson) : [];
    cart = cart.filter(item => item.product_id !== product_id);
    setCookie(CART_COOKIE_NAME, JSON.stringify(cart));
    renderCartView();
}

function clearCart() {
    setCookie(CART_COOKIE_NAME, "[]");
    renderCartView(); 
}

// ---------------------------------------------------------
// *** CHECKOUT MODAL LOGIC ***
// ---------------------------------------------------------

/**
 * Creates and displays the checkout receipt as a fixed overlay modal.
 */
function checkOut() {
    // 1. Check cart status
    let cartJson = getCookie(CART_COOKIE_NAME);
    let cart = cartJson ? JSON.parse(cartJson) : [];
    const userName = getCookie(USER_COOKIE_NAME) || "Guest";

    if (cart.length === 0) {
        alert("Your cart is empty. Cannot check out.");
        return;
    }

    // Define New Style Con"; 
    // // Black border color
    const PRIMARY_COLOR = "#000000";
    const TABLE_COLOR = "#f8f8f8"; // Light Gray Background for the table
    const HEADER_BG = "#343a40"; // Dark header background
    const TOTAL_BG = "#d4edda"; // Success green background for Grand Total

    // Styles for 1px solid black border on all <th> and <td> elements
    const TH_STYLE = `text-align: center; padding: 10px 15px; border: 1px solid ${PRIMARY_COLOR}; background-color: ${HEADER_BG}; color: white;`;
    const TD_STYLE = `text-align: right; padding: 10px 15px; border: 1px solid ${PRIMARY_COLOR};`;

    // 2. Calculate Totals and Build Table Rows
    let grandTotal = 0;
    let tableRows = '';
    const currencyFormatter = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
    
    cart.forEach(product => {
        const itemTotal = product.price * product.quantity;
        grandTotal += itemTotal;
        
        // Use imgsrc if available, otherwise a placeholder
        const imageElement = product.imgsrc 
            ? `<img src="${product.imgsrc}" alt="${product.product_name}" style="width: 40px; height: 40px; margin-right: 8px; object-fit: cover; border: 1px solid ${PRIMARY_COLOR};">`
            : `<i class="bi bi-cart" style="margin-right: 8px; font-size: 1.2em; color: ${PRIMARY_COLOR};"></i>`;

        // The first <td> (Product) needs special alignment
        const productTdStyle = `display: flex; align-items: center; padding: 10px 15px;  text-align: left; background-color: white;`;

        tableRows += `
            <tr style="height: 60px; background-color: white;">
                <td style="${productTdStyle}">
                    ${imageElement}
                    <span style="font-size: 1.1em;">${product.product_name}</span>
                </td>
                <td style="text-align: center; font-size: 1.1em; ${TD_STYLE} background-color: white;">${product.quantity}</td>
                <td style="font-size: 1.1em; ${TD_STYLE} background-color: white;">${currencyFormatter.format(product.price)}</td>
                <td style="font-weight: bold; font-size: 1.1em; ${TD_STYLE} background-color: white;">${currencyFormatter.format(itemTotal)}</td>
            </tr>
        `;
    });

    // 3. Construct the full HTML receipt table (Modal Content)
    const modalContentHTML = `
        <div id="receiptContent" style="width: 100%; max-width: 500px; padding: 20px; border: 3px solid ${PRIMARY_COLOR}; background-color: #643131ff; box-shadow: 0 8px 30px rgba(0,0,0,0.8); border-radius: 5px; overflow-y: auto;">
            <h2 style="text-align: center; border-bottom: 3px solid ${PRIMARY_COLOR}; padding-bottom: 10px; color: ${PRIMARY_COLOR}; font-size: 1.6em;">Final bill</h2>
            
            <table style="width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 1em; border: 0.5px solid ${PRIMARY_COLOR}; background-color: ${TABLE_COLOR};">
                <thead>
                    <tr>
                        <th style="width: 45%; ${TH_STYLE} text-align: left;">Product </th>
                        <th style="width: 10%; ${TH_STYLE}">Qty</th>
                        <th style="width: 25%; ${TH_STYLE}">Price</th>
                        <th style="width: 20%; ${TH_STYLE}">Total </th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows}
                    <tr>
                        <td colspan="3" style="text-align: right; font-weight: bold; padding: 15px 15px; border: 1px solid ${PRIMARY_COLOR}; font-size: 1.1em; color: ${PRIMARY_COLOR}; background-color: ${TABLE_COLOR};">GRAND TOTAL:</td>
                        <td style="text-align: right; font-weight: bold; background-color: ${TOTAL_BG}; color: #155724; padding: 15px 15px; border: 1px solid ${PRIMARY_COLOR}; font-size: 1.1em;">
                            ${currencyFormatter.format(grandTotal)}
                        </td>
                    </tr>
                </tbody>
            </table>
            
            <div style="margin-top: 20px; display: flex; justify-content: flex-end; gap: 10px; padding: 0;">
                <button class="btn btn-secondary" onclick="cancelCheckoutModal()" style="padding: 10px 20px; font-size: 0.8em; width: 40%;">
                    Back
                </button>
                
                <button class="btn btn-success" style="padding: 10px 20px; font-size: 0.8em; width: 40%;" onclick="proceedToPayment(${grandTotal})">
                    Proceed to Pay
                </button>
            </div>
            </div>
    `;
    
    // 4. Create and Style the Modal Container (Overlay)
    let modal = document.createElement('div');
    modal.id = 'checkoutModal';
    modal.style.cssText = `
        position: fixed;
        top: 0; 
        left: 0;
        z-index: 9999; 
        display: flex;
        justify-content: center;
        align-items: flex-start; 
        overflow-y: auto;
        /* Positioning the modal content area */
        max-width: 600px;
        max-height: 320px;
        margin: 0 auto; 
        left: 50%;
        transform: translateX(-50%);
    `;
    
    modal.innerHTML = modalContentHTML;

    // 5. Append to body
    document.body.appendChild(modal);
}

/**
 * Removes the checkout modal and payment modal (used for 'Back' button).
 */
function cancelCheckoutModal() {
    const modal = document.getElementById('checkoutModal');
    if (modal) {
        modal.remove();
    }
    // Also remove payment modal if it exists
    cancelPaymentModal();
}

/**
 * NEW: Initiates the payment process. The checkout modal (receipt) is now left open.
 */
function proceedToPayment(grandTotal) {
    // 1. DO NOT remove the checkout modal.
    
    // 2. Render the payment form below it.
    renderProceedToPayment(grandTotal);
}

/**
 * NEW: Renders the payment form div below the checkout page in light blue.
 */
function renderProceedToPayment(grandTotal) {
    // Check if the payment modal already exists to prevent duplicates
    if (document.getElementById('paymentModal')) {
        return;
    }

    const PRIMARY_COLOR = "#000000";
    const LIGHT_BLUE = "#ADD8E6"; // Light Blue background
    const TEXT_COLOR = PRIMARY_COLOR; // Black text for contrast
    const currencyFormatter = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
    
    

    const paymentHTML = `
        <div id="paymentContent" style="width: 430px; max-width: 600px; height: 340px; padding: 10px; border: 2px solid ${PRIMARY_COLOR}; background-color: ${LIGHT_BLUE}; box-shadow: 0 8px 30px rgba(0,0,0,0.8); border-radius: 5px; color: ${TEXT_COLOR}; display: flex; flex-direction: column; justify-content: space-between;">
            
            <div style="display: flex; gap: 10px; justify-content: center; align-items: center; border-bottom: 1px solid ${PRIMARY_COLOR}; padding-bottom: 10px;">
                <img src="../images/card1.avif" alt="Card 1" style="width: 50px; height: 32px; object-fit: contain; ">
                <img src="../images/card2.jpeg" alt="Card 2" style="width: 50px; height: 32px; object-fit: contain; ">
                <img src="../images/card3.png" alt="Card 3" style="width: 50px; height: 32px; object-fit: contain; ">
                <img src="../images/card4.jpeg" alt="Card 4" style="width: 50px; height: 32px; object-fit: contain; ">
            </div>

            <div style="text-align: center; font-size: 1em;  margin-top: 10px;">
                AMOUNT PAYABLE: <span style="color: red;">${currencyFormatter.format(grandTotal)}</span>
            </div>

            <div style="margin-top: 10px;">
                <label for="cardNumber" style="display: block; margin-bottom: 5px; ">CARD NUMBER:</label>
                <div style="display: flex; gap: 2px; align-items: center;">
                    <input type="text" maxlength="10" style="width: 50px; text-align: center; height: 35px; border: 1px solid ${PRIMARY_COLOR};">
                    <span style="font-size: 1.5em; color: ${TEXT_COLOR};">-</span>
                    <input type="text" maxlength="10" style="width: 50px; text-align: center; height: 35px; border: 1px solid ${PRIMARY_COLOR};">
                    <span style="font-size: 1.5em; color: ${TEXT_COLOR};">-</span>
                    <input type="text" maxlength="10" style="width: 50px; text-align: center; height: 35px; border: 1px solid ${PRIMARY_COLOR};">
                    <span style="font-size: 1.5em; color: ${TEXT_COLOR};">-</span>
                    <input type="text" maxlength="10" style="width: 50px; text-align: center; height: 35px; border: 1px solid ${PRIMARY_COLOR};">
                </div>
            </div>

            <div style="margin-top: 8px;">
                <label for="validThrough" style="display: block; margin-bottom: 5px; ">VALID THROUGH (MM/YY):</label>
                <div style="display: flex; align-items: center;">
                    <input type="text" maxlength="2" placeholder="MM" style="width: 40px; text-align: center; height: 35px; border: 1px solid ${PRIMARY_COLOR};">
                    <span style="font-size: 1.5em; margin: 0 5px; color: ${TEXT_COLOR};">/</span>
                    <input type="text" maxlength="2" placeholder="YY" style="width: 40px; text-align: center; height: 35px; border: 1px solid ${PRIMARY_COLOR};">
                </div>
            </div>

            <div style="display: flex; justify-content: flex-end; margin-top: 5px;">
                <button class="btn btn-warning" onclick="confirmPayment()" style="padding: 10px 20px; font-size: 0.8em; font-weight: bold;">
                    CONFIRM
                </button>
            </div>
        </div>
    `;

    // Create and Style the Payment Modal Container (Overlay)
    let paymentModal = document.createElement('div');
    paymentModal.id = 'paymentModal';
    // Key change: Adjusted 'top' to 400px to position it below the checkout modal.
    paymentModal.style.cssText = `
        position: fixed;
        top: 320px; /* Positioned below the checkout page (max-height: 350px) */
        

        left: 0;
        z-index: 9999; 
        display: flex;
        justify-content: center;
        align-items: flex-start; 
        overflow-y: auto;
        /* Positioning the modal content area */
       
        margin: 0 auto; 
        left: 50%;
        transform: translateX(-50%);
    `;
    
    paymentModal.innerHTML = paymentHTML;

    // Append to body
    document.body.appendChild(paymentModal);
}

/**
 * NEW: Removes the payment modal.
 */
function cancelPaymentModal() {
    const modal = document.getElementById('paymentModal');
    if (modal) {
        modal.remove();
    }
}

/**
 * Final payment confirmation.
 */
function confirmPayment() {
    alert("Payment successful! Your order is being processed.");
    // Remove the payment modal AND the checkout modal
    cancelPaymentModal(); 
    cancelCheckoutModal();
    clearCart(); 
}

// ---------------------------------------------------------
// End of Modified Checkout Logic
// ---------------------------------------------------------


function populateQuantity(product_id, newQuantity) {
    let quantity = parseInt(newQuantity);
    
    // If quantity is invalid or zero, remove the item
    if (quantity <= 0 || isNaN(quantity)) {
        removeItem(product_id);
        return;
    }
    
    let cartJson = getCookie(CART_COOKIE_NAME);
    let cart = cartJson ? JSON.parse(cartJson) : [];
    let item = cart.find(item => item.product_id === product_id);

    if (item) {
        // Quantity is correctly updated in the data (cookie)
        item.quantity = quantity;
        setCookie(CART_COOKIE_NAME, JSON.stringify(cart));
        // renderCartView is called, which rebuilds the HTML using the modified getCartItemHTML
        renderCartView();
    }
}

// =========================================================
// Core Add-to-Cart Logic (Saves imgsrc)
// =========================================================

function addToCart(product_id, product_name, imgsrc, price) {
    let userName = getCookie(USER_COOKIE_NAME);
    let nameEntered = true; 

    // 1. Check for Username and Prompt
    if (!userName) {
        let enteredName = prompt("Please enter your username to proceed with 'Add to Cart':");
        
        if (enteredName && enteredName.trim() !== "") {
            userName = enteredName.trim();
            setCookie(USER_COOKIE_NAME, userName); 
        } else {
            alert("Error: No username entered. Please enter a username to save cart items.");
            nameEntered = false;
        }
    }
    
    // Only proceed to add the item if a username was successfully provided or already existed.
    if (nameEntered) {
        // 2. Add item to cart logic
        let cartJson = getCookie(CART_COOKIE_NAME);
        let cart = cartJson ? JSON.parse(cartJson) : [];
        
        const escapedName = product_name.replace(/'/g, "\\'"); 

        let existingItem = cart.find(item => item.product_id === product_id);

        // LOGIC: Add only if new, prevent incrementing if existing
        if (existingItem) {
            // If the item exists, do nothing. Subsequent clicks are ignored.
            return; 
        } else {
            // If the item is new, add it with a quantity of 1.
            cart.push({
                product_id: product_id,
                product_name: escapedName,
                price: price,
                quantity: 1,
                // Save imgsrc to cart cookie data
                imgsrc: imgsrc 
            });
        }

        // 3. Save and Render
        setCookie(CART_COOKIE_NAME, JSON.stringify(cart));
        renderCartView();
    }
}

// =========================================================
// Product Display Functions (Unchanged)
// =========================================================

function displayProduct(product) {
    // Escaping single quotes in product name for the onclick function
    const escapedName = product.product_name.replace(/'/g, "\\'");
    
    return `<div id="p${product.product_id}" class="product-card-grid">
    <h2>${product.product_name}</h2>
    <img src="${product.imgsrc}">
    <br>
    <HR style="margin-bottom:10px;">
    <span>₹${product.price}</span><button class="float-right btn btn-info" onclick="addToCart(${product.product_id},'${escapedName}','${product.imgsrc}',${product.price})">Add-to-cart</button></div>`
}


function displayItems(filter_id) {
    document.querySelector(".carousel-control-prev").style.display = "none";
    document.querySelector(".carousel-control-next").style.display = "none";
    
    const mainProductContainer = document.querySelectorAll(".myRow")[0];
    
    mainProductContainer.classList.add("product-grid-active");
    mainProductContainer.innerHTML = ''; 
    
    fetch("../datajson/project.json").then((response) =>
        response.json()
    ).then((myObject) => {
        for (let k in myObject) {
            if (myObject[k].filter_id === filter_id) {
                let arr = myObject[k].products;
                
                let productHTML = "";
                for (let j in arr) {
                    productHTML += displayProduct(arr[j]);
                }
                
                mainProductContainer.innerHTML = productHTML;
                
                // Applying original inline styles
                mainProductContainer.style.height = "630px";
                mainProductContainer.style.padding = "10px";
                mainProductContainer.style.paddingTop = "0px";

                
                let myBlocks = document.querySelectorAll(".myRow > div");
                
                for (let i = 0; i < myBlocks.length; i++) {
                    if (myBlocks[i].id && myBlocks[i].id.startsWith("p")) {
                        myBlocks[i].style.width = "300px"
                        myBlocks[i].style.height = "300px"
                        myBlocks[i].style.textAlign = "center"
                        myBlocks[i].style.borderRadius = "3%"
                        myBlocks[i].style.border = "2px solid black"
                        myBlocks[i].style.marginTop = "10px"
                        myBlocks[i].style.backgroundColor = "white"
                    }
                }
                
                let myImages = document.querySelectorAll(".myRow img")
                
                for (let m = 0; m < myImages.length; m++) {
                    myImages[m].style.width = "180px"
                    myImages[m].style.height = "180px"
                    myImages[m].style.objectFit = "cover"
                }
                
                let mySpan = document.querySelectorAll(".myRow span")
                
                for (let n = 0; n < mySpan.length; n++) {
                    mySpan[n].style.float = "left"
                    mySpan[n].style.color = "red"
                    mySpan[n].style.margin = "6px auto auto 10px"
                }
                
                let myCartButton = document.querySelectorAll(".myRow button")
                
                for (let j = 0; j < myCartButton.length; j++) {
                    myCartButton[j].style.borderRadius = "20px"
                    myCartButton[j].style.margin = "auto 10px auto auto"
                }
                
                return;
            }
        }
    });
}

// =========================================================
// Initializer (UNCHANGED)
// =========================================================

// Render the cart when the page first loads
document.addEventListener('DOMContentLoaded', renderCartView);