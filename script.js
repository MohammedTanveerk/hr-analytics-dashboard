function login() {
    window.location.href = "dashboard.html";
}

window.onload = loadDashboard;

// LOAD DATASET
function loadDataset(event) {
    let file = event.target.files[0];
    let reader = new FileReader();

    reader.onload = function (e) {
        let rows = e.target.result.split("\n");
        let employees = [];

        for (let i = 1; i < rows.length; i++) {
            let cols = rows[i].split(",");

            if (cols.length >= 9) {
                employees.push({
                    id: cols[0],
                    name: cols[1],
                    age: Number(cols[2]),
                    dept: cols[3],
                    salary: Number(cols[4]) || 0,
                    experience: Number(cols[5]),
                    satisfaction: Number(cols[6]) || 0,
                    attrition: cols[7] ? cols[7].trim() : "No",
                    salaryGroup: cols[8]
                });
            }
        }

        localStorage.setItem("employees", JSON.stringify(employees));
        alert("Dataset Loaded!");
        loadDashboard();
    };

    reader.readAsText(file);
}

// ADD EMPLOYEE
function addEmployee() {
    let employees = JSON.parse(localStorage.getItem("employees")) || [];

    employees.push({
        id: Date.now(),
        name: name.value,
        age: Number(age.value),
        dept: dept.value,
        salary: Number(salary.value),
        satisfaction: Number(satisfaction.value),
        attrition: "No",
        experience: 1,
        salaryGroup: "Medium"
    });

    localStorage.setItem("employees", JSON.stringify(employees));
    loadDashboard();
}

// DASHBOARD
function loadDashboard() {

    let employees = JSON.parse(localStorage.getItem("employees")) || [];

    document.getElementById("totalEmp").innerText = employees.length;

    let totalSalary = 0, left = 0, deptCount = {};

    employees.forEach(e => {
        let salary = Number(e.salary) || 0;
        totalSalary += salary;

        if (e.attrition === "Yes") left++;

        deptCount[e.dept] = (deptCount[e.dept] || 0) + 1;
    });

    let avg = employees.length ? Math.round(totalSalary / employees.length) : 0;
    let rate = employees.length ? ((left / employees.length) * 100).toFixed(1) : 0;

    document.getElementById("avgSalary").innerText = avg;
    document.getElementById("attritionRate").innerText = rate + "%";

    displayEmployees(employees);
    showRisk(employees);
    createCharts(deptCount, left, employees.length);

    generateInsights(employees, rate, avg);
    generateAlerts(employees);
}

// CHARTS
function createCharts(deptCount, left, total) {

    if (window.bar) window.bar.destroy();
    if (window.pie) window.pie.destroy();

    let labels = Object.keys(deptCount);
    let values = Object.values(deptCount);

    window.bar = new Chart(barChart, {
        type: 'bar',
        data: { labels, datasets: [{ data: values }] },
        options: { responsive: true, maintainAspectRatio: false }
    });

    window.pie = new Chart(pieChart, {
        type: 'pie',
        data: {
            labels: ["Left", "Stayed"],
            datasets: [{ data: [left, total - left] }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });
}

// DISPLAY + HIGHLIGHT
function displayEmployees(data) {
    let html = "";

    data.forEach(e => {
        let risk = (e.salary < 30000 && e.satisfaction <= 2);

        html += `<div style="border-left:5px solid ${risk ? 'red' : 'green'};">
        ${e.name} (${e.dept}) - ₹${e.salary}
        <button onclick="deleteEmployee('${e.id}')">Delete</button>
        </div>`;
    });

    employeeList.innerHTML = html;
}

// DELETE
function deleteEmployee(id) {
    let employees = JSON.parse(localStorage.getItem("employees")) || [];
    employees = employees.filter(e => e.id != id);
    localStorage.setItem("employees", JSON.stringify(employees));
    loadDashboard();
}

// SEARCH
function searchEmployee() {
    let text = search.value.toLowerCase();
    let employees = JSON.parse(localStorage.getItem("employees")) || [];

    displayEmployees(employees.filter(e =>
        e.name.toLowerCase().includes(text)
    ));
}

// RISK
function showRisk(employees) {
    let risky = employees.filter(e =>
        e.salary < 30000 && e.satisfaction <= 2
    );

    riskList.innerHTML = risky.map(e =>
        `<p style="color:red;">⚠ ${e.name}</p>`
    ).join("");
}

// INSIGHTS
function generateInsights(employees, rate, avg) {

    let text = "";

    if (rate > 30) text += "⚠ High attrition detected.<br>";
    if (avg < 30000) text += "💰 Low salary levels.<br>";

    insights.innerHTML = text || "All metrics stable.";
}

// ALERTS
function generateAlerts(employees) {

    let risky = employees.filter(e =>
        e.salary < 30000 && e.satisfaction <= 2
    );

    alerts.innerHTML = risky.length > 0
        ? `⚠ ${risky.length} employees at risk`
        : "No alerts";
}

// PREDICT
function predict() {
    let result = (p_salary.value < 30000 && p_sat.value <= 2)
        ? "⚠ High Risk"
        : "✅ Low Risk";

    result.innerText = result;
}

// EXPORT
function exportData() {
    let employees = JSON.parse(localStorage.getItem("employees")) || [];

    let csv = "Name,Dept,Salary\n";
    employees.forEach(e => {
        csv += `${e.name},${e.dept},${e.salary}\n`;
    });

    let a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv]));
    a.download = "HR_Report.csv";
    a.click();
}