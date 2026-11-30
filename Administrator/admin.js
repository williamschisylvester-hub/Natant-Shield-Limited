
/* =========================================
   NATANT SHIELD LIMITED
   ADMINISTRATOR PORTAL JAVASCRIPT
   VERSION 3.0
========================================= */

let selectedApplicationId = null;


/* =========================================
   1. MARKETPLACE STORAGE
========================================= */

function getMarketplaceData() {

    return window.NATANT_STORAGE.load();

}


function saveMarketplaceData(data) {

    try {

        const saved = window.NATANT_STORAGE.save(data);

        if (saved === false) return false;

        window.NATANT_STORAGE.sync();

        window.dispatchEvent(
            new CustomEvent("natantDataUpdated")
        );

        return true;

    } catch (error) {

        console.error("Storage error:", error);

        alert("Unable to save changes. Please try again.");

        return false;

    }

}


/* =========================================
   2. ACTIVITY RECORDING
========================================= */

function recordAdminActivity(action, details, shopId = null) {

    try {

        if (window.NATANT_STORAGE.recordActivity) {

            window.NATANT_STORAGE.recordActivity(
                action,
                details,
                shopId
            );

        }

        window.NATANT_STORAGE.sync();

        window.dispatchEvent(
            new CustomEvent("natantDataUpdated")
        );

    } catch (error) {

        console.error("Activity recording error:", error);

    }

}


/* =========================================
   3. GENERATE AVAILABLE SHOP CODE
========================================= */

/*
   Shop codes are allocated only during approval.

   Rejected applications do not consume codes.

   The system searches existing shop codes and
   selects the smallest available number.

   Example:
   NS-000001
   NS-000002
   NS-000003
*/

function generateAvailableShopCode(data) {

    if (!Array.isArray(data.shops)) {
        data.shops = [];
    }

    if (!data.counters || typeof data.counters !== "object") {
        data.counters = {};
    }


    const usedNumbers = new Set();


    data.shops.forEach(shop => {

        const existingCode = String(shop.shopId || "");

        const match = existingCode.match(/^NS-(\d+)$/i);

        if (match) {

            usedNumbers.add(Number(match[1]));

        }

    });


    let nextNumber = 1;

    while (usedNumbers.has(nextNumber)) {

        nextNumber++;

    }


    const shopCode =
        `NS-${String(nextNumber).padStart(6, "0")}`;


    data.counters.nextShopNumber = nextNumber + 1;


    return shopCode;

}


/* =========================================
   4. ADMINISTRATOR NAVIGATION
========================================= */

function setupAdminNavigation() {

    const links = document.querySelectorAll(".admin-nav-link");

    const sections = document.querySelectorAll(".admin-section");

    const pageTitle = document.getElementById("pageTitle");

    if (!links.length || !sections.length) return;


    function showSection(sectionId) {

        let target = document.getElementById(sectionId);

        if (
            !target ||
            !target.classList.contains("admin-section")
        ) {

            sectionId = "dashboard";

            target = document.getElementById("dashboard");

        }


        sections.forEach(section => {

            section.classList.remove("active");

        });


        if (target) {

            target.classList.add("active");

        }


        links.forEach(link => {

            link.classList.remove("active");

            if (link.getAttribute("href") === `#${sectionId}`) {

                link.classList.add("active");

            }

        });


        const activeLink = document.querySelector(
            `.admin-nav-link[href="#${sectionId}"]`
        );


        if (pageTitle && activeLink) {

            pageTitle.textContent = activeLink.textContent.trim();

        }

    }


    links.forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();

            const sectionId =
                link.getAttribute("href").substring(1);

            showSection(sectionId);

            history.replaceState(null, "", `#${sectionId}`);

        });

    });


    window.addEventListener("hashchange", () => {

        showSection(
            window.location.hash.substring(1) || "dashboard"
        );

    });


    showSection(
        window.location.hash.substring(1) || "dashboard"
    );

}


/* =========================================
   5. DASHBOARD STATISTICS
========================================= */

