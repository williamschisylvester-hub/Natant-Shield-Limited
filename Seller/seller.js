
/* ========================================
   NATANT SHIELD LIMITED
   SELLER PORTAL APPLICATION
======================================== */


/* ========================================
   1. SELECT ELEMENTS
======================================== */

const registrationForm = document.getElementById("shopRegistrationForm");

const registrationMessage = document.getElementById("registrationMessage");

const shopState = document.getElementById("shopState");

const shopPhotograph = document.getElementById("shopPhotograph");

let isSubmittingApplication = false;


/* ========================================
   2. DISPLAY REGISTRATION MESSAGE
======================================== */

function showRegistrationMessage(message, color = "#C74646") {

    if (!registrationMessage) return;

    registrationMessage.textContent = message;
    registrationMessage.style.color = color;

}


/* ========================================
   3. LOAD NIGERIAN STATES
======================================== */

function loadSellerStates() {

    if (!shopState || !window.NATANT_STATES) return;

    shopState.innerHTML = `
        <option value="">Select state</option>
    `;

    window.NATANT_STATES.forEach(state => {

        const option = document.createElement("option");

        if (typeof state === "string") {

            option.value = state;
            option.textContent = state;

        } else {

            option.value = state.name;
            option.textContent = state.name;

        }

        shopState.appendChild(option);

    });

}


/* ========================================
   4. SELLER PORTAL NAVIGATION
======================================== */

function setupSellerNavigation() {

    const navigationLinks = document.querySelectorAll(".nav-link");

    const sections = document.querySelectorAll(".seller-section");

    function showSection(sectionId) {

        let targetSection = document.getElementById(sectionId);

        if (
            !targetSection ||
            !targetSection.classList.contains("seller-section")
        ) {

            targetSection = document.getElementById("dashboard");

        }

        if (!targetSection) return;

        sections.forEach(section => {

            section.style.display = "none";

        });

        targetSection.style.display = "block";

        navigationLinks.forEach(link => {

            link.classList.remove("active");

            if (link.getAttribute("href") === `#${targetSection.id}`) {

                link.classList.add("active");

            }

        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    navigationLinks.forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();

            const sectionId = link.getAttribute("href").substring(1);

            showSection(sectionId);

            history.replaceState(null, "", `#${sectionId}`);

        });

    });


    window.addEventListener("hashchange", () => {

        const sectionId = window.location.hash.substring(1) || "dashboard";

        showSection(sectionId);

    });


    const initialSection = window.location.hash.substring(1) || "dashboard";

    showSection(initialSection);

}


/* ========================================
   5. SHOP PHOTOGRAPH VALIDATION
======================================== */

function validateShopPhotograph() {

    if (!shopPhotograph || !registrationMessage) return false;

    const file = shopPhotograph.files[0];

    if (!file) {

        showRegistrationMessage(
            "Please upload a photograph of your actual shop."
        );

        return false;

    }

    if (!file.type.startsWith("image/")) {

        showRegistrationMessage(
            "Please select a valid image file."
        );

        return false;

    }

    const maximumSize = 5 * 1024 * 1024;

    if (file.size > maximumSize) {

        showRegistrationMessage(
            "Your photograph must not exceed 5MB."
        );

        return false;

    }

    return true;

}


/* ========================================
   6. COMPRESS SHOP PHOTOGRAPH
======================================== */

