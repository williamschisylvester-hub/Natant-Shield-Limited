
/* =========================================
   NATANT SHIELD LIMITED
   SHARED MARKETPLACE DATA AND STORAGE
========================================= */


/* =========================================
   1. APPLICATION INFORMATION
========================================= */

window.NATANT = {

    name: "Natant Shield Limited",
    country: "Nigeria",
    currency: "NGN",
    currencySymbol: "₦",
    version: "1.1.0"

};


/* =========================================
   2. STORAGE CONFIGURATION
========================================= */

window.NATANT_STORAGE_KEY = "natantShieldMarketplaceData";


/* =========================================
   3. NIGERIAN STATES AND FCT
========================================= */

window.NATANT_STATES = [

    "Abia",
    "Adamawa",
    "Akwa Ibom",
    "Anambra",
    "Bauchi",
    "Bayelsa",
    "Benue",
    "Borno",
    "Cross River",
    "Delta",
    "Ebonyi",
    "Edo",
    "Ekiti",
    "Enugu",
    "Gombe",
    "Imo",
    "Jigawa",
    "Kaduna",
    "Kano",
    "Katsina",
    "Kebbi",
    "Kogi",
    "Kwara",
    "Lagos",
    "Nasarawa",
    "Niger",
    "Ogun",
    "Ondo",
    "Osun",
    "Oyo",
    "Plateau",
    "Rivers",
    "Sokoto",
    "Taraba",
    "Yobe",
    "Zamfara",
    "Federal Capital Territory"

];


/* =========================================
   4. FOOD CATEGORIES
========================================= */

window.NATANT_CATEGORIES = [

    {
        id: "fresh-produce",
        name: "Fresh Produce",
        description: "Fresh fruits and vegetables.",
        icon: "🥬"
    },

    {
        id: "grains-cereals",
        name: "Grains & Cereals",
        description: "Rice, beans, maize and other grains.",
        icon: "🌾"
    },

    {
        id: "seafood-protein",
        name: "Seafood & Protein",
        description: "Fish, meat, crayfish and other protein products.",
        icon: "🐟"
    },

    {
        id: "tubers-roots",
        name: "Tubers & Roots",
        description: "Yam, cassava, potatoes and other roots.",
        icon: "🍠"
    },

    {
        id: "oils-condiments",
        name: "Oils & Condiments",
        description: "Cooking oils, spices and seasonings.",
        icon: "🫒"
    },

    {
        id: "packaged-foods",
        name: "Packaged Foods",
        description: "Packaged food products and groceries.",
        icon: "🥫"
    },

    {
        id: "ready-to-eat-foods",
        name: "Ready-to-Eat Foods",
        description: "Prepared meals available from food vendors.",
        icon: "🍛"
    }

];


/* =========================================
   5. PRODUCT TYPES
========================================= */

window.NATANT_PRODUCT_TYPES = {

    RAW: "raw",
    READY_TO_EAT: "ready-to-eat"

};


/* =========================================
   6. PRODUCT STATUS
========================================= */

window.NATANT_PRODUCT_STATUS = {

    ACTIVE: "active",
    INACTIVE: "inactive",
    PENDING: "pending-approval",
    REJECTED: "rejected"

};


/* =========================================
   7. SHOP STATUS
========================================= */

window.NATANT_SHOP_STATUS = {

    PENDING: "pending-approval",
    APPROVED: "approved",
    REJECTED: "rejected",
    SUSPENDED: "suspended",
    REVOKED: "revoked"

};


/* =========================================
   8. APPLICATION STATUS
========================================= */

window.NATANT_APPLICATION_STATUS = {

    PENDING: "pending",
    APPROVED: "approved",
    REJECTED: "rejected",
    MORE_INFORMATION: "more-information-required"

};


/* =========================================
   9. INITIAL MARKETPLACE DATA
========================================= */

window.NATANT_SELLERS = [];
window.NATANT_SHOPS = [];
window.NATANT_PRODUCTS = [];