function loadAdminStatistics() {

    const data = getMarketplaceData();

    const elements = {

        totalSellers: document.getElementById("totalSellers"),

        totalShops: document.getElementById("totalShops"),

        totalProducts: document.getElementById("totalProducts"),

        totalOrders: document.getElementById("totalOrders"),

        applicationCount: document.getElementById("applicationCount")

    };


    if (elements.totalSellers) {

        elements.totalSellers.textContent = data.sellers.length;

    }


    if (elements.totalShops) {

        elements.totalShops.textContent = data.shops.length;

    }


    if (elements.totalProducts) {

        elements.totalProducts.textContent = data.products.length;

    }


    if (elements.totalOrders) {

        elements.totalOrders.textContent = data.orders.length;

    }


    if (elements.applicationCount) {

        elements.applicationCount.textContent =
            data.applications.filter(app =>
                app.status === "pending" ||
                app.status === "more-information-required"
            ).length;

    }

}


/* =========================================
   6. APPLICATION INFORMATION
========================================= */

function getApplicationDetails(application) {

    return {

        applicationId:
            application.applicationId || "Not available",

        sellerId:
            application.sellerId || "Not available",

        sellerName:
            application.sellerName || "Not provided",

        sellerEmail:
            application.sellerEmail || "Not provided",

        sellerPhone:
            application.sellerPhone || "Not provided",

        shopName:
            application.shopName || "Not provided",

        state:
            application.shopState || "Not provided",

        city:
            application.shopCity || "Not provided",

        address:
            application.shopAddress || "Not provided",

        description:
            application.shopDescription || "Not provided",

        photograph:
            application.shopPhotograph || "",

        submittedAt:
            application.submittedAt || application.createdAt || null,

        status:
            application.status || "pending"

    };

}


/* =========================================
   7. FORMAT DATE
========================================= */

function formatApplicationDate(dateValue) {

    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {

        return "Not available";

    }


    return date.toLocaleString("en-NG", {

        day: "numeric",

        month: "short",

        year: "numeric",

        hour: "2-digit",

        minute: "2-digit"

    });

}


/* =========================================
   8. RENDER SELLER APPLICATIONS
========================================= */

function renderSellerApplications() {

    const tableBody =
        document.getElementById("applicationTableBody");

    if (!tableBody) return;


    const data = getMarketplaceData();

    const search =
        document.getElementById("applicationSearch");

    const filter =
        document.getElementById("applicationFilter");


    const searchTerm =
        search ? search.value.trim().toLowerCase() : "";

    const selectedFilter =
        filter ? filter.value : "all";


    const applications = data.applications.filter(application => {

        const details = getApplicationDetails(application);

        const searchable = [

            details.applicationId,

            details.sellerId,

            details.sellerName,

            details.sellerEmail,

            details.shopName,

            details.state,

            details.city

        ].join(" ").toLowerCase();


        const matchesSearch =
            searchable.includes(searchTerm);


        const matchesFilter =
            selectedFilter === "all" ||
            details.status === selectedFilter;


        return matchesSearch && matchesFilter;

    });


    tableBody.replaceChildren();


    if (!applications.length) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 5;

        cell.textContent = data.applications.length
            ? "No applications match your search."
            : "No seller applications have been submitted yet.";

        cell.style.textAlign = "center";

        cell.style.padding = "25px";

        row.appendChild(cell);

        tableBody.appendChild(row);

        updateApplicationStatistics(data.applications);

        return;

    }


    applications.forEach(application => {

        const details = getApplicationDetails(application);

        const row = document.createElement("tr");


        const shopCell = document.createElement("td");

        const shopName = document.createElement("strong");

        shopName.textContent = details.shopName;

        const sellerName = document.createElement("small");

        sellerName.textContent =
            `${details.sellerName} · ${details.applicationId}`;

        sellerName.style.display = "block";

        shopCell.append(shopName, sellerName);


        const locationCell = document.createElement("td");

        locationCell.textContent =
            `${details.city}, ${details.state}`;


        const dateCell = document.createElement("td");

        dateCell.textContent =
            formatApplicationDate(details.submittedAt);


        const statusCell = document.createElement("td");

        const badge = document.createElement("span");

        badge.className =
            `application-status ${details.status}`;

        badge.textContent =
            details.status.replaceAll("-", " ");

        statusCell.appendChild(badge);


        const actionCell = document.createElement("td");

        const button = document.createElement("button");

        button.type = "button";

        button.className = "review-application-button";

        button.textContent = "Review";

        button.addEventListener("click", () => {

            openApplicationReview(details.applicationId);

        });

        actionCell.appendChild(button);


        row.append(
            shopCell,
            locationCell,
            dateCell,
            statusCell,
            actionCell
        );

        tableBody.appendChild(row);

    });


    updateApplicationStatistics(data.applications);

}


