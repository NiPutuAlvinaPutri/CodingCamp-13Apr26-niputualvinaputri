const form = document.getElementById("form");
const list = document.getElementById("list");
const balance = document.getElementById("balance");
const monthly = document.getElementById("monthly");
const toggleTheme = document.getElementById("toggleTheme");

const customCategory = document.getElementById("customCategory");
const categorySelect = document.getElementById("category");

let transactions = JSON.parse(localStorage.getItem("data")) || [];
let chart;

// DARK MODE
toggleTheme.addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

// SHOW CUSTOM CATEGORY INPUT
categorySelect.addEventListener("change", () => {
  if (categorySelect.value === "Other") {
    customCategory.style.display = "block";
  } else {
    customCategory.style.display = "none";
    customCategory.value = "";
  }
});

// ADD TRANSACTION
form.addEventListener("submit", function(e) {
  e.preventDefault();

  const name = document.getElementById("name").value;
  const amount = document.getElementById("amount").value;

  let category = categorySelect.value;

  if (category === "Other") {
    if (!customCategory.value) {
      alert("Please enter custom category");
      return;
    }
    category = customCategory.value;
  }

  if (!name || !amount || !category) {
    alert("All fields required!");
    return;
  }

  const data = {
    id: Date.now(),
    name,
    amount: parseFloat(amount),
    category,
    date: new Date().toISOString()
  };

  transactions.push(data);
  saveData();
  render();
  form.reset();
  customCategory.style.display = "none";
});

// DELETE
function deleteItem(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveData();
  render();
}

// SAVE
function saveData() {
  localStorage.setItem("data", JSON.stringify(transactions));
}

// RENDER
function render() {
  list.innerHTML = "";

  let total = 0;
  let monthlyTotal = 0;
  const currentMonth = new Date().getMonth();

  transactions.forEach(t => {
    total += t.amount;

    const tMonth = new Date(t.date).getMonth();
    if (tMonth === currentMonth) {
      monthlyTotal += t.amount;
    }

    const li = document.createElement("li");

    if (t.amount > 100) {
      li.classList.add("over-limit");
    }

    li.innerHTML = `
      ${t.name} - $${t.amount.toFixed(2)} (${t.category})
      <span onclick="deleteItem(${t.id})">✖</span>
    `;

    list.appendChild(li);
  });

  balance.innerText = total.toFixed(2);
  monthly.innerText = monthlyTotal.toFixed(2);

  updateChart();
}

// CHART (support dynamic category)
function updateChart() {
  const categories = {};

  transactions.forEach(t => {
    if (!categories[t.category]) {
      categories[t.category] = 0;
    }
    categories[t.category] += t.amount;
  });

  if (chart) chart.destroy();

  chart = new Chart(document.getElementById("chart"), {
    type: "pie",
    data: {
      labels: Object.keys(categories),
      datasets: [{
        data: Object.values(categories)
      }]
    }
  });
}

// INIT
render();