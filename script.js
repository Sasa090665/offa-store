/* =================================
   OFFA STORE - FULL JAVASCRIPT
   SUPABASE + CART + WHATSAPP
================================= */


// =================================
// SUPABASE CONNECTION
// =================================

const SUPABASE_URL =
    "https://mzermafrnmmetbmlmmul.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_Re8bRSj8qB9cSaD0XGB_8Q_5bJdg3qw";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


// =================================
// WHATSAPP SETTINGS
// =================================

const WHATSAPP_NUMBER = "201124419548";


// =================================
// PRODUCTS AND CART
// =================================

let products = [];
let cart = [];

let activeCategory = "all";


// =================================
// ELEMENTS
// =================================

const productsGrid =
    document.getElementById("productsGrid");

const searchInput =
    document.getElementById("searchInput");

const searchBtn =
    document.getElementById("searchBtn");

const categoryButtons =
    document.querySelectorAll(".category-btn");

const cartBtn =
    document.getElementById("cartBtn");

const cartOverlay =
    document.getElementById("cartOverlay");

const closeCart =
    document.getElementById("closeCart");

const cartItems =
    document.getElementById("cartItems");

const cartCount =
    document.getElementById("cartCount");

const cartTotal =
    document.getElementById("cartTotal");

const checkoutBtn =
    document.getElementById("checkoutBtn");

const orderForm =
    document.getElementById("orderForm");

const cancelOrderBtn =
    document.getElementById("cancelOrderBtn");


// =================================
// LOAD PRODUCTS FROM SUPABASE
// =================================

async function loadProducts() {

    productsGrid.innerHTML =
        "<p>جاري تحميل المنتجات...</p>";

    const { data, error } = await supabaseClient
        .from("products")
        .select("*")
        .eq("active", true)
        .order("created_at", { ascending: false });

    if (error) {

        console.error(error);

        productsGrid.innerHTML = `
            <div class="no-products">
                <h3>حصلت مشكلة في تحميل المنتجات</h3>
                <p>تأكد من اتصال الإنترنت وحاول تاني.</p>
            </div>
        `;

        return;
    }

    products = data.map(product => ({

        id: product.id,

        name: product.name,

        image: product.image_url,

        category: product.category || "عام",

        price: product.price === null
            ? null
            : Number(product.price),

        description: product.description || ""

    }));

    filterProducts();

}


// =================================
// DISPLAY PRODUCTS
// =================================

function displayProducts(items) {

    productsGrid.innerHTML = "";

    if (items.length === 0) {

        productsGrid.innerHTML = `
            <div class="no-products">
                <h3>مفيش منتجات مطابقة</h3>
                <p>جرب تبحث باسم تاني</p>
            </div>
        `;

        return;
    }

    items.forEach(product => {

        const card = document.createElement("div");

        card.className = "product-card";

        const imageContainer =
            document.createElement("div");

        imageContainer.className = "product-image";

        if (product.image) {

            const img = document.createElement("img");

            img.src = product.image;

            img.alt = product.name;

            img.loading = "lazy";

            img.onerror = () => {

                img.style.display = "none";

                const message =
                    document.createElement("p");

                message.textContent = "الصورة غير موجودة";

                imageContainer.appendChild(message);

            };

            imageContainer.appendChild(img);

        } else {

            const message =
                document.createElement("p");

            message.textContent = "لا توجد صورة";

            imageContainer.appendChild(message);

        }

        const badge = document.createElement("span");

        badge.className = "product-badge";

        badge.textContent = "OFFA";

        imageContainer.appendChild(badge);


        const info = document.createElement("div");

        info.className = "product-info";


        const name = document.createElement("h3");

        name.textContent = product.name;


        const description =
            document.createElement("p");

        description.textContent =
            product.description ||
            "منتج مميز من OFFA STORE";


        const price =
            document.createElement("div");

        price.className = "product-price";

        price.textContent = product.price === null
            ? "السعر عند الطلب"
            : product.price + " ج.م";


        const button =
            document.createElement("button");

        button.className = "add-cart-btn";

        button.textContent = "إضافة إلى السلة +";

        button.addEventListener("click", () => {

            addToCart(product.id);

        });


        info.appendChild(name);

        info.appendChild(description);

        info.appendChild(price);

        info.appendChild(button);


        card.appendChild(imageContainer);

        card.appendChild(info);


        productsGrid.appendChild(card);

    });

}


// =================================
// SEARCH AND FILTER
// =================================

function filterProducts() {

    const searchValue =
        searchInput.value.trim().toLowerCase();

    const filtered = products.filter(product => {

        const matchesName =
            product.name.toLowerCase().includes(searchValue);

        const matchesCategory =
            activeCategory === "all" ||
            product.category === activeCategory;

        return matchesName && matchesCategory;

    });

    displayProducts(filtered);

}


searchBtn.addEventListener("click", filterProducts);

searchInput.addEventListener("input", filterProducts);


// =================================
// CATEGORY BUTTONS
// =================================

categoryButtons.forEach(button => {

    button.addEventListener("click", () => {

        categoryButtons.forEach(btn => {

            btn.classList.remove("active");

        });

        button.classList.add("active");

        activeCategory = button.dataset.category;

        filterProducts();

    });

});


// =================================
// ADD TO CART
// =================================

function addToCart(productId) {

    const product = products.find(
        p => p.id === productId
    );

    if (!product) return;

    const existingProduct = cart.find(
        item => item.id === productId
    );

    if (existingProduct) {

        existingProduct.quantity++;

    } else {

        cart.push({

            ...product,

            quantity: 1

        });

    }

    updateCart();

    cartOverlay.classList.add("active");

}