/* =========================================
   9. APPLICATION STATISTICS
========================================= */

function updateApplicationStatistics(applications) {

    const counts = {

        all: applications.length,

        pending: 0,

        approved: 0,

        rejected: 0,

        "more-information-required": 0

    };


    applications.forEach(application => {

        const status = application.status || "pending";

        if (counts[status] !== undefined) {

            counts[status]++;

        }

    });


    const ids = {

        all: ["totalApplications", "applicationTotal"],

        pending: ["pendingApplications", "pendingApplicationCount"],

        approved: ["approvedApplications", "approvedApplicationCount"],

        rejected: ["rejectedApplications", "rejectedApplicationCount"]

    };


    Object.entries(ids).forEach(([status, elementIds]) => {

        elementIds.forEach(id => {

            const element = document.getElementById(id);

            if (element) {

                element.textContent = counts[status];

            }

        });

    });

}


/* =========================================
   10. OPEN APPLICATION REVIEW
========================================= */

function openApplicationReview(applicationId) {

    const data = getMarketplaceData();

    const application = data.applications.find(item =>
        item.applicationId === applicationId
    );


    if (!application) {

        alert("Application not found.");

        return;

    }


    selectedApplicationId = applicationId;

    const details = getApplicationDetails(application);

    const modal =
        document.getElementById("applicationReviewModal");


    if (!modal) return;


    const fields = {

        reviewSellerName: details.sellerName,

        reviewSellerEmail: details.sellerEmail,

        reviewSellerPhone: details.sellerPhone,

        reviewShopName: details.shopName,

        reviewShopState: details.state,

        reviewShopCity: details.city,

        reviewShopAddress: details.address,

        reviewShopDescription: details.description

    };


    Object.entries(fields).forEach(([id, value]) => {

        const element = document.getElementById(id);

        if (element) {

            element.textContent = value;

        }

    });


    const photo =
        document.getElementById("reviewShopPhoto");


    if (photo) {

        photo.src = details.photograph;

        photo.style.display =
            details.photograph ? "block" : "none";

        photo.alt =
            `Actual shop photograph for ${details.shopName}`;

    }


    const photoButton =
        document.getElementById("enlargeShopPhoto");


    if (photoButton) {

        photoButton.disabled = !details.photograph;

    }


    const alreadyFinal =
        ["approved", "rejected"].includes(details.status);


    [
        "approveApplication",
        "rejectApplication",
        "requestMoreInformation"
    ].forEach(id => {

        const button = document.getElementById(id);

        if (button) {

            button.disabled = alreadyFinal;

        }

    });


    modal.classList.add("active");

    modal.style.display = "flex";

    modal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

}


/* =========================================
   11. CLOSE REVIEW MODAL
========================================= */

function closeApplicationReview() {

    const modal =
        document.getElementById("applicationReviewModal");

    if (!modal) return;


    modal.classList.remove("active");

    modal.style.display = "none";

    modal.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

    selectedApplicationId = null;

}


/* =========================================
   12. SHOP PHOTOGRAPH MODAL
========================================= */

function openShopPhotoModal() {

    const original =
        document.getElementById("reviewShopPhoto");

    const enlarged =
        document.getElementById("enlargedShopPhoto");

    const modal =
        document.getElementById("shopPhotoModal");


    if (!original || !original.src || !original.getAttribute("src")) {

        alert("No shop photograph is available.");

        return;

    }


    if (!enlarged || !modal) return;


    enlarged.src = original.src;

    modal.classList.add("active");

    modal.style.display = "flex";

    modal.setAttribute("aria-hidden", "false");

}


