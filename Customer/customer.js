
/* =========================================
   NATANT SHIELD LIMITED
   CUSTOMER REGISTRATION SYSTEM
========================================= */


/* =========================================
   1. INITIALIZE CUSTOMER REGISTRATION
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const registrationForm = document.getElementById(
        "customerRegistrationForm"
    );

    const stateSelect = document.getElementById(
        "customerState"
    );

    const messageBox = document.getElementById(
        "registrationMessage"
    );

    const termsLink = document.getElementById(
        "customerTermsLink"
    );


    /* =========================================
       2. POPULATE NIGERIAN STATES
    ========================================= */

    function populateStates() {

        if (!stateSelect || !Array.isArray(window.NATANT_STATES)) {
            return;
        }

        stateSelect.innerHTML =
            '<option value="">Select your state</option>';

        window.NATANT_STATES.forEach(state => {

            const option = document.createElement("option");

            option.value = typeof state === "string"
                ? state
                : state.name;

            option.textContent = typeof state === "string"
                ? state
                : state.name;

            stateSelect.appendChild(option);

        });

    }

    populateStates();


    /* =========================================
       3. DISPLAY REGISTRATION MESSAGES
    ========================================= */

    function showMessage(message, type) {

        if (!messageBox) return;

        messageBox.textContent = message;

        messageBox.className = "form-message " + type;

        messageBox.style.display = "block";

    }


    /* =========================================
       4. NORMALIZE PHONE NUMBER
    ========================================= */

    function normalizePhoneNumber(phone) {

        return phone.replace(/[\s()-]/g, "");

    }


    /* =========================================
       5. VALIDATE NIGERIAN PHONE NUMBER
    ========================================= */

    function isValidPhoneNumber(phone) {

        const normalized = normalizePhoneNumber(phone);

        return /^(\+234|234|0)?[0-9]{10}$/.test(normalized);

    }


    /* =========================================
       6. CHECK DUPLICATE EMAIL
    ========================================= */

    function emailAlreadyExists(email, customers) {

        return customers.some(customer =>

            customer.email &&
            customer.email.toLowerCase() === email.toLowerCase()

        );

    }


    /* =========================================
       7. REGISTER CUSTOMER
    ========================================= */

    if (registrationForm) {

        registrationForm.addEventListener("submit", function(event) {

            event.preventDefault();

            try {

                /* Collect form information */

                const firstName = document
                    .getElementById("customerFirstName")
                    .value.trim();

                const lastName = document
                    .getElementById("customerLastName")
                    .value.trim();

                const email = document
                    .getElementById("customerEmail")
                    .value.trim()
                    .toLowerCase();

                const phone = document
                    .getElementById("customerPhone")
                    .value.trim();

                const state = stateSelect.value;

                const city = document
                    .getElementById("customerCity")
                    .value.trim();

                const address = document
                    .getElementById("customerAddress")
                    .value.trim();

                const password = document
                    .getElementById("customerPassword")
                    .value;

                const confirmPassword = document
                    .getElementById("customerConfirmPassword")
                    .value;

                const termsAccepted = document
                    .getElementById("customerTerms")
                    .checked;


                /* =================================
                   8. VALIDATE REQUIRED INFORMATION
                ================================= */

                if (
                    !firstName ||
                    !lastName ||
                    !email ||
                    !phone ||
                    !state ||
                    !city ||
                    !address ||
                    !password ||
                    !confirmPassword
                ) {

                    showMessage(
                        "Please complete all required fields.",
                        "error"
                    );

                    return;

                }


                /* =================================
                   9. VALIDATE EMAIL
                ================================= */

                const emailPattern =
                    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

                if (!emailPattern.test(email)) {

                    showMessage(
                        "Please enter a valid email address.",
                        "error"
                    );

                    return;

                }


                /* =================================
                   10. VALIDATE PHONE NUMBER
                ================================= */

                if (!isValidPhoneNumber(phone)) {

                    showMessage(
                        "Please enter a valid Nigerian phone number.",
                        "error"
                    );

                    return;

                }


                /* =================================
                   11. VALIDATE PASSWORD
                ================================= */

                if (password.length < 8) {

                    showMessage(
                        "Your password must contain at least 8 characters.",
                        "error"
                    );

                    return;

                }


                if (password !== confirmPassword) {

                    showMessage(
                        "Your passwords do not match.",
                        "error"
                    );

                    return;

                }


                /* =================================
                   12. VALIDATE TERMS
                ================================= */

                if (!termsAccepted) {

                    showMessage(
                        "Please accept the Terms and Conditions.",
                        "error"
                    );

                    return;

                }


                /* =================================
                   13. LOAD MARKETPLACE DATA
                ================================= */

                const data = window.NATANT_STORAGE.load();

                if (!data || !Array.isArray(data.customers)) {

                    throw new Error(
                        "Customer storage is unavailable."
                    );

                }


                /* =================================
                   14. CHECK EXISTING EMAIL
                ================================= */

                if (emailAlreadyExists(email, data.customers)) {

                    showMessage(
                        "An account with this email address already exists.",
                        "error"
                    );

                    return;

                }


                /* =================================
                   15. GENERATE CUSTOMER ID
                ================================= */

                const customerId =
                    window.NATANT_STORAGE.generateCustomerId();


                /* =================================
                   16. CREATE CUSTOMER RECORD
                ================================= */

                const customer = {

                    customerId: customerId,

                    firstName: firstName,

                    lastName: lastName,

                    fullName: firstName + " " + lastName,

                    email: email,

                    phone: phone,

                    state: state,

                    city: city,

                    address: address,

                    status: "active",

                    createdAt: new Date().toISOString(),

                    updatedAt: new Date().toISOString()

                };


                /* =================================
                   17. SAVE CUSTOMER
                ================================= */

                data.customers.push(customer);

                const saved = window.NATANT_STORAGE.save(data);

                if (!saved) {

                    throw new Error(
                        "Customer information could not be saved."
                    );

                }


                /* =================================
                   18. RECORD ACTIVITY
                ================================= */

                if (
                    typeof window.NATANT_STORAGE.recordActivity ===
                    "function"
                ) {

                    window.NATANT_STORAGE.recordActivity({

                        action: "Customer Registered",

                        description:
                            customer.fullName +
                            " created a customer profile.",

                        referenceId: customer.customerId,

                        createdAt: new Date().toISOString()

                    });

                }


                /* =================================
                   19. NOTIFY OTHER APPLICATION PAGES
                ================================= */

                window.dispatchEvent(
                    new CustomEvent("natantDataUpdated")
                );


                /* =================================
                   20. DISPLAY SUCCESS MESSAGE
                ================================= */

                showMessage(

                    "Registration successful! Your Customer ID is " +
                    customer.customerId +
                    ". Secure login will be connected in the next stage.",

                    "success"

                );


                registrationForm.reset();

                console.log(
                    "Customer registration completed:",
                    customer.customerId
                );

            }

            catch (error) {

                console.error(
                    "Customer registration error:",
                    error
                );

                showMessage(
                    "Registration failed. Please try again.",
                    "error"
                );

            }

        });

    }


    /* =========================================
       21. TERMS AND CONDITIONS PLACEHOLDER
    ========================================= */

    if (termsLink) {

        termsLink.addEventListener("click", function(event) {

            event.preventDefault();

            alert(
                "The Customer Terms and Conditions page will be connected before the marketplace goes live."
            );

        });

    }

});
