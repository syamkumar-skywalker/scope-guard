const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());


app.get("/", function(req, res) {
    res.send("ScopeGuard backend is running.");
});


function addHistory(action) {

    let sql = "INSERT INTO activity_history (action) VALUES (?)";

    db.query(sql, [action], function(error) {

        if (error) {
            console.log("Failed to save history.");
        }

    });
}


app.get("/api/projects", function(req, res) {

    let sql = "SELECT * FROM projects ORDER BY id DESC";

    db.query(sql, function(error, projects) {

        if (error) {
            res.status(500).json({ error: "Failed to get projects." });
            return;
        }

        if (projects.length === 0) {
            res.json([]);
            return;
        }

        let completed = 0;

        projects.forEach(function(project) {

            project.scope = [];
            project.changes = [];

            db.query(
                "SELECT * FROM scope_items WHERE project_id = ?",
                [project.id],
                function(scopeError, scopeItems) {

                    if (scopeError) {
                        res.status(500).json({ error: "Failed to get scope." });
                        return;
                    }

                    project.scope = scopeItems;

                    db.query(
                        "SELECT * FROM change_requests WHERE project_id = ?",
                        [project.id],
                        function(changeError, changes) {

                            if (changeError) {
                                res.status(500).json({ error: "Failed to get changes." });
                                return;
                            }

                            project.changes = changes;

                            completed++;

                            if (completed === projects.length) {
                                res.json(projects);
                            }

                        }
                    );

                }
            );

        });

    });
});


app.post("/api/projects", function(req, res) {

    let name = req.body.name;
    let client = req.body.client;
    let budget = Number(req.body.budget);
    let cost = Number(req.body.cost);

    if (!name || !client || isNaN(budget) || isNaN(cost)) {
        res.status(400).json({ error: "Invalid project data." });
        return;
    }

    if (budget < 0 || cost < 0) {
        res.status(400).json({ error: "Budget and cost cannot be negative." });
        return;
    }

    let sql = "INSERT INTO projects (name, client, budget, cost) VALUES (?, ?, ?, ?)";

    db.query(sql, [name, client, budget, cost], function(error, result) {

        if (error) {
            res.status(500).json({ error: "Failed to create project." });
            return;
        }

        addHistory("Created project: " + name);

        res.json({
            message: "Project created.",
            id: result.insertId
        });

    });
});


app.put("/api/projects/:id", function(req, res) {

    let id = req.params.id;

    let name = req.body.name;
    let client = req.body.client;
    let budget = Number(req.body.budget);
    let cost = Number(req.body.cost);

    if (!name || !client || isNaN(budget) || isNaN(cost)) {
        res.status(400).json({ error: "Invalid project data." });
        return;
    }

    if (budget < 0 || cost < 0) {
        res.status(400).json({ error: "Budget and cost cannot be negative." });
        return;
    }

    let sql = "UPDATE projects SET name = ?, client = ?, budget = ?, cost = ? WHERE id = ?";

    db.query(sql, [name, client, budget, cost, id], function(error) {

        if (error) {
            res.status(500).json({ error: "Failed to update project." });
            return;
        }

        addHistory("Updated project: " + name);

        res.json({
            message: "Project updated."
        });

    });
});


app.put("/api/projects/:id/status", function(req, res) {

    let id = req.params.id;
    let status = req.body.status;

    if (status !== "Active" && status !== "Completed") {
        res.status(400).json({ error: "Invalid project status." });
        return;
    }

    let sql = "UPDATE projects SET status = ? WHERE id = ?";

    db.query(sql, [status, id], function(error) {

        if (error) {
            res.status(500).json({ error: "Failed to update project status." });
            return;
        }

        addHistory("Changed project status to: " + status);

        res.json({
            message: "Project status updated."
        });

    });
});


app.delete("/api/projects/:id", function(req, res) {

    let id = req.params.id;

    let sql = "DELETE FROM projects WHERE id = ?";

    db.query(sql, [id], function(error) {

        if (error) {
            res.status(500).json({ error: "Failed to delete project." });
            return;
        }

        addHistory("Deleted project");

        res.json({
            message: "Project deleted."
        });

    });
});


