function Dashboard(props) {

    return (

        <section>

            <h2>Overview</h2>

            <div className="dashboard">

                <div className="dashboard-card">
                    <span>Total Projects</span>
                    <strong>{props.totalProjects}</strong>
                </div>

                <div className="dashboard-card">
                    <span>Active Projects</span>
                    <strong>{props.activeProjects}</strong>
                </div>

                <div className="dashboard-card">
                    <span>Pending Changes</span>
                    <strong>{props.pendingChanges}</strong>
                </div>

                <div className="dashboard-card">
                    <span>Project Value</span>
                    <strong>₹{props.totalValue}</strong>
                </div>

                <div className="dashboard-card">
                    <span>Expected Profit</span>
                    <strong>₹{props.totalProfit}</strong>
                </div>

            </div>

        </section>
    );
}

export default Dashboard;