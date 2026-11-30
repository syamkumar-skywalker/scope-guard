let error = document.getElementById("error");
let editId = null;
let submitButton = document.getElementById("submitButton");
let searchProject = document.getElementById("searchProject");
let statusFilter = document.getElementById("statusFilter");

let projects = [

    {
        id:1,
        name: "Restaurant Website",
        client: "GreenLeaf Restaurant",
        budget: 60000,
        cost: 35000,
        status: "Active", 
        scope: [
            "Homepage",
            "Menu page",
            "Contact form",
            "Mobile responsive design"
        ],
        changes: []
    },

    {
        id:2,
        name: "College Website",
        client: "ABC College",
        budget: 40000,
        cost: 25000,
        status: "Active",
        scope: [
            "Home page",
            "About college page",
            "Department pages",
            "Contact page"
        ],
        changes: []
    }

];

let history = [];

function showProjects() {

    let projectList = document.getElementById("projectList");

    projectList.innerHTML = "";

    projects.forEach(function(project) {

        let searchText = searchProject.value.toLowerCase();
        let projectName = project.name.toLowerCase();
        let clientName = project.client.toLowerCase();
    
        if (searchText !== "" && !projectName.includes(searchText) && !clientName.includes(searchText)) {
            return;
        }
    
        if (statusFilter.value !== "All" && project.status !== statusFilter.value) {
            return;
        }
        let projectValue = getProjectValue(project);
        let projectCost = getProjectCost(project);
        let profit = projectValue - projectCost;

        projectList.innerHTML += `
            
            <div class="project">

                <h3>${project.name}</h3>
                <p>Client: ${project.client}</p>
                <p>Budget: ₹${project.budget}</p>
                <p>Current Project Value: ₹${projectValue}</p>
                <p>Estimated Cost: ₹${projectCost}</p>
                <p>Expected Profit: ₹${profit}</p>
                <p>Status: ${project.status}</p>
                <h4>Project Scope</h4>
                    <ul>  
                    ${project.scope.map(function(item, index) {

                        return `
                            <li>
                                ${item}
                    
                                <button onclick="removeScope(${project.id}, ${index})">
                                    Remove
                                </button>
                            </li>
                        `;
                    
                    }).join("")}
                    </ul>  
                    <input type="text" id="scope-${project.id}" placeholder="Add scope item">
                    <button onclick="addScope(${project.id})"> Add Scope </button> 
                <h4>Change Requests</h4>

                    <input type="text" id="change-${project.id}" placeholder="Describe requested change">
                    <input type="number" id="hours-${project.id}" placeholder="Estimated hours">
                    <input type="number" id="actual-hours-${project.id}" placeholder="Actual hours">
                    <input type="number" id="rate-${project.id}" placeholder="Hourly rate">
                    <input type="number" id="cost-${project.id}" placeholder="Estimated development cost">

                    <button onclick="addChange(${project.id})"> Request Change </button>
                    <ul>

                         ${project.changes.map(function(change) {

                        return `
                        <li>

                            <strong>${change.description}</strong>
                        
                            <br>

                            Estimated Hours: ${change.hours}
                          
                            <br>
                         
                            Actual Hours: ${change.actualHours}

                            <br>

                            Hour Variance: ${getHourVariance(change)} hours

                            Rate: ₹${change.rate}
                        
                            <br>
                        
                            Additional Cost: ₹${change.additionalCost}
                        
                            <br>

                            Estimated Development Cost: ₹${change.estimatedCost}
                            <br>

                            Approval: ${change.approvalRequired}

                            <br>
                        
                            Status: ${change.status}
                        
                            <br>
                        
                            <button onclick="approveChange(${project.id}, ${change.id})"> Approve </button>
                        
                            <button onclick="rejectChange(${project.id}, ${change.id})"> Reject </button>
                        
                        </li>
                         `;

                        }).join("")}

                    </ul>

                <button onclick="editProject(${project.id})"> Edit </button>
                <button onclick="deleteProject(${project.id})"> Delete </button>

            </div>

        `;

    });

}


showProjects();


let projectForm = document.getElementById("projectForm");

projectForm.addEventListener("submit", function(event) {

    event.preventDefault();
    error.textContent = "";
    let name = document.getElementById("projectName").value;
    let client = document.getElementById("clientName").value;
    let budget = Number(document.getElementById("projectBudget").value);
    let cost = Number(document.getElementById("projectCost").value);

    if (name === "") {
        error.textContent = "Please enter a project name.";
        return;
    }
    if (client === "") {
        error.textContent = "Please enter a client name.";
        return;
    }
    if (budget <= 0) {
        error.textContent = "Budget must be greater than 0.";
        return;
    }
    if (cost <= 0) {
        error.textContent = "Estimated cost must be greater than 0.";
        return;
    }
    if (cost > budget) {
        error.textContent = "Estimated cost cannot be greater than the budget.";
        return;
    }

    let newProject = {
        
        id: Date.now(),
        name: name,
        client: client,
        budget: budget,
        cost: cost,
        status: "Active",
        scope: [],
        changes: []
    
    };

    if (editId === null) {
        projects.push(newProject);
    
    } else {
    
        let project = projects.find(function(project) {
            return project.id === editId;
        });
    
        project.name = name;
        project.client = client;
        project.budget = budget;
        project.cost = cost;
    
    }
    
    
    showProjects();
    projectForm.reset();
    editId = null;
    submitButton.textContent = "Add Project";
});



