/* =========================================================
   SMART TRADING JOURNAL
   script.js
   ========================================================= */


/* =========================================================
   STORAGE
   ========================================================= */

const STORAGE_KEY = "smartTradingJournalTrades";

let trades = JSON.parse(
    localStorage.getItem(STORAGE_KEY)
) || [];


/* =========================================================
   GET HTML ELEMENT
   ========================================================= */

const get = (id) => document.getElementById(id);


/* =========================================================
   SET TODAY'S DATE
   ========================================================= */

const today = new Date()
    .toISOString()
    .split("T")[0];

if (get("tradeDate")) {
    get("tradeDate").value = today;
}


/* =========================================================
   FORMAT MONEY
   ========================================================= */

function formatMoney(value) {

    const number = Number(value) || 0;

    if (number < 0) {
        return "-$" + Math.abs(number).toFixed(2);
    }

    return "$" + number.toFixed(2);
}


/* =========================================================
   CALCULATE PROFIT / LOSS
   ========================================================= */

function calculateProfitLoss(
    direction,
    entry,
    exit,
    quantity
) {

    entry = Number(entry);
    exit = Number(exit);
    quantity = Number(quantity);

    let difference;

    if (direction === "BUY") {

        difference = exit - entry;

    } else {

        difference = entry - exit;

    }

    return difference * quantity;
}


/* =========================================================
   SAVE DATA
   ========================================================= */

function saveTrades() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(trades)
    );

}


/* =========================================================
   UPDATE DASHBOARD
   ========================================================= */

function updateDashboard() {

    const totalTrades = trades.length;

    const winningTrades = trades.filter(
        trade => trade.pl > 0
    );

    const losingTrades = trades.filter(
        trade => trade.pl < 0
    );


    /* ---------- NET PROFIT ---------- */

    const netProfit = trades.reduce(
        (total, trade) => total + trade.pl,
        0
    );


    /* ---------- TOTAL PROFIT ---------- */

    const totalProfit = winningTrades.reduce(
        (total, trade) => total + trade.pl,
        0
    );


    /* ---------- TOTAL LOSS ---------- */

    const totalLoss = losingTrades.reduce(
        (total, trade) => total + Math.abs(trade.pl),
        0
    );


    /* ---------- WIN RATE ---------- */

    let winRate = 0;

    if (totalTrades > 0) {

        winRate =
            (winningTrades.length / totalTrades) * 100;

    }


    /* ---------- PROFIT FACTOR ---------- */

    let profitFactor = 0;

    if (totalLoss > 0) {

        profitFactor =
            totalProfit / totalLoss;

    } else if (totalProfit > 0) {

        profitFactor = Infinity;

    }


    /* ---------- AVERAGE WIN ---------- */

    let averageWin = 0;

    if (winningTrades.length > 0) {

        averageWin =
            totalProfit / winningTrades.length;

    }


    /* ---------- AVERAGE LOSS ---------- */

    let averageLoss = 0;

    if (losingTrades.length > 0) {

        averageLoss =
            totalLoss / losingTrades.length;

    }


    /* ---------- BEST TRADE ---------- */

    let bestTrade = 0;

    if (trades.length > 0) {

        bestTrade = Math.max(
            ...trades.map(trade => trade.pl)
        );

    }


    /* ---------- WORST TRADE ---------- */

    let worstTrade = 0;

    if (trades.length > 0) {

        worstTrade = Math.min(
            ...trades.map(trade => trade.pl)
        );

    }


    /* =====================================================
       DISPLAY VALUES
       ===================================================== */

    if (get("totalTrades")) {

        get("totalTrades").textContent =
            totalTrades;

    }


    if (get("netPL")) {

        get("netPL").textContent =
            formatMoney(netProfit);

        get("netPL").className =
            netProfit >= 0
                ? "profit"
                : "loss";

    }


    if (get("winRate")) {

        get("winRate").textContent =
            winRate.toFixed(1) + "%";

    }


    if (get("profitFactor")) {

        get("profitFactor").textContent =
            profitFactor === Infinity
                ? "∞"
                : profitFactor.toFixed(2);

    }


    if (get("winningTrades")) {

        get("winningTrades").textContent =
            winningTrades.length;

    }


    if (get("losingTrades")) {

        get("losingTrades").textContent =
            losingTrades.length;

    }


    if (get("avgWin")) {

        get("avgWin").textContent =
            formatMoney(averageWin);

    }


    if (get("avgLoss")) {

        get("avgLoss").textContent =
            formatMoney(-averageLoss);

    }


    if (get("bestTrade")) {

        get("bestTrade").textContent =
            formatMoney(bestTrade);

    }


    if (get("worstTrade")) {

        get("worstTrade").textContent =
            formatMoney(worstTrade);

    }

}


