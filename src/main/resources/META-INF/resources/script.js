const URL = 'http://localhost:8080';
let entries = [];

const dateAndTimeToDate = (dateString, timeString) => {
    return new Date(`${dateString}T${timeString}`).toISOString();
};

const createEntry = (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);

    const entry = {
        checkIn: dateAndTimeToDate(
            formData.get('checkInDate'),
            formData.get('checkInTime')
        ),
        checkOut: dateAndTimeToDate(
            formData.get('checkOutDate'),
            formData.get('checkOutTime')
        )
    };

    fetch(`${URL}/entries`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(entry)
    })
        .then(response => response.json())
        .then(newEntry => {
            entries.push(newEntry);
            renderEntries();
            e.target.reset();
        });
};

const indexEntries = () => {
    fetch(`${URL}/entries`)
        .then(response => response.json())
        .then(result => {
            entries = result;
            renderEntries();
        });
};

const createCell = (text) => {
    const cell = document.createElement('td');
    cell.innerText = text;
    return cell;
};

const deleteEntry = (id) => {
    fetch(`${URL}/entries/${id}`, {
        method: 'DELETE'
    }).then(response => {
        if (response.ok) {
            entries = entries.filter(entry => entry.id !== id);
            renderEntries();
        } else {
            alert("Delete failed.");
        }
    });
};

const updateEntry = (entry) => {
    // Current values
    const currentCheckIn = new Date(entry.checkIn);
    const currentCheckOut = new Date(entry.checkOut);

    // Ask for new values
    const checkInDate = prompt(
        "New Check-In Date (YYYY-MM-DD)",
        currentCheckIn.toISOString().slice(0, 10)
    );
    if (checkInDate === null) return;

    const checkInTime = prompt(
        "New Check-In Time (HH:MM)",
        currentCheckIn.toTimeString().slice(0, 5)
    );
    if (checkInTime === null) return;

    const checkOutDate = prompt(
        "New Check-Out Date (YYYY-MM-DD)",
        currentCheckOut.toISOString().slice(0, 10)
    );
    if (checkOutDate === null) return;

    const checkOutTime = prompt(
        "New Check-Out Time (HH:MM)",
        currentCheckOut.toTimeString().slice(0, 5)
    );
    if (checkOutTime === null) return;

    const updatedEntry = {
        id: entry.id,
        checkIn: dateAndTimeToDate(checkInDate, checkInTime),
        checkOut: dateAndTimeToDate(checkOutDate, checkOutTime)
    };

    fetch(`${URL}/entries/${entry.id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedEntry)
    })
        .then(response => {
            if (!response.ok) {
                throw new Error("Update failed");
            }
            return response.json();
        })
        .then(updated => {
            const index = entries.findIndex(e => e.id === updated.id);
            entries[index] = updated;
            renderEntries();
        })
        .catch(error => {
            console.error(error);
            alert("Update failed.");
        });
};

const renderEntries = () => {
    const display = document.querySelector('#entryDisplay');
    display.innerHTML = '';

    entries.forEach(entry => {
        const row = document.createElement('tr');

        row.appendChild(createCell(entry.id));
        row.appendChild(createCell(new Date(entry.checkIn).toLocaleString()));
        row.appendChild(createCell(new Date(entry.checkOut).toLocaleString()));

        const deleteCell = document.createElement('td');
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';
        deleteButton.onclick = () => deleteEntry(entry.id);
        deleteCell.appendChild(deleteButton);

        const updateCell = document.createElement('td');
        const updateButton = document.createElement('button');
        updateButton.textContent = 'Update';
        updateButton.onclick = () => updateEntry(entry);
        updateCell.appendChild(updateButton);

        row.appendChild(deleteCell);
        row.appendChild(updateCell);

        display.appendChild(row);
    });
};

document.addEventListener('DOMContentLoaded', () => {
    const createEntryForm = document.querySelector('#createEntryForm');
    createEntryForm.addEventListener('submit', createEntry);
    indexEntries();
});