function compressShopPhotograph(file) {

    return new Promise((resolve, reject) => {

        const image = new Image();

        const objectURL = URL.createObjectURL(file);

        image.onload = function () {

            try {

                let width = image.naturalWidth;
                let height = image.naturalHeight;

                const maximumDimension = 1280;

                // Resize large photographs while keeping
                // their original proportions.

                if (width > maximumDimension || height > maximumDimension) {

                    const scale = Math.min(
                        maximumDimension / width,
                        maximumDimension / height
                    );

                    width = Math.round(width * scale);
                    height = Math.round(height * scale);

                }

                const canvas = document.createElement("canvas");

                const context = canvas.getContext("2d");

                if (!context) {

                    throw new Error(
                        "Your browser could not process this photograph."
                    );

                }

                let compressedImage = "";
                let quality = 0.75;

                const targetSize = 700 * 1024;

                // Try different compression levels.
                // Reduce dimensions if necessary.

                for (let attempt = 0; attempt < 8; attempt++) {

                    canvas.width = width;
                    canvas.height = height;

                    // JPEG does not support transparency.
                    // Use a white background.

                    context.fillStyle = "#FFFFFF";

                    context.fillRect(
                        0,
                        0,
                        width,
                        height
                    );

                    context.drawImage(
                        image,
                        0,
                        0,
                        width,
                        height
                    );

                    compressedImage = canvas.toDataURL(
                        "image/jpeg",
                        quality
                    );

                    const estimatedSize =
                        compressedImage.length * 0.75;

                    if (estimatedSize <= targetSize) {

                        break;

                    }

                    if (quality > 0.45) {

                        quality -= 0.10;

                    } else {

                        width = Math.round(width * 0.85);
                        height = Math.round(height * 0.85);

                    }

                }

                const finalSize =
                    compressedImage.length * 0.75;

                if (finalSize > 900 * 1024) {

                    throw new Error(
                        "This photograph could not be compressed enough. Please choose another photograph."
                    );

                }

                resolve(compressedImage);

            } catch (error) {

                reject(error);

            } finally {

                URL.revokeObjectURL(objectURL);

            }

        };


        image.onerror = function () {

            URL.revokeObjectURL(objectURL);

            reject(
                new Error(
                    "Unable to process the shop photograph. Please choose another image."
                )
            );

        };


        image.src = objectURL;

    });

}


/* ========================================
   7. COLLECT SELLER INFORMATION
======================================== */

function collectSellerInformation() {

    return {

        ownerName: document.getElementById("ownerName").value.trim(),

        email: document.getElementById("sellerEmail").value.trim().toLowerCase(),

        phone: document.getElementById("sellerPhone").value.trim()

    };

}


/* ========================================
   8. COLLECT SHOP INFORMATION
======================================== */

function collectShopInformation() {

    return {

        shopName: document.getElementById("shopName").value.trim(),

        description: document.getElementById("shopDescription").value.trim(),

        state: shopState.value,

        city: document.getElementById("shopCity").value.trim(),

        address: document.getElementById("shopAddress").value.trim()

    };

}


/* ========================================
   9. SAVE SELLER APPLICATION
======================================== */

function saveSellerApplication(application) {

    const data = window.NATANT_STORAGE.load();

    if (!data) {

        throw new Error(
            "Unable to access marketplace storage."
        );

    }


    // Prevent duplicate pending applications.

    const duplicateApplication = data.applications.some(existing => {

        return (

            existing.sellerEmail === application.sellerEmail &&

            String(existing.shopName || "").toLowerCase() ===
            application.shopName.toLowerCase() &&

            (
                existing.status === "pending" ||
                existing.status === "more-information-required"
            )

        );

    });


    if (duplicateApplication) {

        throw new Error(
            "An application for this shop is already awaiting review."
        );

    }


    // Generate permanent references.

    const applicationId =
        window.NATANT_STORAGE.generateApplicationId();

    const sellerId =
        window.NATANT_STORAGE.generateSellerId();


    if (!applicationId || !sellerId) {

        throw new Error(
            "Could not generate application references. Your browser storage may be full."
        );

    }


    const newApplication = {

        applicationId: applicationId,

        sellerId: sellerId,

        shopId: null,

        sellerName: application.sellerName,

        sellerEmail: application.sellerEmail,

        sellerPhone: application.sellerPhone,

        shopName: application.shopName,

        shopDescription: application.shopDescription,

        shopState: application.shopState,

        shopCity: application.shopCity,

        shopAddress: application.shopAddress,

        shopPhotograph: application.shopPhotograph,

        status: window.NATANT_APPLICATION_STATUS.PENDING,

        submittedAt: new Date().toISOString(),

        reviewedAt: null,

        reviewedBy: null,

        administratorNote: "",

        rejectionReason: "",

        suspensionReason: "",

        createdAt: new Date().toISOString()

    };


    data.applications.push(newApplication);


    // Create the seller record.

    data.sellers.push({

        sellerId: sellerId,

        fullName: application.sellerName,

        email: application.sellerEmail,

        phone: application.sellerPhone,

        status: "pending-review",

        createdAt: new Date().toISOString()

    });


    // Save the complete application.

    if (!window.NATANT_STORAGE.save(data)) {

        throw new Error(
            "Your application could not be saved. Your browser storage may be full. Please try again."
        );

    }


    // Refresh shared marketplace information.

    window.NATANT_STORAGE.sync();


    // Notify other open tabs.

    window.dispatchEvent(
        new CustomEvent("natantDataUpdated")
    );


    return newApplication;

}


