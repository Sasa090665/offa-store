// ======================================
// OFFA STORE - ADMIN DASHBOARD
// ======================================

// 1. Supabase connection

const SUPABASE_URL = "https://mzermafrnmmetbmlmmul.supabase.co";

const SUPABASE_KEY = "sb_publishable_Re8bRSj8qB9cSaD0XGB_8Q_5bJdg3qw";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// 2. HTML Elements

const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

const logoutBtn = document.getElementById("logoutBtn");
const addProductBtn = document.getElementById("addProductBtn");

const productFormContainer = document.getElementById("productFormContainer");
const productForm = document.getElementById("productForm");

const productId = document.getElementById("productId");
const productName = document.getElementById("productName");
const productPrice = document.getElementById("productPrice");
const productDescription = document.getElementById("productDescription");
const productCategory = document.getElementById("productCategory");
const productImage = document.getElementById("productImage");

const imagePreview = document.getElementById("imagePreview");
const productsList = document.getElementById("productsList");

const formTitle = document.getElementById("formTitle");
const formMessage = document.getElementById("formMessage");
const saveProductBtn = document.getElementById("saveProductBtn");
const cancelFormBtn = document.getElementById("cancelFormBtn");

let currentUser = null;
let currentProducts = [];

// 3. Helper functions

function showMessage(element, message, color = "#ed3434") {
  element.textContent = message;
  element.style.color = color;
}

function setLoggedIn(isLoggedIn) {
  loginSection.hidden = isLoggedIn;
  dashboardSection.hidden = !isLoggedIn;
}

function resetProductForm() {
  productForm.reset();
  productId.value = "";
  productCategory.value = "عام";
  imagePreview.replaceChildren();
  formTitle.textContent = "إضافة منتج جديد";
  showMessage(formMessage, "");
}

// 4. Check admin permission

async function checkAdmin() {
  const {
    data: { user },
    error: userError
  } = await supabaseClient.auth.getUser();

  if (userError || !user) {
    currentUser = null;
    setLoggedIn(false);
    return false;
  }

  const { data, error } = await supabaseClient.rpc("is_admin");

  if (error || data !== true) {
    await supabaseClient.auth.signOut();
    currentUser = null;
    setLoggedIn(false);

    showMessage(
      loginMessage,
      "هذا الحساب ليس لديه صلاحية الإدارة."
    );

    return false;
  }

  currentUser = user;
  setLoggedIn(true);

  await loadProducts();

  return true;
}

// 5. Login

loginForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  const submitButton = loginForm.querySelector("button[type='submit']");

  submitButton.disabled = true;
  showMessage(loginMessage, "جاري تسجيل الدخول...", "#1677ff");

  try {
    const { error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      throw error;
    }

    const allowed = await checkAdmin();

    if (allowed) {
      showMessage(loginMessage, "");
    }
  } catch (error) {
    showMessage(loginMessage, "تعذر تسجيل الدخول. راجع البريد وكلمة المرور.");
  } finally {
    submitButton.disabled = false;
  }
});

// 6. Logout

logoutBtn.addEventListener("click", async function() {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    alert("تعذر تسجيل الخروج.");
    return;
  }

  currentUser = null;
  currentProducts = [];

  productsList.replaceChildren();
  resetProductForm();
  setLoggedIn(false);
});

// 7. Load products

async function loadProducts() {
  productsList.textContent = "جاري تحميل المنتجات...";

  const { data, error } = await supabaseClient
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    productsList.textContent = "حدث خطأ أثناء تحميل المنتجات.";
    console.error(error);
    return;
  }

  currentProducts = data || [];
  renderProducts();
}

// 8. Render products

function renderProducts() {
  productsList.replaceChildren();

  if (currentProducts.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = "لا توجد منتجات حتى الآن.";
    productsList.appendChild(empty);
    return;
  }

  currentProducts.forEach(function(product) {
    const card = document.createElement("article");
    card.className = "admin-product";

    if (product.image_url) {
      const image = document.createElement("img");
      image.src = product.image_url;
      image.alt = product.name;
      image.loading = "lazy";
      card.appendChild(image);
    }

    const info = document.createElement("div");
    info.className = "admin-product-info";

    const name = document.createElement("h3");
    name.textContent = product.name;

    const category = document.createElement("p");
    category.textContent = "القسم: " + (product.category || "عام");

    const price = document.createElement("p");
    price.className = "admin-product-price";
    price.textContent = Number(product.price).toFixed(2) + " جنيه";

    const status = document.createElement("p");
    status.textContent = product.active ? "متاح" : "غير متاح";

    const actions = document.createElement("div");
    actions.className = "admin-product-actions";

    const editButton = document.createElement("button");
    editButton.className = "edit-btn";
    editButton.textContent = "تعديل";
    editButton.addEventListener("click", function() {
      editProduct(product.id);
    });

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "حذف";
    deleteButton.addEventListener("click", function() {
      deleteProduct(product.id);
    });

    actions.append(editButton, deleteButton);
    info.append(name, category, price, status, actions);
    card.appendChild(info);
    productsList.appendChild(card);
  });
}

// 9. Open add product form

addProductBtn.addEventListener("click", function() {
  resetProductForm();
  productFormContainer.hidden = false;
  formTitle.textContent = "إضافة منتج جديد";

  productFormContainer.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
});

