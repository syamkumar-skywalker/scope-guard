import { useEffect, useState } from "react";
import Dashboard from "./components/Dashboard";
import ProjectForm from "./components/ProjectForm";
import ProjectList from "./components/ProjectList";
import History from "./components/History";

function App() {

    const [projects, setProjects] = useState([]);
    const [history, setHistory] = useState([]);

    const [name, setName] = useState("");
    const [client, setClient] = useState("");
    const [budget, setBudget] = useState("");
    const [cost, setCost] = useState("");

    const [editId, setEditId] = useState(null);
    const [searchProject, setSearchProject] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");


    useEffect(function() {
        loadProjects();
        loadHistory();
    }, []);


    function loadProjects() {

        fetch("http://localhost:5000/api/projects")
            .then(function(response) {
                return response.json();
            })
            .then(function(data) {
                setProjects(data);
            })
            .catch(function(error) {
                console.log(error);
            });
    }


    function loadHistory() {

        fetch("http://localhost:5000/api/history")
            .then(function(response) {
                return response.json();
            })
            .then(function(data) {
                setHistory(data);
            })
            .catch(function(error) {
                console.log(error);
            });
    }


    function addProject(event) {

        event.preventDefault();

        if (name.trim() === "" || client.trim() === "" || budget === "" || cost === "") {
            alert("Please fill all fields.");
            return;
        }

        let project = {
            name: name,
            client: client,
            budget: Number(budget),
            cost: Number(cost)
        };


        if (editId === null) {

            fetch("http://localhost:5000/api/projects", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(project)
            })
            .then(function(response) {
                return response.json();
            })
            .then(function() {
                loadProjects();
                loadHistory();
                clearForm();
            });

        } else {

            fetch("http://localhost:5000/api/projects/" + editId, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(project)
            })
            .then(function(response) {
                return response.json();
            })
            .then(function() {
                loadProjects();
                loadHistory();
                clearForm();
            });
        }
    }


    function clearForm() {

        setName("");
        setClient("");
        setBudget("");
        setCost("");
        setEditId(null);
    }


    function editProject(id) {

        let project = projects.find(function(item) {
            return item.id === id;
        });

        setName(project.name);
        setClient(project.client);
        setBudget(project.budget);
        setCost(project.cost);
        setEditId(id);
    }


    function deleteProject(id) {

        fetch("http://localhost:5000/api/projects/" + id, {
            method: "DELETE"
        })
        .then(function(response) {
            return response.json();
        })
        .then(function() {
            loadProjects();
            loadHistory();
        });
    }


    function updateStatus(id, status) {

        fetch("http://localhost:5000/api/projects/" + id + "/status", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                status: status
            })
        })
        .then(function(response) {
            return response.json();
        })
        .then(function() {
            loadProjects();
            loadHistory();
        });
    }


    function addScope(id) {

        let item = prompt("Enter scope item:");

        if (item === null || item.trim() === "") {
            return;
        }

        fetch("http://localhost:5000/api/projects/" + id + "/scope", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                item: item
            })
        })
        .then(function(response) {
            return response.json();
        })
        .then(function() {
            loadProjects();
            loadHistory();
        });
    }


    function removeScope(projectId, scopeId) {

        fetch("http://localhost:5000/api/scope/" + scopeId, {
            method: "DELETE"
        })
        .then(function(response) {
            return response.json();
        })
        .then(function() {
            loadProjects();
            loadHistory();
        });
    }


    function addChange(id) {

        let description = prompt("Enter change description:");

        if (description === null || description.trim() === "") {
            return;
        }

        let hours = Number(prompt("Estimated hours:"));

        if (isNaN(hours) || hours <= 0) {
            return;
        }

        let actualHours = Number(prompt("Actual hours:"));

        if (isNaN(actualHours) || actualHours < 0) {
            return;
        }

        let rate = Number(prompt("Hourly rate:"));

        if (isNaN(rate) || rate <= 0) {
            return;
        }

        fetch("http://localhost:5000/api/projects/" + id + "/changes", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                description: description,
                estimatedHours: hours,
                actualHours: actualHours,
                rate: rate
            })
        })
        .then(function(response) {
            return response.json();
        })
        .then(function() {
            loadProjects();
            loadHistory();
        });
    }


    function approveChange(projectId, changeId) {

        fetch("http://localhost:5000/api/projects/" + projectId + "/changes/" + changeId + "/approve", {
            method: "PUT"
        })
        .then(function(response) {
            return response.json();
        })
        .then(function() {
            loadProjects();
            loadHistory();
        });
    }


    function rejectChange(projectId, changeId) {

        fetch("http://localhost:5000/api/projects/" + projectId + "/changes/" + changeId + "/reject", {
            method: "PUT"
        })
        .then(function(response) {
            return response.json();
        })
        .then(function() {
            loadProjects();
            loadHistory();
        });
    }


    function getProjectValue(project) {

        let additionalCost = 0;

        project.changes.forEach(function(change) {

            if (change.status === "Approved") {
                additionalCost += Number(change.additional_cost);
            }

        });

        return Number(project.budget) + additionalCost;
    }


    function getProjectCost(project) {

        let additionalCost = 0;

        project.changes.forEach(function(change) {

            if (change.status === "Approved") {
                additionalCost += Number(change.estimated_cost);
            }

        });

        return Number(project.cost) + additionalCost;
    }


    function getHourVariance(change) {

        return Number(change.actual_hours) - Number(change.estimated_hours);
    }


    let totalProjects = projects.length;


    let activeProjects = projects.filter(function(project) {
        return project.status === "Active";
    }).length;


    let pendingChanges = 0;

    projects.forEach(function(project) {

        project.changes.forEach(function(change) {

            if (change.status === "Pending") {
                pendingChanges++;
            }

        });

    });


    let totalValue = 0;
    let totalProfit = 0;


    projects.forEach(function(project) {

        let projectValue = getProjectValue(project);
        let projectCost = getProjectCost(project);

        totalValue += projectValue;
        totalProfit += projectValue - projectCost;

    });


    return (

        <div className="app">

            <header className="page-header">
                <h1>ScopeGuard</h1>
                <p>Project Scope & Change Request Management</p>
            </header>


            <Dashboard
                totalProjects={totalProjects}
                activeProjects={activeProjects}
                pendingChanges={pendingChanges}
                totalValue={totalValue}
                totalProfit={totalProfit}
            />


            <ProjectForm
                name={name}
                client={client}
                budget={budget}
                cost={cost}
                editId={editId}
                setName={setName}
                setClient={setClient}
                setBudget={setBudget}
                setCost={setCost}
                addProject={addProject}
            />


            <ProjectList
                projects={projects}
                searchProject={searchProject}
                setSearchProject={setSearchProject}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                getProjectValue={getProjectValue}
                getProjectCost={getProjectCost}
                getHourVariance={getHourVariance}
                addScope={addScope}
                removeScope={removeScope}
                addChange={addChange}
                approveChange={approveChange}
                rejectChange={rejectChange}
                editProject={editProject}
                deleteProject={deleteProject}
                updateStatus={updateStatus}
            />


            <History history={history} />

        </div>
    );
}

export default App;