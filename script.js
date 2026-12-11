
function showMessage() {
    alert("Restaurant Management System is working!");
}


// Food Menu

let foodItems = JSON.parse(localStorage.getItem("restaurantFoods")) || [];

function saveFood() {
    localStorage.setItem("restaurantFoods", JSON.stringify(foodItems));
}

function displayFood() {
    let table = document.getElementById("foodList");
    table.innerHTML = "";

    foodItems.forEach(function(food, index) {
        let row = table.insertRow();
        row.insertCell(0).textContent = food.name;
        row.insertCell(1).textContent = "£" + food.price;

        let actionCell = row.insertCell(2);
        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.onclick = function() {
            if (confirm("Delete this food item?")) {
                foodItems.splice(index, 1);
                saveFood();
                displayFood();
                populateFoodDropdown();
            }
        };

        actionCell.appendChild(deleteButton);
    });

    document.getElementById("foodCount").textContent = foodItems.length;
}

function addFood() {
    let name = document.getElementById("foodName").value.trim();
    let price = Number(document.getElementById("foodPrice").value);

    if (name === "" || !Number.isFinite(price) || price <= 0) {
        alert("Please enter a food name and a valid price!");
        return;
    }

    foodItems.push({ name: name, price: price.toFixed(2) });

    saveFood();
    displayFood();
    populateFoodDropdown();

    document.getElementById("foodName").value = "";
    document.getElementById("foodPrice").value = "";

    alert("Food item added successfully!");
}


// Customer Orders

let orders = JSON.parse(localStorage.getItem("restaurantOrders")) || [];

function saveOrders() {
    localStorage.setItem("restaurantOrders", JSON.stringify(orders));
}

function populateFoodDropdown() {
    let dropdown = document.getElementById("orderFood");
    dropdown.innerHTML = "";

    let defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Select food item";
    dropdown.appendChild(defaultOption);

    foodItems.forEach(function(food, index) {
        let option = document.createElement("option");
        option.value = index;
        option.textContent = food.name + " - £" + food.price;
        dropdown.appendChild(option);
    });
}

function addOrder() {
    let customerName = document.getElementById("customerName").value.trim();
    let foodIndex = document.getElementById("orderFood").value;
    let quantity = Number(document.getElementById("orderQuantity").value);

    if (customerName === "") {
        alert("Please enter the customer name!");
        return;
    }

    if (foodIndex === "" || !foodItems[foodIndex]) {
        alert("Please select a food item!");
        return;
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
        alert("Please enter a valid quantity!");
        return;
    }

    let selectedFood = foodItems[foodIndex];
    let totalPrice = Number(selectedFood.price) * quantity;

    orders.push({
        customer: customerName,
        food: selectedFood.name,
        quantity: quantity,
        unitPrice: selectedFood.price,
        total: totalPrice.toFixed(2),
        status: "Pending",
        date: new Date().toLocaleDateString("en-GB")
    });

    saveOrders();
    displayOrders();

    document.getElementById("customerName").value = "";
    document.getElementById("orderFood").value = "";
    document.getElementById("orderQuantity").value = 1;

    alert("Customer order added successfully!");
}

function displayOrders() {
    let table = document.getElementById("orderList");
    table.innerHTML = "";

    orders.forEach(function(order, index) {
        let row = table.insertRow();

        row.insertCell(0).textContent = order.customer;
        row.insertCell(1).textContent = order.food;
        row.insertCell(2).textContent = order.quantity;
        row.insertCell(3).textContent = "£" + order.total;

        let statusCell = row.insertCell(4);
        let statusDropdown = document.createElement("select");
        statusDropdown.className = "status-select";

        ["Pending", "Preparing", "Completed"].forEach(function(status) {
            let option = document.createElement("option");
            option.value = status;
            option.textContent = status;
            option.selected = order.status === status;
            statusDropdown.appendChild(option);
        });

        statusDropdown.onchange = function() {
            updateOrderStatus(index, statusDropdown.value);
        };

        statusCell.appendChild(statusDropdown);
        row.insertCell(5).textContent = order.date;

        let actionCell = row.insertCell(6);
        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.onclick = function() {
            if (confirm("Delete this order?")) {
                orders.splice(index, 1);
                saveOrders();
                displayOrders();
            }
        };

        actionCell.appendChild(deleteButton);
    });

    document.getElementById("orderCount").textContent = orders.length;
    document.getElementById("emptyOrders").style.display =
        orders.length === 0 ? "block" : "none";
}

function updateOrderStatus(index, newStatus) {
    orders[index].status = newStatus;
    saveOrders();
    displayOrders();
}


// Restaurant Tables

let restaurantTables = JSON.parse(localStorage.getItem("restaurantTables"));

if (!Array.isArray(restaurantTables)) {
    restaurantTables = [];

    for (let i = 1; i <= 12; i++) {
        restaurantTables.push({
            name: "Table " + i,
            status: "Available"
        });
    }

    localStorage.setItem("restaurantTables", JSON.stringify(restaurantTables));
}

function saveTables() {
    localStorage.setItem("restaurantTables", JSON.stringify(restaurantTables));
}