/* =========================================================
   ADD NEW TRADE
   ========================================================= */

const tradeForm = get("tradeForm");

if (tradeForm) {

    tradeForm.addEventListener(
        "submit",
        function(event) {

            event.preventDefault();


            /* ---------- GET VALUES ---------- */

            const date =
                get("tradeDate").value;

            const symbol =
                get("symbol").value
                    .trim()
                    .toUpperCase();

            const direction =
                get("direction").value;

            const entry =
                Number(get("entry").value);

            const exit =
                Number(get("exit").value);

            const quantity =
                Number(get("quantity").value);

            const stopLoss =
                get("stopLoss").value;

            const takeProfit =
                get("takeProfit").value;

            const strategy =
                get("strategy").value;

            const riskReward =
                get("riskReward").value;

            const notes =
                get("notes").value;


            /* ---------- VALIDATION ---------- */

            if (!date ||
                !symbol ||
                !Number.isFinite(entry) ||
                !Number.isFinite(exit) ||
                !Number.isFinite(quantity) ||
                quantity <= 0) {

                alert(
                    "Please enter valid trade information."
                );

                return;

            }


            /* ---------- CALCULATE P/L ---------- */

            const profitLoss =
                calculateProfitLoss(
                    direction,
                    entry,
                    exit,
                    quantity
                );


            /* ---------- CREATE TRADE ---------- */

            const trade = {

                id:
                    Date.now().toString(),

                date:
                    date,

                symbol:
                    symbol,

                direction:
                    direction,

                entry:
                    entry,

                exit:
                    exit,

                quantity:
                    quantity,

                stopLoss:
                    stopLoss,

                takeProfit:
                    takeProfit,

                strategy:
                    strategy,

                riskReward:
                    riskReward,

                notes:
                    notes,

                pl:
                    profitLoss

            };


            /* ---------- ADD TRADE ---------- */

            trades.unshift(trade);


            /* ---------- SAVE ---------- */

            saveTrades();


            /* ---------- UPDATE ---------- */

            updateDashboard();

            displayTrades();

            drawPerformanceChart();


            /* ---------- RESET ---------- */

            tradeForm.reset();

            get("tradeDate").value = today;


            /* ---------- MESSAGE ---------- */

            alert(
                "Trade saved successfully!\n\n" +
                "Symbol: " + symbol +
                "\nDirection: " + direction +
                "\nP/L: " +
                formatMoney(profitLoss)
            );

        }
    );

}


/* =========================================================
   DISPLAY TRADE HISTORY
   ========================================================= */