function closeShopPhotoModal() {

    const modal =
        document.getElementById("shopPhotoModal");

    if (!modal) return;


    modal.classList.remove("active");

    modal.style.display = "none";

    modal.setAttribute("aria-hidden", "true");

}


/* =========================================
   13. FIND SELECTED APPLICATION
========================================= */

function findSelectedApplication(data) {

    return data.applications.find(application =>
        application.applicationId === selectedApplicationId
    );

}


/* =========================================
   14. UPDATE SELLER STATUS
========================================= */

function updateSellerStatus(data, sellerId, status) {

    const seller = data.sellers.find(item =>
        item.sellerId === sellerId
    );


    if (seller) {

        seller.status = status;

        seller.updatedAt = new Date().toISOString();

    }

}


/* =========================================
   15. APPROVE APPLICATION
========================================= */

function approveSellerApplication() {

    if (!selectedApplicationId) return;


    const data = getMarketplaceData();

    const application =
        findSelectedApplication(data);


    if (!application) {

        alert("Application not found.");

        return;

    }


    if (["approved", "rejected"].includes(application.status)) {

        alert("This application has already been reviewed.");

        return;

    }


    const details = getApplicationDetails(application);


    if (!details.photograph) {

        alert("A shop photograph is required before approval.");

        return;

    }


    if (!confirm(`Approve ${details.shopName}?`)) return;


    /*
       Check that this application does not already
       have an associated shop.
    */

    const existingShop = data.shops.find(shop =>

        shop.applicationId === details.applicationId ||
        (
            shop.sellerId === details.sellerId &&
            shop.sellerId !== "Not available"
        )

    );


    if (existingShop) {

        alert(
            `A shop already exists for this seller.\nShop Code: ${existingShop.shopId}`
        );

        return;

    }


    const now = new Date().toISOString();


    /*
       Generate the smallest available shop code.

       Rejected applications never reach this stage,
       so their applications do not consume codes.
    */

    const shopId = generateAvailableShopCode(data);


    if (!shopId) {

        alert("Unable to generate a shop reference.");

        return;

    }


    const newShop = {

        shopId: shopId,

        applicationId: details.applicationId,

        sellerId: details.sellerId,

        name: details.shopName,

        state: details.state,

        city: details.city,

        address: details.address,

        description: details.description,

        photograph: details.photograph,

        status: "active",

        verified: true,

        approvedAt: now,

        createdAt: now,

        blockedAt: null,

        blockedReason: null

    };


    data.shops.push(newShop);


    application.status = "approved";

    application.shopId = shopId;

    application.reviewedAt = now;

    application.updatedAt = now;


    updateSellerStatus(
        data,
        details.sellerId,
        "approved"
    );


    /*
       Save the shop and its counter together.

       This prevents the shop-code counter from
       being overwritten by an older data snapshot.
    */

    if (!saveMarketplaceData(data)) return;


    recordAdminActivity(
        "shop-approved",
        `Approved ${details.shopName}. Shop reference: ${shopId}`,
        shopId
    );


    alert(
        `${details.shopName} has been approved.\n\nShop Code: ${shopId}`
    );


    closeApplicationReview();

    refreshAdminPortal();

}


/* =========================================
   16. REJECT APPLICATION
========================================= */

function rejectSellerApplication() {

    if (!selectedApplicationId) return;


    const data = getMarketplaceData();

    const application =
        findSelectedApplication(data);


    if (!application) return;


    if (["approved", "rejected"].includes(application.status)) {

        alert("This application has already been reviewed.");

        return;

    }


    const reason = prompt(
        "Enter the reason for rejecting this application:"
    );


    if (reason === null) return;


    if (!reason.trim()) {

        alert("A rejection reason is required.");

        return;

    }


    const details = getApplicationDetails(application);

    const now = new Date().toISOString();


    application.status = "rejected";

    application.rejectionReason = reason.trim();

    application.reviewedAt = now;

    application.updatedAt = now;


    updateSellerStatus(
        data,
        details.sellerId,
        "rejected"
    );


    /*
       No shop code is generated here.

       Therefore, the next approved shop can
       receive the next available shop code.
    */

    if (!saveMarketplaceData(data)) return;


    recordAdminActivity(
        "application-rejected",
        `Rejected ${details.shopName}. Reason: ${reason.trim()}`
    );


    alert("Application rejected.");

    closeApplicationReview();

    refreshAdminPortal();

}


