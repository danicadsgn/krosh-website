/* =========================
   NOVOGODIŠNJE SNIŽENJE
   Sve na jednom mestu: procenat, datum kraja i tekst trake.
   Posle datuma "endsAt" sniženje se samo isključi.
========================= */

(function () {
    const SALE = {
        percent: 15,
        endsAt: new Date(2026, 11, 31, 23, 59, 59), // 31. decembar 2026.
        tickerParts: ["novogodišnje sniženje", "-15% na sve do kraja decembra"]
    };

    const active = Date.now() <= SALE.endsAt.getTime();

    // "5000 RSD" ostaje bez tačke, "2.500 RSD" zadržava tačku
    function formatPrice(amount, withDot) {
        const number = withDot ? amount.toLocaleString("de-DE") : String(amount);
        return `${number} RSD`;
    }

    function priceHTML(amount, withDot, showBadge = true) {
        if (!active) {
            return formatPrice(amount, withDot);
        }

        const newAmount = Math.round(amount * (100 - SALE.percent) / 100);

        return (
            `<span class="sale-price">` +
            (showBadge ? `<img class="sale-badge" src="images/ui/sale-15.svg" alt="-${SALE.percent}%">` : "") +
            `<span class="sale-values">` +
            `<s class="sale-old">${formatPrice(amount, withDot)}</s>` +
            `<span class="sale-new">${formatPrice(newAmount, withDot)}</span>` +
            `</span>` +
            `</span>`
        );
    }

    window.KroshSale = { active, priceHTML };

    if (!active) return;

    // Cene koje su upisane direktno u stranice
    const staticPrices = document.querySelectorAll(
        ".configurator-pricing-row span:last-child, .scarves-price, .charms-price, .bookmark-card-price"
    );

    staticPrices.forEach((element) => {
        const text = element.textContent.trim();
        const amount = parseInt(text.replace(/[^0-9]/g, ""), 10);

        if (!amount) return;

        // Na stranici za torbe srce stoji samo iznad cene torbice, ne i vrećice
        const pricingRow = element.closest(".configurator-pricing-row");
        const showBadge =
            !pricingRow || pricingRow === document.querySelector(".configurator-pricing-row");

        element.innerHTML = priceHTML(amount, text.includes("."), showBadge);
    });

    // Pokretna traka (samo tamo gde postoji mesto za nju)
    const ticker = document.querySelector("#sale-ticker");

    if (ticker) {
        const group = () => {
            const wrapper = document.createElement("div");
            wrapper.className = "sale-ticker-group";

            const add = (text, className) => {
                const item = document.createElement("span");
                item.textContent = text;
                if (className) item.className = className;
                wrapper.appendChild(item);
            };

            // tekst, zvezdica, tekst, zvezdica... bez posebnog razmaka na spoju
            for (let i = 0; i < 6; i += 1) {
                SALE.tickerParts.forEach((part) => {
                    add(part);
                    add("✦", "sale-ticker-star");
                });
            }

            return wrapper;
        };

        const track = document.createElement("div");
        track.className = "sale-ticker-track";

        const second = group();
        second.setAttribute("aria-hidden", "true");

        track.append(group(), second);
        ticker.appendChild(track);
        ticker.hidden = false;

        // Ista traka na vrhu otvorenog menija, da logo ostane na istom mestu
        const mobileMenu = document.querySelector(".mobile-menu");

        if (mobileMenu) {
            const menuTicker = ticker.cloneNode(true);
            menuTicker.removeAttribute("id");
            menuTicker.classList.add("sale-ticker-menu");
            menuTicker.setAttribute("aria-hidden", "true");
            mobileMenu.prepend(menuTicker);
        }
    }
})();