window.NATANT_APPLICATIONS = [];
window.NATANT_ACTIVITY_LOG = [];

window.NATANT_CUSTOMERS = [];
window.NATANT_ORDERS = [];


/* =========================================
   10. CUSTOMER LOCATION
========================================= */

window.NATANT_CUSTOMER_LOCATION = {

    state: "",
    city: "",
    latitude: null,
    longitude: null,
    manuallySelected: false

};


/* =========================================
   11. PRODUCT VISIBILITY RULES
========================================= */

window.NATANT_VISIBILITY_RULES = {

    rawFood: {

        allowInterstate: true,
        requiresSameState: false

    },

    readyToEat: {

        allowInterstate: false,
        requiresSameState: true

    },

    requireApprovedShop: true,
    requireActiveProduct: true

};


/* =========================================
   12. ORDER STATUS
========================================= */

window.NATANT_ORDER_STATUS = {

    PENDING: "pending",
    CONFIRMED: "confirmed",
    PROCESSING: "processing",
    READY_FOR_PICKUP: "ready-for-pickup",
    IN_TRANSIT: "in-transit",
    DELIVERED: "delivered",
    CANCELLED: "cancelled"

};


/* =========================================
   13. DELIVERY INFORMATION
========================================= */

window.NATANT_DELIVERY = {

    pricingMethod: "pending-configuration",
    measurementRequired: true,
    driverMeasurement: true,
    oversizedParcelRequiresQuote: true

};


/* =========================================
   14. DEFAULT STORAGE STRUCTURE
========================================= */

window.NATANT_DEFAULT_DATA = {

    sellers: [],
    shops: [],
    products: [],
    applications: [],
    activityLog: [],
    customers: [],
    orders: [],

    counters: {

        nextShopNumber: 1,
        nextSellerNumber: 1,
        nextApplicationNumber: 1,
        nextCustomerNumber: 1

    }

};


/* =========================================
   15. LOAD MARKETPLACE STORAGE
========================================= */