/* =========================================
   17. REQUEST MORE INFORMATION
========================================= */

function requestApplicationInformation() {

    if (!selectedApplicationId) return;


    const data = getMarketplaceData();

    const application =
        findSelectedApplication(data);


    if (!application) return;


    if (["approved", "rejected"].includes(application.status)) {

        alert("This application has already been reviewed.");

        return;

    }


    const message = prompt(
        "What additional information should the seller provide?"
    );


    if (message === null) return;


    if (!message.trim()) {

        alert("Please enter the required information.");

        return;

    }


    const details = getApplicationDetails(application);

    const now = new Date().toISOString();


    application.status = "more-information-required";

    application.requestedInformation = message.trim();

    application.reviewedAt = now;

    application.updatedAt = now;


    /*
       No shop code is generated when more
       information is requested.
    */

    if (!saveMarketplaceData(data)) return;


    recordAdminActivity(
        "more-information-requested",
        `Requested additional information from ${details.shopName}`
    );


    alert("Additional information has been requested.");

    closeApplicationReview();

    refreshAdminPortal();

}


/* =========================================
   18. NORMALIZE SHOP STATUS
========================================= */

function normalizeShopStatus(status) {

    const value = String(status || "active").toLowerCase();


    if (value === "blocked") {

        return "suspended";

    }


    if (value === "inactive") {

        return "suspended";

    }


    if (value === "approved") {

        return "active";

    }


    if (["active", "suspended", "revoked"].includes(value)) {

        return value;

    }


    return value;

}


/* =========================================
   19. REGISTERED SHOP STATISTICS
========================================= */

function updateRegisteredShopStatistics(shops) {

    const counts = {

        total: shops.length,

        active: 0,

        suspended: 0,

        revoked: 0

    };


    shops.forEach(shop => {

        const status = normalizeShopStatus(shop.status);

        if (counts[status] !== undefined) {

            counts[status]++;

        }

    });


    const elements = {

        registeredShopCount: counts.total,

        activeShopCount: counts.active,

        suspendedShopCount: counts.suspended,

        revokedShopCount: counts.revoked

    };


    Object.entries(elements).forEach(([id, value]) => {

        const element = document.getElementById(id);

        if (element) {

            element.textContent = value;

        }

    });

}


/* =========================================
   20. FIND SHOP SELLER
========================================= */

function getShopSellerName(data, sellerId) {

    const seller = data.sellers.find(item =>
        item.sellerId === sellerId
    );


    if (seller) {

        return seller.fullName || seller.name || "Unknown seller";

    }


    const application = data.applications.find(item =>
        item.sellerId === sellerId
    );


    if (application) {

        return application.sellerName || "Unknown seller";

    }


    return "Unknown seller";

}


/* =========================================
   21. FIND SHOP APPLICATION
========================================= */

function findShopApplication(data, shop) {

    return data.applications.find(application =>

        application.applicationId === shop.applicationId ||
        (
            application.shopId &&
            application.shopId === shop.shopId
        )

    );

}


/* =========================================
   22. RENDER REGISTERED SHOPS
========================================= */

