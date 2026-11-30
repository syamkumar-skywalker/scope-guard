function ProjectList(props) {

    return (

        <section>

            <div className="project-heading">

                <div>
                    <h2>Projects</h2>
                    <p>Current projects and requested changes.</p>
                </div>

                <div className="filters">

                    <input type="text" placeholder="Search projects" value={props.searchProject} onChange={function(event) { props.setSearchProject(event.target.value); }} />

                    <select value={props.statusFilter} onChange={function(event) { props.setStatusFilter(event.target.value); }}>
                        <option value="All">All</option>
                        <option value="Active">Active</option>
                        <option value="Completed">Completed</option>
                    </select>

                </div>

            </div>


            {props.projects.map(function(project) {

                let searchText = props.searchProject.toLowerCase();
                let projectName = project.name.toLowerCase();
                let clientName = project.client.toLowerCase();


                if (searchText !== "" && !projectName.includes(searchText) && !clientName.includes(searchText)) {
                    return null;
                }


                if (props.statusFilter !== "All" && project.status !== props.statusFilter) {
                    return null;
                }


                let projectValue = props.getProjectValue(project);
                let projectCost = props.getProjectCost(project);
                let profit = projectValue - projectCost;


                return (

                    <div className="project-card" key={project.id}>

                        <div className="project-top">

                            <div>
                                <h3>{project.name}</h3>
                                <p>{project.client}</p>
                            </div>

                            <select value={project.status} onChange={function(event) { props.updateStatus(project.id, event.target.value); }}>
                                <option value="Active">Active</option>
                                <option value="Completed">Completed</option>
                            </select>

                        </div>


                        <div className="project-numbers">

                            <div>
                                <span>Budget</span>
                                <strong>₹{project.budget}</strong>
                            </div>

                            <div>
                                <span>Project Value</span>
                                <strong>₹{projectValue}</strong>
                            </div>

                            <div>
                                <span>Estimated Cost</span>
                                <strong>₹{projectCost}</strong>
                            </div>

                            <div>
                                <span>Expected Profit</span>
                                <strong>₹{profit}</strong>
                            </div>

                        </div>


                        <h4>Scope</h4>


                        {project.scope.length === 0 && (
                            <p className="empty">No scope items yet.</p>
                        )}


                        <ul>

                            {project.scope.map(function(item) {

                                return (

                                    <li key={item.id}>

                                        {item.item}

                                        <button onClick={function() { props.removeScope(project.id, item.id); }}>Remove</button>

                                    </li>
                                );

                            })}

                        </ul>


                        <button onClick={function() { props.addScope(project.id); }}>Add Scope</button>


                        <h4>Change Requests</h4>


                        {project.changes.length === 0 && (
                            <p className="empty">No change requests yet.</p>
                        )}


                        <ul>

                            {project.changes.map(function(change) {

                                return (

                                    <li className="change-item" key={change.id}>

                                        <strong>{change.description}</strong>

                                        <span>Estimated: {change.estimated_hours} hrs</span>
                                        <span>Actual: {change.actual_hours} hrs</span>
                                        <span>Variance: {props.getHourVariance(change)} hrs</span>
                                        <span>Rate: ₹{change.hourly_rate}</span>
                                        <span>Additional Cost: ₹{change.additional_cost}</span>
                                        <span>Development Cost: ₹{change.estimated_cost}</span>
                                        <span>Approval: {change.approval_required}</span>
                                        <span>Status: {change.status}</span>


                                        <div>

                                            <button onClick={function() { props.approveChange(project.id, change.id); }}>Approve</button>

                                            <button onClick={function() { props.rejectChange(project.id, change.id); }}>Reject</button>

                                        </div>

                                    </li>
                                );

                            })}

                        </ul>


                        <div className="project-actions">

                            <button onClick={function() { props.addChange(project.id); }}>Request Change</button>

                            <button onClick={function() { props.editProject(project.id); }}>Edit</button>

                            <button onClick={function() { props.deleteProject(project.id); }}>Delete</button>

                        </div>

                    </div>
                );

            })}

        </section>
    );
}

export default ProjectList;