function deleteProject(id) {

    projects = projects.filter(function(project) {

        return project.id !== id;

    });

    showProjects();
}



function editProject(id) {

    let project = projects.find(function(project) {

        return project.id === id;

    });

    editId = id;
    submitButton.textContent = "Update Project";
    document.getElementById("projectName").value = project.name;
    document.getElementById("clientName").value = project.client;
    document.getElementById("projectBudget").value = project.budget;
    document.getElementById("projectCost").value = project.cost;

}

searchProject.addEventListener("input", function() {
    showProjects();
});


statusFilter.addEventListener("change", function() {
    showProjects();
});

function addScope(id) {

    let project = projects.find(function(project) {

        return project.id === id;

    });

    let input = document.getElementById("scope-" + id);
    let item = input.value.trim();
    if (item === "") {

        return;

    }

    project.scope.push(item);
    showProjects();

}

function removeScope(projectId, scopeIndex) {

    let project = projects.find(function(project) {

        return project.id === projectId;

    });

    project.scope.splice(scopeIndex, 1);

    showProjects();

}

function addChange(id) {

    let project = projects.find(function(project) {

        return project.id === id;

    });

    let input = document.getElementById("change-" + id);
    let hoursInput = document.getElementById("hours-" + id);
    let actualHoursInput = document.getElementById("actual-hours-" + id);
    let rateInput = document.getElementById("rate-" + id);
    let costInput = document.getElementById("cost-" + id);
    let description = input.value.trim();
    let hours = Number(hoursInput.value);
    let actualHours = Number(actualHoursInput.value);
    let rate = Number(rateInput.value);
    let estimatedCost = Number(costInput.value);

    if (description === "") {
    
        return;
    
    }
    if (hours <= 0) {
    
        return;
    
    }
    if (actualHours < 0) {

        return;
    
    }
    if (estimatedCost <= 0) {

        return;
    
    }
    if (rate <= 0) {
    
        return;
    
    }

    let additionalCost = hours * rate;
    let approvalRequired = "Normal";

    if (additionalCost > 5000) {

        approvalRequired = "Additional Approval";
    
    }

    let newChange = {

        id: Date.now(),
        description: description,
        hours: hours,
        actualHours: actualHours,
        rate: rate,
        additionalCost: additionalCost,
        estimatedCost: estimatedCost,
        approvalRequired: approvalRequired,
        status: "Pending"

    };

    project.changes.push(newChange);
    addHistory("Change request created: " + description);
    showProjects();

}

function approveChange(projectId, changeId) {

    let project = projects.find(function(project) {

        return project.id === projectId;

    });

    let change = project.changes.find(function(change) {

        return change.id === changeId;

    });

    change.status = "Approved";
    addHistory("Change approved: " + change.description);
    showProjects();

}

function rejectChange(projectId, changeId) {

    let project = projects.find(function(project) {

        return project.id === projectId;

    });

    let change = project.changes.find(function(change) {

        return change.id === changeId;

    });

    change.status = "Rejected";
    addHistory("Change rejected: " + change.description);
    showProjects();

}

function getProjectValue(project) {

    let value = project.budget;

    project.changes.forEach(function(change) {

        if (change.status === "Approved") {

            value = value + change.additionalCost;

        }

    });

    return value;

}

function getProjectCost(project) {

    let cost = project.cost;

    project.changes.forEach(function(change) {

        if (change.status === "Approved") {

            cost = cost + change.estimatedCost;

        }

    });

    return cost;

}

function getHourVariance(change) {

    return change.actualHours - change.hours;

}


function showDashboard() {

    let totalProjects = projects.length;
    let activeProjects = 0;
    let pendingChanges = 0;
    let totalValue = 0;
    let totalProfit = 0;

    projects.forEach(function(project) {

        if (project.status === "Active") {

            activeProjects++;

        }

        project.changes.forEach(function(change) {

            if (change.status === "Pending") {

                pendingChanges++;

            }

        });


        let projectValue = getProjectValue(project);
        let projectCost = getProjectCost(project);
        let projectProfit = projectValue - projectCost;
        totalValue = totalValue + projectValue;
        totalProfit = totalProfit + projectProfit;

    });

    document.getElementById("totalProjects").textContent = totalProjects;
    document.getElementById("activeProjects").textContent = activeProjects;
    document.getElementById("pendingChanges").textContent = pendingChanges;
    document.getElementById("totalValue").textContent = "₹" + totalValue;
    document.getElementById("totalProfit").textContent = "₹" + totalProfit;

}

function addHistory(action) {

    let newHistory = {

        action: action,

        date: new Date()

    };

    history.push(newHistory);
}

function showHistory() {

    let historyList = document.getElementById("historyList");

    historyList.innerHTML = "";

    history.forEach(function(item) {

        historyList.innerHTML += `
            
            <p>
                ${item.action}
                - ${item.date.toLocaleString()}
            </p>

        `;

    });

}
showProjects();
showDashboard();
showHistory();