app.post("/api/projects/:id/scope", function(req, res) {

    let projectId = req.params.id;
    let item = req.body.item;

    if (!item || item.trim() === "") {
        res.status(400).json({ error: "Scope item is required." });
        return;
    }

    let sql = "INSERT INTO scope_items (project_id, item) VALUES (?, ?)";

    db.query(sql, [projectId, item], function(error, result) {

        if (error) {
            res.status(500).json({ error: "Failed to add scope." });
            return;
        }

        addHistory("Added scope: " + item);

        res.json({
            message: "Scope added.",
            id: result.insertId
        });

    });
});


app.delete("/api/scope/:id", function(req, res) {

    let id = req.params.id;

    let sql = "DELETE FROM scope_items WHERE id = ?";

    db.query(sql, [id], function(error) {

        if (error) {
            res.status(500).json({ error: "Failed to remove scope." });
            return;
        }

        addHistory("Removed scope");

        res.json({
            message: "Scope removed."
        });

    });
});


app.post("/api/projects/:id/changes", function(req, res) {

    let projectId = req.params.id;

    let description = req.body.description;
    let estimatedHours = Number(req.body.estimatedHours);
    let actualHours = Number(req.body.actualHours);
    let rate = Number(req.body.rate);

    if (!description || description.trim() === "") {
        res.status(400).json({ error: "Change description is required." });
        return;
    }

    if (isNaN(estimatedHours) || estimatedHours <= 0) {
        res.status(400).json({ error: "Estimated hours must be greater than zero." });
        return;
    }

    if (isNaN(actualHours) || actualHours < 0) {
        res.status(400).json({ error: "Actual hours cannot be negative." });
        return;
    }

    if (isNaN(rate) || rate <= 0) {
        res.status(400).json({ error: "Hourly rate must be greater than zero." });
        return;
    }

    let additionalCost = estimatedHours * rate;
    let estimatedCost = estimatedHours * rate;

    let approvalRequired = "Normal";

    if (additionalCost > 5000) {
        approvalRequired = "Additional Approval";
    }

    let sql = `
        INSERT INTO change_requests
        (project_id, description, estimated_hours, actual_hours, hourly_rate, additional_cost, estimated_cost, approval_required)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            projectId,
            description,
            estimatedHours,
            actualHours,
            rate,
            additionalCost,
            estimatedCost,
            approvalRequired
        ],
        function(error, result) {

            if (error) {
                res.status(500).json({ error: "Failed to create change request." });
                return;
            }

            addHistory("Created change request: " + description);

            res.json({
                message: "Change request created.",
                id: result.insertId
            });

        }
    );
});


app.put("/api/projects/:projectId/changes/:changeId/approve", function(req, res) {

    let changeId = req.params.changeId;

    let sql = "UPDATE change_requests SET status = 'Approved' WHERE id = ?";

    db.query(sql, [changeId], function(error) {

        if (error) {
            res.status(500).json({ error: "Failed to approve change." });
            return;
        }

        addHistory("Approved change request");

        res.json({
            message: "Change approved."
        });

    });
});


app.put("/api/projects/:projectId/changes/:changeId/reject", function(req, res) {

    let changeId = req.params.changeId;

    let sql = "UPDATE change_requests SET status = 'Rejected' WHERE id = ?";

    db.query(sql, [changeId], function(error) {

        if (error) {
            res.status(500).json({ error: "Failed to reject change." });
            return;
        }

        addHistory("Rejected change request");

        res.json({
            message: "Change rejected."
        });

    });
});


app.get("/api/history", function(req, res) {

    let sql = "SELECT * FROM activity_history ORDER BY id DESC LIMIT 20";

    db.query(sql, function(error, results) {

        if (error) {
            res.status(500).json({ error: "Failed to get history." });
            return;
        }

        res.json(results);
    });
});


app.listen(5000, function() {
    console.log("Server running on http://localhost:5000");
});