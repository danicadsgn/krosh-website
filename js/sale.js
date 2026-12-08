/* =========================
   NOVOGODIŠNJE SNIŽENJE
   Sve na jednom mestu: procenat, datum kraja i tekst trake.
   Posle datuma "endsAt" sniženje se samo isključi.
========================= */

(function () {
    const SALE = {
        percent: 15,
        endsAt: new Date(2026, 11, 31, 23, 59, 59), // 31. decembar 2026.
        tickerText: "NOVOGODIŠNJE SNIŽENJE −15% NA SVE ✦ do 31. decembra <3 ✦"
    };

    const active = Date.now() <= SALE.endsAt.getTime();

    // "5000 RSD" ostaje bez tačke, "2.500 RSD" zadržava tačku
    function formatPrice(amount, withDot) {
        const number = withDot ? amount.toLocaleString("de-DE") : String(amount);
        return `${number} RSD`;
    }

    function priceHTML(amount, withDot) {
        if (!active) {
            return formatPrice(amount, withDot);
        }

        const newAmount = Math.round(amount * (100 - SALE.percent) / 100);

        return (
            `<span class="sale-price">` +
            `<s class="sale-old">${formatPrice(amount, withDot)}</s>` +
            `<span class="sale-new">${formatPrice(newAmount, withDot)}</span>` +
            `<span class="sale-badge">−${SALE.percent}%</span>` +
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

        element.innerHTML = priceHTML(amount, text.includes("."));
    });

    // Pokretna traka (samo tamo gde postoji mesto za nju)
    const ticker = document.querySelector("#sale-ticker");

    if (ticker) {
        const group = () => {
            const wrapper = document.createElement("div");
            wrapper.className = "sale-ticker-group";

            for (let i = 0; i < 6; i += 1) {
                const item = document.createElement("span");
                item.textContent = SALE.tickerText;
                wrapper.appendChild(item);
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
    }
})();