// 10. Cancel form

cancelFormBtn.addEventListener("click", function() {
  productFormContainer.hidden = true;
  resetProductForm();
});

// 11. Image preview

productImage.addEventListener("change", function() {
  imagePreview.replaceChildren();

  const file = productImage.files[0];

  if (!file) return;

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowedTypes.includes(file.type)) {
    showMessage(formMessage, "اختار صورة JPG أو PNG أو WEBP.");
    productImage.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    showMessage(formMessage, "حجم الصورة يجب ألا يتجاوز 5 ميجابايت.");
    productImage.value = "";
    return;
  }

  const preview = document.createElement("img");
  preview.src = URL.createObjectURL(file);
  preview.alt = "معاينة الصورة";

  imagePreview.appendChild(preview);
  showMessage(formMessage, "");
});

// 12. Upload image

async function uploadProductImage(file) {
  const extension = file.name.split(".").pop().toLowerCase();

  const filePath =
    "products/" +
    crypto.randomUUID() +
    "." +
    extension;

  const { error } = await supabaseClient.storage
    .from("product-images")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false
    });

  if (error) throw error;

  const { data } = supabaseClient.storage
    .from("product-images")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

// 13. Get image path for deletion

function getStoragePath(imageUrl) {
  if (!imageUrl) return null;

  const marker = "/storage/v1/object/public/product-images/";
  const index = imageUrl.indexOf(marker);

  if (index === -1) return null;

  return decodeURIComponent(
    imageUrl.substring(index + marker.length)
  );
}

// 14. Delete old image

async function removeOldImage(imageUrl) {
  const path = getStoragePath(imageUrl);

  if (!path) return;

  const { error } = await supabaseClient.storage
    .from("product-images")
    .remove([path]);

  if (error) {
    console.error("Image deletion error:", error);
  }
}

// 15. Save product

productForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  if (!currentUser) return;

  const id = productId.value;
  const name = productName.value.trim();
  const price = Number(productPrice.value);
  const description = productDescription.value.trim();
  const category = productCategory.value.trim() || "عام";
  const file = productImage.files[0];

  if (!name || !Number.isFinite(price) || price < 0) {
    showMessage(formMessage, "راجع اسم المنتج والسعر.");
    return;
  }

  saveProductBtn.disabled = true;
  showMessage(formMessage, "جاري حفظ المنتج...", "#1677ff");

  try {
    let imageUrl = null;
    let oldImageUrl = null;

    const existingProduct = id
      ? currentProducts.find(item => item.id === id)
      : null;

    oldImageUrl = existingProduct?.image_url || null;
    imageUrl = oldImageUrl;

    if (file) {
      imageUrl = await uploadProductImage(file);
    }

    const productData = {
      name,
      price,
      description,
      category,
      image_url: imageUrl
    };

    let result;

    if (id) {
      result = await supabaseClient
        .from("products")
        .update(productData)
        .eq("id", id);
    } else {
      result = await supabaseClient
        .from("products")
        .insert(productData);
    }

    if (result.error) {
      if (file && imageUrl && imageUrl !== oldImageUrl) {
        await removeOldImage(imageUrl);
      }
      throw result.error;
    }

    if (file && oldImageUrl && oldImageUrl !== imageUrl) {
      await removeOldImage(oldImageUrl);
    }

    showMessage(formMessage, "تم حفظ المنتج بنجاح!", "#168447");

    resetProductForm();
    productFormContainer.hidden = true;

    await loadProducts();

  } catch (error) {
    console.error(error);
    showMessage(formMessage, error.message || "حدث خطأ أثناء الحفظ.");
  } finally {
    saveProductBtn.disabled = false;
  }
});

// 16. Edit product

function editProduct(id) {
  const product = currentProducts.find(item => item.id === id);

  if (!product) return;

  productId.value = product.id;
  productName.value = product.name;
  productPrice.value = product.price;
  productDescription.value = product.description || "";
  productCategory.value = product.category || "عام";

  imagePreview.replaceChildren();

  if (product.image_url) {
    const preview = document.createElement("img");
    preview.src = product.image_url;
    preview.alt = product.name;
    imagePreview.appendChild(preview);
  }

  formTitle.textContent = "تعديل المنتج";
  showMessage(formMessage, "اترك اختيار الصورة فارغًا للاحتفاظ بالصورة الحالية.");

  productFormContainer.hidden = false;

  productFormContainer.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

// 17. Delete product

async function deleteProduct(id) {
  if (!currentUser) return;

  const product = currentProducts.find(item => item.id === id);

  if (!product) return;

  const confirmed = confirm(
    "هل أنت متأكد من حذف المنتج: " + product.name + "؟"
  );

  if (!confirmed) return;

  const { error } = await supabaseClient
    .from("products")
    .delete()
    .eq("id", id);

  if (error) {
    alert("تعذر حذف المنتج.");
    console.error(error);
    return;
  }

  await removeOldImage(product.image_url);

  alert("تم حذف المنتج بنجاح.");
  await loadProducts();
}

// 18. Restore session when page opens

(async function initializeAdmin() {
  setLoggedIn(false);

  await checkAdmin();
})();

supabaseClient.auth.onAuthStateChange(function(event, session) {
  if (event === "SIGNED_OUT") {
    currentUser = null;
    setLoggedIn(false);
  }
});