/* ========================================
   10. SHOP REGISTRATION FORM
======================================== */

function setupShopRegistration() {

    if (!registrationForm) return;

    registrationForm.addEventListener("submit", async event => {

        event.preventDefault();

        if (isSubmittingApplication) return;

        showRegistrationMessage("", "#966A16");


        const seller = collectSellerInformation();

        const shop = collectShopInformation();

        const termsAccepted =
            document.getElementById("sellerTerms").checked;


        // Validate required fields.

        if (

            !shop.shopName ||

            !seller.ownerName ||

            !seller.email ||

            !seller.phone ||

            !shop.description ||

            !shop.state ||

            !shop.city ||

            !shop.address

        ) {

            showRegistrationMessage(
                "Please complete all required fields."
            );

            return;

        }


        if (!termsAccepted) {

            showRegistrationMessage(
                "Please accept the seller terms before continuing."
            );

            return;

        }


        if (!validateShopPhotograph()) {

            return;

        }


        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(seller.email)) {

            showRegistrationMessage(
                "Please enter a valid email address."
            );

            return;

        }


        isSubmittingApplication = true;


        const submitButton = registrationForm.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) {

            submitButton.disabled = true;

            submitButton.textContent = "Compressing Photograph...";

        }


        try {

            const photographFile = shopPhotograph.files[0];

            // Compress the photograph before saving.

            const photographData =
                await compressShopPhotograph(photographFile);


            if (submitButton) {

                submitButton.textContent = "Saving Application...";

            }


            const application = {

                sellerName: seller.ownerName,

                sellerEmail: seller.email,

                sellerPhone: seller.phone,

                shopName: shop.shopName,

                shopDescription: shop.description,

                shopState: shop.state,

                shopCity: shop.city,

                shopAddress: shop.address,

                shopPhotograph: photographData

            };


            const savedApplication =
                saveSellerApplication(application);


            showRegistrationMessage(

                "Your application has been submitted successfully! " +

                "Your application reference is " +

                savedApplication.applicationId +

                ". Your shop is now awaiting administrator review.",

                "#247653"

            );


            registrationForm.reset();

            loadSellerStates();


            console.log(
                "Natant Shield application submitted:",
                savedApplication.applicationId
            );


        } catch (error) {

            console.error(
                "Application submission error:",
                error
            );

            showRegistrationMessage(
                error.message || "Something went wrong. Please try again."
            );

        } finally {

            isSubmittingApplication = false;

            if (submitButton) {

                submitButton.disabled = false;

                submitButton.textContent = "Submit Application";

            }

        }

    });

}


/* ========================================
   11. INITIALIZE SELLER PORTAL
======================================== */

function initializeSellerPortal() {

    loadSellerStates();

    setupSellerNavigation();

    setupShopRegistration();

    console.log(
        "Natant Shield Seller Portal initialized successfully."
    );

}


/* ========================================
   12. START APPLICATION
======================================== */

document.addEventListener(
    "DOMContentLoaded",
    initializeSellerPortal
);
