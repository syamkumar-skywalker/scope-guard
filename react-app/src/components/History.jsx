function History(props) {

    return (

        <section className="history">

            <h2>Recent Activity</h2>

            {props.history.length === 0 && (
                <p className="empty">Nothing has happened yet.</p>
            )}

            {props.history.map(function(item) {

                return (

                    <div className="history-item" key={item.id}>

                        <span>{item.action}</span>

                        <small>{item.created_at}</small>

                    </div>
                );

            })}

        </section>
    );
}

export default History;