function renderRegisteredShops() {

    const tableBody =
        document.getElementById("registeredShopsTableBody");

    if (!tableBody) return;


    const data = getMarketplaceData();

    const search =
        document.getElementById("registeredShopSearch");

    const filter =
        document.getElementById("registeredShopFilter");


    const searchTerm =
        search ? search.value.trim().toLowerCase() : "";

    const selectedFilter =
        filter ? filter.value : "all";


    const shops = Array.isArray(data.shops)
        ? data.shops
        : [];


    updateRegisteredShopStatistics(shops);


    const filteredShops = shops.filter(shop => {

        const sellerName =
            getShopSellerName(data, shop.sellerId);

        const status =
            normalizeShopStatus(shop.status);


        const searchable = [

            shop.shopId,

            shop.name,

            shop.sellerId,

            sellerName,

            shop.state,

            shop.city,

            shop.address

        ].join(" ").toLowerCase();


        const matchesSearch =
            searchable.includes(searchTerm);


        const matchesFilter =
            selectedFilter === "all" ||
            status === selectedFilter;


        return matchesSearch && matchesFilter;

    });


    tableBody.replaceChildren();


    if (!filteredShops.length) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 6;

        cell.textContent = shops.length
            ? "No shops match your search or selected filter."
            : "No registered shops yet. Approved shops will appear here.";

        cell.style.textAlign = "center";

        cell.style.padding = "25px";

        row.appendChild(cell);

        tableBody.appendChild(row);

        return;

    }


    filteredShops.forEach(shop => {

        const row = document.createElement("tr");


        /* SHOP CODE */

        const codeCell = document.createElement("td");

        const code = document.createElement("strong");

        code.textContent = shop.shopId || "Code unavailable";

        codeCell.appendChild(code);


        /* SHOP AND SELLER */

        const shopCell = document.createElement("td");

        const shopName = document.createElement("strong");

        shopName.textContent =
            shop.name || "Unnamed shop";


        const sellerName = document.createElement("small");

        sellerName.textContent =
            `${getShopSellerName(data, shop.sellerId)} · ${shop.sellerId || "No seller ID"}`;

        sellerName.style.display = "block";


        shopCell.append(shopName, sellerName);


        /* LOCATION */

        const locationCell = document.createElement("td");

        locationCell.textContent =
            `${shop.city || "Unknown city"}, ${shop.state || "Unknown state"}`;


        /* APPROVAL DATE */

        const dateCell = document.createElement("td");

        dateCell.textContent =
            formatApplicationDate(shop.approvedAt || shop.createdAt);


        /* STATUS */

        const statusCell = document.createElement("td");

        const status = normalizeShopStatus(shop.status);

        const badge = document.createElement("span");

        badge.className =
            `application-status ${status}`;

        badge.textContent =
            status.replaceAll("-", " ");

        statusCell.appendChild(badge);


        /* ACTION */

        const actionCell = document.createElement("td");

        const application =
            findShopApplication(data, shop);


        if (application) {

            const button = document.createElement("button");

            button.type = "button";

            button.className = "review-application-button";

            button.textContent = "View Details";

            button.addEventListener("click", () => {

                openApplicationReview(application.applicationId);

            });

            actionCell.appendChild(button);

        } else {

            actionCell.textContent = "—";

        }


        row.append(

            codeCell,

            shopCell,

            locationCell,

            dateCell,

            statusCell,

            actionCell

        );


        tableBody.appendChild(row);

    });

}


/* =========================================
   23. REGISTERED SHOP SEARCH AND FILTER
========================================= */

function setupRegisteredShopSearch() {

    const search =
        document.getElementById("registeredShopSearch");

    const filter =
        document.getElementById("registeredShopFilter");


    if (search) {

        search.addEventListener(
            "input",
            renderRegisteredShops
        );

    }


    if (filter) {

        filter.addEventListener(
            "change",
            renderRegisteredShops
        );

    }

}


/* =========================================
   24. APPLICATION SEARCH AND FILTER
========================================= */

function setupApplicationSearch() {

    const search =
        document.getElementById("applicationSearch");

    const filter =
        document.getElementById("applicationFilter");


    if (search) {

        search.addEventListener(
            "input",
            renderSellerApplications
        );

    }


    if (filter) {

        filter.addEventListener(
            "change",
            renderSellerApplications
        );

    }

}


/* =========================================
   25. MODAL BUTTON EVENTS
========================================= */