function displayTables() {
    let tableGrid = document.getElementById("tableGrid");
    tableGrid.innerHTML = "";

    let available = 0;
    let occupied = 0;

    restaurantTables.forEach(function(table, index) {
        let card = document.createElement("div");
        card.className = "restaurant-table";

        let tableName = document.createElement("h3");
        tableName.textContent = table.name;

        let statusText = document.createElement("p");
        statusText.textContent = table.status;

        if (table.status === "Available") {
            statusText.className = "available-status";
            available++;
        } else {
            statusText.className = "occupied-status";
            occupied++;
        }

        let statusButton = document.createElement("button");
        statusButton.textContent =
            table.status === "Available" ? "Occupy Table" : "Make Available";

        statusButton.onclick = function() {
            table.status = table.status === "Available" ? "Occupied" : "Available";
            saveTables();
            displayTables();
            populateReservationTables();
        };

        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-table";

        deleteButton.onclick = function() {
            if (confirm("Delete this table?")) {
                restaurantTables.splice(index, 1);
                saveTables();
                displayTables();
                populateReservationTables();
            }
        };

        card.appendChild(tableName);
        card.appendChild(statusText);
        card.appendChild(statusButton);
        card.appendChild(deleteButton);

        tableGrid.appendChild(card);
    });

    document.getElementById("totalTables").textContent = restaurantTables.length;
    document.getElementById("availableTables").textContent = available;
    document.getElementById("occupiedTables").textContent = occupied;
    document.getElementById("tableCount").textContent = restaurantTables.length;
}

function addTable() {
    let tableName = document.getElementById("newTableName").value.trim();

    if (tableName === "") {
        alert("Please enter a table name!");
        return;
    }

    let alreadyExists = restaurantTables.some(function(table) {
        return table.name.toLowerCase() === tableName.toLowerCase();
    });

    if (alreadyExists) {
        alert("This table name already exists!");
        return;
    }

    restaurantTables.push({
        name: tableName,
        status: "Available"
    });

    saveTables();
    displayTables();
    populateReservationTables();

    document.getElementById("newTableName").value = "";
    alert("New table added successfully!");
}


// Reservation Management

let reservations = JSON.parse(
    localStorage.getItem("restaurantReservations")
) || [];

function saveReservations() {
    localStorage.setItem(
        "restaurantReservations",
        JSON.stringify(reservations)
    );
}

function populateReservationTables() {
    let dropdown = document.getElementById("reservationTable");
    dropdown.innerHTML = "";

    let defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Select a table";
    dropdown.appendChild(defaultOption);

    restaurantTables.forEach(function(table) {
        let option = document.createElement("option");
        option.value = table.name;

        option.textContent = table.name +
            (table.status === "Occupied" ? " (Occupied)" : " (Available)");

        option.disabled = table.status === "Occupied";
        dropdown.appendChild(option);
    });
}

function addReservation() {
    let name = document.getElementById("reservationName").value.trim();
    let date = document.getElementById("reservationDate").value;
    let time = document.getElementById("reservationTime").value;
    let guests = Number(document.getElementById("guestCount").value);
    let table = document.getElementById("reservationTable").value;

    if (name === "" || date === "" || time === "" || table === "") {
        alert("Please complete all reservation details!");
        return;
    }

    if (date < new Date().toLocaleDateString("en-CA")) {
        alert("Please select today or a future date!");
        return;
    }

    if (!Number.isInteger(guests) || guests < 1) {
        alert("Please enter a valid number of guests!");
        return;
    }

    let selectedTable = restaurantTables.find(function(item) {
        return item.name === table;
    });

    if (!selectedTable || selectedTable.status === "Occupied") {
        alert("Please select an available table!");
        return;
    }

    let alreadyBooked = reservations.some(function(reservation) {
        return reservation.table === table &&
            reservation.date === date &&
            reservation.time === time;
    });

    if (alreadyBooked) {
        alert("This table is already reserved at that time!");
        return;
    }

    reservations.push({
        name: name,
        date: date,
        time: time,
        guests: guests,
        table: table
    });

    saveReservations();
    displayReservations();

    document.getElementById("reservationName").value = "";
    document.getElementById("reservationDate").value = "";
    document.getElementById("reservationTime").value = "";
    document.getElementById("guestCount").value = "";
    document.getElementById("reservationTable").value = "";

    alert("Reservation added successfully!");
}

function displayReservations() {
    let table = document.getElementById("reservationList");
    table.innerHTML = "";

    reservations.forEach(function(reservation, index) {
        let row = table.insertRow();

        row.insertCell(0).textContent = reservation.name;
        row.insertCell(1).textContent = reservation.date;
        row.insertCell(2).textContent = reservation.time;
        row.insertCell(3).textContent = reservation.guests;
        row.insertCell(4).textContent = reservation.table;

        let actionCell = row.insertCell(5);
        let cancelButton = document.createElement("button");
        cancelButton.textContent = "Cancel";

        cancelButton.onclick = function() {
            if (confirm("Cancel this reservation?")) {
                reservations.splice(index, 1);
                saveReservations();
                displayReservations();
            }
        };

        actionCell.appendChild(cancelButton);
    });

    document.getElementById("emptyReservations").style.display =
        reservations.length === 0 ? "block" : "none";
}


// Load saved information

document.getElementById("reservationDate").min =
    new Date().toLocaleDateString("en-CA");

displayFood();
populateFoodDropdown();
displayOrders();
displayTables();
populateReservationTables();
displayReservations();