function displayTrades() {

    const tableBody =
        get("tradeTableBody");

    if (!tableBody) return;


    const searchInput =
        get("searchInput");

    const resultFilter =
        get("resultFilter");


    const search =
        searchInput
            ? searchInput.value
                .trim()
                .toLowerCase()
            : "";


    const filter =
        resultFilter
            ? resultFilter.value
            : "ALL";


    /* ---------- FILTER TRADES ---------- */

    const filteredTrades =
        trades.filter(trade => {

            const matchesSearch =
                trade.symbol
                    .toLowerCase()
                    .includes(search);


            let result;

            if (trade.pl > 0) {

                result = "WIN";

            } else if (trade.pl < 0) {

                result = "LOSS";

            } else {

                result = "BREAKEVEN";

            }


            const matchesFilter =
                filter === "ALL" ||
                filter === result;


            return (
                matchesSearch &&
                matchesFilter
            );

        });


    /* ---------- NO TRADES ---------- */

    if (filteredTrades.length === 0) {

        tableBody.innerHTML = `

            <tr class="empty-row">

                <td colspan="8">

                    ${
                        trades.length === 0
                        ? "No trades yet. Add your first trade above."
                        : "No matching trades found."
                    }

                </td>

            </tr>

        `;

        return;

    }


    /* ---------- CREATE TABLE ---------- */

    tableBody.innerHTML =
        filteredTrades.map(trade => {

            const sideClass =
                trade.direction === "BUY"
                    ? "buy"
                    : "sell";


            const profitClass =
                trade.pl >= 0
                    ? "profit"
                    : "loss";


            return `

                <tr>

                    <td>
                        ${escapeHTML(trade.date)}
                    </td>

                    <td>
                        <strong>
                            ${escapeHTML(trade.symbol)}
                        </strong>
                    </td>

                    <td>

                        <span
                            class="side ${sideClass}">

                            ${trade.direction}

                        </span>

                    </td>

                    <td>
                        ${Number(trade.entry).toFixed(2)}
                    </td>

                    <td>
                        ${Number(trade.exit).toFixed(2)}
                    </td>

                    <td>
                        ${escapeHTML(trade.strategy)}
                    </td>

                    <td class="${profitClass}">

                        ${formatMoney(trade.pl)}

                    </td>

                    <td>

                        <button
                            class="delete-btn"
                            onclick="deleteTrade('${trade.id}')">

                            Delete

                        </button>

                    </td>

                </tr>

            `;

        }).join("");

}


/* =========================================================
   DELETE SINGLE TRADE
   ========================================================= */

function deleteTrade(id) {

    const confirmation =
        confirm(
            "Are you sure you want to delete this trade?"
        );


    if (!confirmation) {
        return;
    }


    trades =
        trades.filter(
            trade => trade.id !== id
        );


    saveTrades();

    updateDashboard();

    displayTrades();

    drawPerformanceChart();

}


/* =========================================================
   SEARCH
   ========================================================= */

const searchInput =
    get("searchInput");

if (searchInput) {

    searchInput.addEventListener(
        "input",
        displayTrades
    );

}


/* =========================================================
   RESULT FILTER
   ========================================================= */

const resultFilter =
    get("resultFilter");

if (resultFilter) {

    resultFilter.addEventListener(
        "change",
        displayTrades
    );

}


/* =========================================================
   CLEAR ALL TRADES
   ========================================================= */

const clearAllButton =
    get("clearAllBtn");

if (clearAllButton) {

    clearAllButton.addEventListener(
        "click",
        function() {

            if (trades.length === 0) {

                alert(
                    "There are no trades to delete."
                );

                return;

            }


            const confirmation =
                confirm(
                    "WARNING!\n\n" +
                    "This will delete ALL trading journal data.\n\n" +
                    "Do you want to continue?"
                );


            if (!confirmation) {
                return;
            }


            trades = [];


            saveTrades();

            updateDashboard();

            displayTrades();

            drawPerformanceChart();


            alert(
                "All trading data has been deleted."
            );

        }
    );

}


/* =========================================================
   PERFORMANCE CHART
   ========================================================= */

