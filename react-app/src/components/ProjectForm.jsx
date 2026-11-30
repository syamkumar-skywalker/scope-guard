function ProjectForm(props) {

    return (

        <section className="form-section">

            <h2>{props.editId === null ? "New Project" : "Edit Project"}</h2>

            <form onSubmit={props.addProject}>

                <input type="text" placeholder="Project name" value={props.name} onChange={function(event) { props.setName(event.target.value); }} />

                <input type="text" placeholder="Client name" value={props.client} onChange={function(event) { props.setClient(event.target.value); }} />

                <input type="number" placeholder="Budget" value={props.budget} onChange={function(event) { props.setBudget(event.target.value); }} />

                <input type="number" placeholder="Estimated cost" value={props.cost} onChange={function(event) { props.setCost(event.target.value); }} />

                <button type="submit">{props.editId === null ? "Add Project" : "Update Project"}</button>

            </form>

        </section>
    );
}

export default ProjectForm;