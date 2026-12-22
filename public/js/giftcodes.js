// ===============================
// LUNAARCHIVE GIFT CODES
// ===============================

const couponList =
    document.getElementById("coupon-list");

const couponCount =
    document.getElementById("coupon-count");


// ===============================
// DISPLAY COUPONS
// ===============================

function displayCoupons() {

    if (!couponList) return;

    couponList.innerHTML = "";


    const today = new Date();

    today.setHours(0, 0, 0, 0);


    const activeCoupons =
        couponCodes.filter(coupon => {

            const expirationDate =
                new Date(coupon.expires);

            expirationDate.setHours(
                23, 59, 59, 999
            );

            return expirationDate >= today;

        });


    // ===============================
    // UPDATE COUNTER
    // ===============================

    if (couponCount) {

        couponCount.textContent =
            activeCoupons.length;

    }


    // ===============================
    // NO ACTIVE CODES
    // ===============================

    if (activeCoupons.length === 0) {

        couponList.innerHTML = `

            <div class="no-coupons">


                <h3>
                    The Reward Vault Is Empty
                </h3>

                <p>
                    Artemis couldn't find any active
                    gift codes right now.
                </p>

                <span>
                    Check back soon, Sword Master!
                </span>

            </div>

        `;

        return;

    }


    // ===============================
    // CREATE COUPON CARDS
    // ===============================

    activeCoupons.forEach((coupon, index) => {

        const expirationDate =
            new Date(coupon.expires);


        const formattedDate =
            expirationDate.toLocaleDateString(
                "en-US",
                {
                    year: "numeric",
                    month: "short",
                    day: "numeric"
                }
            );


        // Calculate remaining days

        const difference =
            expirationDate.getTime() -
            today.getTime();


        const remainingDays =
            Math.ceil(
                difference /
                (1000 * 60 * 60 * 24)
            );


        let expiryClass =
            "expiry-safe";

        let expiryText =
            `${remainingDays} days remaining`;


        if (remainingDays <= 1) {

            expiryClass =
                "expiry-danger";

            expiryText =
                "Expires very soon!";

        }
        else if (remainingDays <= 3) {

            expiryClass =
                "expiry-warning";

            expiryText =
                `${remainingDays} days remaining`;

        }


        couponList.innerHTML += `

            <div
                class="coupon-card"
                style="animation-delay: ${index * 0.1}s"
            >

                <div class="coupon-glow"></div>




                <div class="coupon-info">

                    <div class="coupon-label">
                        ACTIVE REWARD
                    </div>

                    <h3>
                        ${coupon.code}
                    </h3>

                    <p class="coupon-reward">
                        ${coupon.rewards}
                    </p>


                    <div class="coupon-details">

                        <span>
                            Expires
                            <strong>
                                ${formattedDate}
                            </strong>
                        </span>

                    </div>


                    <div class="${expiryClass}">
                        ${expiryText}
                    </div>

                </div>


                <button
                    class="copy-coupon"
                    onclick="copyCoupon('${coupon.code}', this)"
                >


                    Copy Code

                </button>

            </div>

        `;

    });

}


// ===============================
// COPY COUPON
// ===============================

function copyCoupon(code, button) {

    navigator.clipboard
        .writeText(code)
        .then(() => {

            const original =
                button.innerHTML;


            button.innerHTML = `
                Copied!
            `;


            button.classList.add(
                "copied"
            );


            setTimeout(() => {

                button.innerHTML =
                    original;

                button.classList.remove(
                    "copied"
                );

            }, 2000);

        })

        .catch(() => {

            button.innerHTML = `
                Copy Failed
            `;


            setTimeout(() => {

                button.innerHTML = `
                    Copy Code
                `;

            }, 2000);

        });

}


// ===============================
// INITIALIZE
// ===============================

displayCoupons();