// =================================
// REMOVE FROM CART
// =================================

function removeFromCart(productId) {

    cart = cart.filter(
        item => item.id !== productId
    );

    updateCart();

}


// =================================
// CHANGE QUANTITY
// =================================

function changeQuantity(productId, amount) {

    const product = cart.find(
        item => item.id === productId
    );

    if (!product) return;

    product.quantity += amount;

    if (product.quantity <= 0) {

        removeFromCart(productId);

    } else {

        updateCart();

    }

}


// =================================
// UPDATE CART
// =================================

function updateCart() {

    cartItems.innerHTML = "";

    let total = 0;

    let count = 0;


    if (cart.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-cart";

        empty.textContent = "السلة فارغة حالياً";

        cartItems.appendChild(empty);

    }


    cart.forEach(item => {

        count += item.quantity;

        if (item.price !== null) {

            total += item.price * item.quantity;

        }


        const itemElement =
            document.createElement("div");

        itemElement.className = "cart-item";


        const info = document.createElement("div");

        info.className = "cart-item-info";


        const name = document.createElement("h4");

        name.textContent = item.name;


        const price = document.createElement("p");

        price.textContent = item.price === null
            ? "السعر عند الطلب"
            : item.price + " ج.م";


        const controls =
            document.createElement("div");

        controls.className = "quantity-controls";


        const minus = document.createElement("button");

        minus.textContent = "-";

        minus.addEventListener("click", () => {

            changeQuantity(item.id, -1);

        });


        const quantity = document.createElement("span");

        quantity.textContent = item.quantity;


        const plus = document.createElement("button");

        plus.textContent = "+";

        plus.addEventListener("click", () => {

            changeQuantity(item.id, 1);

        });


        controls.appendChild(minus);

        controls.appendChild(quantity);

        controls.appendChild(plus);


        info.appendChild(name);

        info.appendChild(price);

        info.appendChild(controls);


        const remove = document.createElement("button");

        remove.className = "remove-item";

        remove.textContent = "✕";

        remove.addEventListener("click", () => {

            removeFromCart(item.id);

        });


        itemElement.appendChild(info);

        itemElement.appendChild(remove);

        cartItems.appendChild(itemElement);

    });


    cartCount.textContent = count;


    const hasUnknownPrice = cart.some(
        item => item.price === null
    );


    cartTotal.textContent = hasUnknownPrice
        ? "يحدد عند الطلب"
        : total + " ج.م";

}


// =================================
// OPEN CART
// =================================

cartBtn.addEventListener("click", () => {

    cartOverlay.classList.add("active");

});


// =================================
// CLOSE CART
// =================================

closeCart.addEventListener("click", () => {

    cartOverlay.classList.remove("active");

});


// =================================
// CLOSE WHEN CLICKING OUTSIDE
// =================================

cartOverlay.addEventListener("click", event => {

    if (event.target === cartOverlay) {

        cartOverlay.classList.remove("active");

    }

});


// =================================
// OPEN CUSTOMER FORM
// =================================

checkoutBtn.addEventListener("click", () => {

    if (cart.length === 0) {

        alert("السلة فارغة! أضف بعض المنتجات أولاً.");

        return;

    }

    orderForm.hidden = false;

    checkoutBtn.hidden = true;

});


// =================================
// BACK TO CART
// =================================

cancelOrderBtn.addEventListener("click", () => {

    orderForm.hidden = true;

    checkoutBtn.hidden = false;

});


// =================================
// WHATSAPP CHECKOUT
// =================================

orderForm.addEventListener("submit", event => {

    event.preventDefault();


    if (cart.length === 0) {

        alert("السلة فارغة!");

        return;

    }


    const customerName =
        document.getElementById("orderName")
            .value.trim();

    const customerPhone =
        document.getElementById("orderPhone")
            .value.trim();

    const customerAddress =
        document.getElementById("orderAddress")
            .value.trim();


    if (!customerName || !customerPhone || !customerAddress) {

        alert("من فضلك أكمل جميع البيانات.");

        return;

    }


    // ORDER DETAILS

    const orderDetails = cart.map((item, index) => {

        const itemPrice = item.price === null
            ? "يحدد عند الطلب"
            : item.price + " جنيه";

        const itemTotal = item.price === null
            ? "يحدد عند الطلب"
            : (item.price * item.quantity) + " جنيه";


        return `
${index + 1}- ${item.name}
الكمية: ${item.quantity}
سعر القطعة: ${itemPrice}
الإجمالي: ${itemTotal}
`;

    }).join("\n");


    // CALCULATE TOTAL

    const total = cart.reduce((sum, item) => {

        if (item.price === null) return sum;

        return sum + (item.price * item.quantity);

    }, 0);


    const hasUnknownPrice = cart.some(
        item => item.price === null
    );


    const finalTotal = hasUnknownPrice
        ? "يحدد بعد تأكيد الأسعار"
        : total + " جنيه";


    // CREATE MESSAGE

    const message = `
🛍️ طلب جديد من OFFA STORE

👤 بيانات العميل:

الاسم: ${customerName}
رقم الموبايل: ${customerPhone}
العنوان: ${customerAddress}

📦 تفاصيل الطلب:

${orderDetails}

💰 الإجمالي: ${finalTotal}

شكراً لاختيارك OFFA STORE ❤️
`;


    // OPEN WHATSAPP

    const whatsappURL =
        "https://wa.me/" +
        WHATSAPP_NUMBER +
        "?text=" +
        encodeURIComponent(message);


    window.location.href = whatsappURL;

});


// =================================
// INITIALIZE WEBSITE
// =================================

updateCart();

loadProducts();