window.NATANT_STORAGE = {

    load: function () {

        try {

            const savedData = localStorage.getItem(
                window.NATANT_STORAGE_KEY
            );

            if (!savedData) {

                return JSON.parse(
                    JSON.stringify(window.NATANT_DEFAULT_DATA)
                );

            }

            const data = JSON.parse(savedData);

            // Ensure all required collections exist.
            const collections = [
                "sellers",
                "shops",
                "products",
                "applications",
                "activityLog",
                "customers",
                "orders"
            ];

            collections.forEach(collection => {

                if (!Array.isArray(data[collection])) {
                    data[collection] = [];
                }

            });


            // Ensure counters exist.
            if (!data.counters || typeof data.counters !== "object") {

                data.counters = {
                    nextShopNumber: 1,
                    nextSellerNumber: 1,
                    nextApplicationNumber: 1,
                    nextCustomerNumber: 1
                };

            }


            if (!Number.isInteger(data.counters.nextShopNumber)) {
                data.counters.nextShopNumber = 1;
            }

            if (!Number.isInteger(data.counters.nextSellerNumber)) {
                data.counters.nextSellerNumber = 1;
            }

            if (!Number.isInteger(data.counters.nextApplicationNumber)) {
                data.counters.nextApplicationNumber = 1;
            }

            // Ensure the customer ID counter exists.
            if (!Number.isInteger(data.counters.nextCustomerNumber)) {
                data.counters.nextCustomerNumber = 1;
            }

            return data;

        } catch (error) {

            console.error(
                "Natant Shield storage could not be loaded:",
                error
            );

            return JSON.parse(
                JSON.stringify(window.NATANT_DEFAULT_DATA)
            );

        }

    },


    /* =====================================
       16. SAVE MARKETPLACE STORAGE
    ===================================== */

    save: function (data) {

        try {

            localStorage.setItem(
                window.NATANT_STORAGE_KEY,
                JSON.stringify(data)
            );

            return true;

        } catch (error) {

            console.error(
                "Natant Shield storage could not be saved:",
                error
            );

            return false;

        }

    },


    /* =====================================
       17. REFRESH GLOBAL MARKETPLACE DATA
    ===================================== */

    sync: function () {

        const data = this.load();

        window.NATANT_SELLERS = data.sellers;
        window.NATANT_SHOPS = data.shops;
        window.NATANT_PRODUCTS = data.products;

        window.NATANT_APPLICATIONS = data.applications;
        window.NATANT_ACTIVITY_LOG = data.activityLog;

        window.NATANT_CUSTOMERS = data.customers;
        window.NATANT_ORDERS = data.orders;

        return data;

    },


    /* =====================================
       18. SAVE CURRENT GLOBAL DATA
    ===================================== */

    saveCurrent: function () {

        const data = this.load();

        data.sellers = window.NATANT_SELLERS;
        data.shops = window.NATANT_SHOPS;
        data.products = window.NATANT_PRODUCTS;

        data.applications = window.NATANT_APPLICATIONS;
        data.activityLog = window.NATANT_ACTIVITY_LOG;

        data.customers = window.NATANT_CUSTOMERS;
        data.orders = window.NATANT_ORDERS;

        return this.save(data);

    },


    /* =====================================
       19. GENERATE APPLICATION REFERENCE
    ===================================== */

    generateApplicationId: function () {

        const data = this.load();

        const number = data.counters.nextApplicationNumber;

        data.counters.nextApplicationNumber++;

        const saved = this.save(data);

        if (!saved) {
            return null;
        }

        return "NSA-" + String(number).padStart(6, "0");

    },


    /* =====================================
       20. GENERATE SELLER REFERENCE
    ===================================== */

    generateSellerId: function () {

        const data = this.load();

        const number = data.counters.nextSellerNumber;

        data.counters.nextSellerNumber++;

        const saved = this.save(data);

        if (!saved) {
            return null;
        }

        return "NSS-" + String(number).padStart(6, "0");

    },


    /* =====================================
       21. GENERATE CUSTOMER REFERENCE
    ===================================== */

    generateCustomerId: function () {

        const data = this.load();

        const number = data.counters.nextCustomerNumber;

        data.counters.nextCustomerNumber++;

        const saved = this.save(data);

        if (!saved) {
            return null;
        }

        return "NSC-" + String(number).padStart(6, "0");

    },


    /* =====================================
       22. GENERATE UNIQUE SHOP CODE
    ===================================== */

    generateShopId: function () {

        const data = this.load();

        const number = data.counters.nextShopNumber;

        data.counters.nextShopNumber++;

        const saved = this.save(data);

        if (!saved) {
            return null;
        }

        return "NS-" + String(number).padStart(6, "0");

    },


    /* =====================================
       23. RECORD ADMINISTRATOR ACTIVITY
    ===================================== */

    recordActivity: function (action, details, shopId = null) {

        const data = this.load();

        const activity = {

            id: "ACT-" + Date.now() + "-" +
                Math.random().toString(36).slice(2, 8),

            action: action,

            details: details,

            shopId: shopId,

            date: new Date().toISOString()

        };

        data.activityLog.unshift(activity);

        // Keep the most recent 500 activity records.
        data.activityLog = data.activityLog.slice(0, 500);

        const saved = this.save(data);

        if (saved) {
            window.NATANT_ACTIVITY_LOG = data.activityLog;
        }

        return saved;

    }

};


/* =========================================
   24. INITIALIZE SHARED DATA
========================================= */

window.NATANT_STORAGE.sync();


/* =========================================
   25. SYNCHRONIZE OTHER OPEN TABS
========================================= */

window.addEventListener("storage", function (event) {

    if (event.key === window.NATANT_STORAGE_KEY) {

        window.NATANT_STORAGE.sync();

        // Notify the current page that marketplace data changed.
        window.dispatchEvent(
            new CustomEvent("natantDataUpdated")
        );

    }

});


/* =========================================
   END OF SHARED MARKETPLACE DATA
========================================= */