function drawPerformanceChart() {

    const canvas =
        get("performanceChart");

    if (!canvas) return;


    const ctx =
        canvas.getContext("2d");


    const rect =
        canvas.getBoundingClientRect();


    const devicePixelRatio =
        window.devicePixelRatio || 1;


    canvas.width =
        rect.width *
        devicePixelRatio;


    canvas.height =
        rect.height *
        devicePixelRatio;


    ctx.scale(
        devicePixelRatio,
        devicePixelRatio
    );


    const width =
        rect.width;

    const height =
        rect.height;


    ctx.clearRect(
        0,
        0,
        width,
        height
    );


    /* ---------- NO DATA ---------- */

    if (trades.length === 0) {

        ctx.fillStyle =
            "#9aa5b8";

        ctx.font =
            "12px Inter, Arial";

        ctx.textAlign =
            "center";

        ctx.fillText(
            "Add trades to see your performance curve",
            width / 2,
            height / 2
        );

        return;

    }


    /* ---------- CUMULATIVE P/L ---------- */

    let cumulative = 0;

    const values = [];


    [...trades]
        .reverse()
        .forEach(trade => {

            cumulative += trade.pl;

            values.push(
                cumulative
            );

        });


    const minimum =
        Math.min(
            0,
            ...values
        );


    const maximum =
        Math.max(
            0,
            ...values
        );


    const range =
        maximum - minimum || 1;


    const padding = {

        left: 45,

        right: 15,

        top: 20,

        bottom: 30

    };


    const chartWidth =
        width -
        padding.left -
        padding.right;


    const chartHeight =
        height -
        padding.top -
        padding.bottom;


    /* =====================================================
       GRID
       ===================================================== */

    ctx.strokeStyle =
        "#edf0f5";

    ctx.lineWidth = 1;


    for (
        let i = 0;
        i <= 4;
        i++
    ) {

        const y =
            padding.top +
            (chartHeight * i / 4);


        ctx.beginPath();

        ctx.moveTo(
            padding.left,
            y
        );

        ctx.lineTo(
            width - padding.right,
            y
        );

        ctx.stroke();

    }


    /* =====================================================
       POSITION FUNCTIONS
       ===================================================== */

    function getX(index) {

        return (
            padding.left +
            (
                index /
                Math.max(
                    values.length - 1,
                    1
                )
            ) *
            chartWidth
        );

    }


    function getY(value) {

        return (
            padding.top +
            (
                (maximum - value) /
                range
            ) *
            chartHeight
        );

    }


    /* =====================================================
       DRAW LINE
       ===================================================== */

    ctx.strokeStyle =
        "#635bff";

    ctx.lineWidth = 3;

    ctx.lineJoin = "round";

    ctx.lineCap = "round";


    ctx.beginPath();


    values.forEach(
        (value, index) => {

            const x =
                getX(index);

            const y =
                getY(value);


            if (index === 0) {

                ctx.moveTo(
                    x,
                    y
                );

            } else {

                ctx.lineTo(
                    x,
                    y
                );

            }

        }
    );


    ctx.stroke();


    /* =====================================================
       DRAW POINTS
       ===================================================== */

    values.forEach(
        (value, index) => {

            const x =
                getX(index);

            const y =
                getY(value);


            ctx.fillStyle =
                "#635bff";


            ctx.beginPath();


            ctx.arc(
                x,
                y,
                4,
                0,
                Math.PI * 2
            );


            ctx.fill();

        }
    );


    /* =====================================================
       CHART LABELS
       ===================================================== */

    ctx.fillStyle =
        "#7f8a9e";

    ctx.font =
        "10px Inter, Arial";

    ctx.textAlign =
        "left";


    ctx.fillText(
        formatMoney(maximum),
        5,
        padding.top + 5
    );


    ctx.fillText(
        formatMoney(minimum),
        5,
        height - padding.bottom
    );

}


/* =========================================================
   HTML SECURITY
   ========================================================= */

function escapeHTML(value) {

    return String(value)
        .replace(
            /[&<>"']/g,
            function(character) {

                const characters = {

                    "&": "&amp;",

                    "<": "&lt;",

                    ">": "&gt;",

                    '"': "&quot;",

                    "'": "&#039;"

                };


                return characters[
                    character
                ];

            }
        );

}


/* =========================================================
   WINDOW RESIZE
   ========================================================= */

window.addEventListener(
    "resize",
    drawPerformanceChart
);


/* =========================================================
   INITIAL LOAD
   ========================================================= */

updateDashboard();

displayTrades();

drawPerformanceChart();