function setupApplicationModalButtons() {

    const events = {

        closeApplicationModal: closeApplicationReview,

        enlargeShopPhoto: openShopPhotoModal,

        closeShopPhotoModal: closeShopPhotoModal,

        approveApplication: approveSellerApplication,

        rejectApplication: rejectSellerApplication,

        requestMoreInformation: requestApplicationInformation

    };


    Object.entries(events).forEach(([id, callback]) => {

        const button = document.getElementById(id);

        if (button) {

            button.addEventListener("click", callback);

        }

    });


    const reviewModal =
        document.getElementById("applicationReviewModal");

    const photoModal =
        document.getElementById("shopPhotoModal");


    if (reviewModal) {

        reviewModal.addEventListener("click", event => {

            if (event.target === reviewModal) {

                closeApplicationReview();

            }

        });

    }


    if (photoModal) {

        photoModal.addEventListener("click", event => {

            if (event.target === photoModal) {

                closeShopPhotoModal();

            }

        });

    }


    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            closeShopPhotoModal();

            closeApplicationReview();

        }

    });

}


/* =========================================
   26. FOOTER YEAR
========================================= */

function loadAdminYear() {

    const year =
        document.getElementById("adminYear");


    if (year) {

        year.textContent = new Date().getFullYear();

    }

}


/* =========================================
   27. REFRESH ADMINISTRATOR PORTAL
========================================= */

function refreshAdminPortal() {

    window.NATANT_STORAGE.sync();

    loadAdminStatistics();

    renderSellerApplications();

    renderRegisteredShops();

}


/* =========================================
   28. TEMPORARY DEVELOPMENT RESET
========================================= */

function resetMarketplaceData() {

    const confirmation = confirm(
        "WARNING: You are about to delete ALL marketplace data.\n\n" +
        "This includes:\n" +
        "- Accepted and rejected applications\n" +
        "- Registered shops and shop codes\n" +
        "- Seller accounts\n" +
        "- Products\n" +
        "- Customers\n" +
        "- Orders\n" +
        "- Activity records\n\n" +
        "Your HTML, CSS and JavaScript files will NOT be deleted.\n\n" +
        "Do you want to continue?"
    );

    if (!confirmation) return;


    const finalConfirmation = prompt(
        'To permanently clear the development data, type RESET'
    );

    if (finalConfirmation !== "RESET") {

        alert("Reset cancelled. No data was deleted.");

        return;

    }


    const emptyData = {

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

            nextApplicationNumber: 1

        }

    };


    try {

        const saved = window.NATANT_STORAGE.save(emptyData);

        if (saved === false) {

            alert("Unable to reset marketplace data.");

            return;

        }


        window.NATANT_STORAGE.sync();

        window.dispatchEvent(
            new CustomEvent("natantDataUpdated")
        );


        selectedApplicationId = null;

        closeApplicationReview();

        closeShopPhotoModal();

        refreshAdminPortal();


        const searchFields = [

            "applicationSearch",

            "registeredShopSearch"

        ];


        searchFields.forEach(id => {

            const field = document.getElementById(id);

            if (field) field.value = "";

        });


        const filterFields = [

            "applicationFilter",

            "registeredShopFilter"

        ];


        filterFields.forEach(id => {

            const field = document.getElementById(id);

            if (field) field.value = "all";

        });


        refreshAdminPortal();


        alert(
            "Marketplace data has been successfully reset!\n\n" +
            "The shop-code counter has returned to NS-000001."
        );


    } catch (error) {

        console.error("Marketplace reset error:", error);

        alert("An error occurred while resetting marketplace data.");

    }

}


/* =========================================
   28. INITIALIZE ADMIN PORTAL
========================================= */

function initializeAdminPortal() {

    setupAdminNavigation();

    setupApplicationSearch();

    setupRegisteredShopSearch();

    setupApplicationModalButtons();

    const resetButton = document.getElementById("resetMarketplaceData");

if (resetButton) {
    resetButton.addEventListener("click", resetMarketplaceData);
}

    loadAdminYear();

    refreshAdminPortal();


    window.addEventListener(
        "natantDataUpdated",
        refreshAdminPortal
    );


    window.addEventListener("storage", event => {

        if (event.key === window.NATANT_STORAGE_KEY) {

            refreshAdminPortal();

        }

    });

}


document.addEventListener(
    "DOMContentLoaded",
    initializeAdminPortal
);
