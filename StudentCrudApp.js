import React, { useState, useEffect } from 'react';

// IMPORTANT: Replace this placeholder URL with your actual API route.
const API_URL = 'https://localhost:7059/Students';

// --- StudentForm Component (For Adding and Editing) ---
// This component handles the input fields and form submission logic.
const StudentForm = ({ currentStudent, onSave, onCancel }) => {
    // Initialize form state with current student data for editing, 
    // or empty values for adding a new student.
    const [student, setStudent] = useState(
        currentStudent || { Id: 0, Name: '', City: '' }
    );

    // Update form state when currentStudent prop changes (e.g., when clicking 'Edit')
    useEffect(() => {
        setStudent(currentStudent || { Id: 0, Name: '', City: '' });
    }, [currentStudent]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setStudent((prevStudent) => ({
            ...prevStudent,
            [name]: value,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!student.Name || !student.City) {
            alert('Name and City are required!');
            return;
        }
        onSave(student);
    };

    return (
        <div className="student-form-container">
            <h3>{student.Id ? 'Edit Student' : 'Add New Student'}</h3>
            <form onSubmit={handleSubmit}>
                {/* ID field is read-only for editing, hidden for adding */}
                {student.Id ? (
                    <div>
                        <label>ID:</label>
                        <input type="text" value={student.Id} readOnly disabled />
                    </div>
                ) : null}

                <div>
                    <label htmlFor="Name">Name:</label>
                    <input
                        type="text"
                        id="Name"
                        name="Name"
                        value={student.Name}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div>
                    <label htmlFor="City">City:</label>
                    <input
                        type="text"
                        id="City"
                        name="City"
                        value={student.City}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-actions">
                    <button type="submit">{student.Id ? 'Update' : 'Add'}</button>
                    <button type="button" onClick={onCancel}>
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

// --- StudentCrudApp Component (The Main Component) ---
const StudentCrudApp = () => {
    // 1. State for storing the fetched data (list of students)
    const [students, setStudents] = useState([]);
    
    // 2. State for handling loading status
    const [isLoading, setIsLoading] = useState(true);

    // 3. State for handling any errors during fetch
    const [error, setError] = useState(null);

    // 4. State for the student currently being edited (null for 'Add')
    const [editingStudent, setEditingStudent] = useState(null);
    
    // ----------------------------------------------------
    // --- API & Fetch Operations (The R of CRUD) ---
    // ----------------------------------------------------
    const fetchStudents = async () => {
        setIsLoading(true);
        try {
            setError(null);
            const response = await fetch(API_URL);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setStudents(data);
        } catch (err) {
            console.error("Fetch error:", err);
            setError("Failed to fetch data. Check API URL and status.");
        } finally {
            setIsLoading(false);
        }
    };

    // 4. useEffect Hook for fetching data when the component mounts
    useEffect(() => {
        fetchStudents();
    }, []); 

    // ----------------------------------------------------
    // --- CRUD Operations (C, U, D) ---
    // ----------------------------------------------------

    // C - Create or U - Update
    const handleSaveStudent = async (studentToSave) => {
        const isUpdate = studentToSave.Id !== 0;
        const method = isUpdate ? 'PUT' : 'POST';
        const url = isUpdate ? `${API_URL}/${studentToSave.Id}` : API_URL;

        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(studentToSave),
            });

            if (!response.ok) {
                throw new Error(`API save error! status: ${response.status}`);
            }

            // After a successful save/update, re-fetch the list to update the UI
            // In a real app, you might optimistically update the state instead.
            fetchStudents(); 
            setEditingStudent(null); // Close the form
        } catch (err) {
            console.error("Save error:", err);
            setError(`Failed to ${isUpdate ? 'update' : 'add'} student.`);
        }
    };

    // D - Delete
    const handleDelete = async (studentId) => {
        if (!window.confirm(`Are you sure you want to delete student ID ${studentId}?`)) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/${studentId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error(`API delete error! status: ${response.status}`);
            }
            
            // Re-fetch the list to update the UI
            fetchStudents();
            
        } catch (err) {
            console.error("Delete error:", err);
            setError("Failed to delete student.");
        }
    };

    // Helper function to set the state for editing
    const handleEdit = (student) => {
        setEditingStudent(student);
    };

    // Helper function to cancel/close the form
    const handleCancel = () => {
        setEditingStudent(null);
    };
    
    // Helper function to open the form for a new student
    const handleAddNew = () => {
        setEditingStudent({ Id: 0, Name: '', City: '' });
    };


    // ----------------------------------------------------
    // --- Conditional Rendering ---
    // ----------------------------------------------------

    if (isLoading) {
        return <div className="loading">Loading student data...</div>;
    }

    if (error) {
        return <div className="error">Error: {error}</div>;
    }

    // ----------------------------------------------------
    // --- Rendering the List and Form ---
    // ----------------------------------------------------
    return (
        <div className="student-crud-app">
            <h1>📚 Student CRUD Application</h1>
            <button className="add-button" onClick={handleAddNew}>
                Add New Student
            </button>

            {/* Render the form if editingStudent is not null */}
            {editingStudent !== null && (
                <StudentForm 
                    currentStudent={editingStudent}
                    onSave={handleSaveStudent}
                    onCancel={handleCancel}
                />
            )}
            
            <hr />

            <h2>Student Roster</h2>
            
            {students.length === 0 ? (
                <div className="no-data">No students found.</div>
            ) : (
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>City</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map((student) => (
                            <tr key={student.Id}>
                                <td>{student.Id}</td>
                                <td>{student.Name}</td>
                                <td>{student.City}</td>
                                <td>
                                    <button onClick={() => handleEdit(student)}>Edit</button>
                                    <button onClick={() => handleDelete(student.Id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default StudentCrudApp;