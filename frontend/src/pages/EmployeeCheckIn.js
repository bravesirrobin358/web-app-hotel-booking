import React, { useEffect, useState } from 'react';

export function EmployeeCheckIn({ userNas }) {
    const [reservations, setReservations] = useState([]);

    // useEffect(() => {
    //     getReservations();
    // }, []);

    // // Get all reservations at the hotel that the employee works at
    // async function getReservations() {
    //     try {
    //         const response = await axios.get('/reservations', {
    //             params: {
    //                 employeeNas: userNas
    //             }
    //         });
    //         setReservations(response.data);
    //     } catch (error) {
    //         console.error(error);
    //     }
    // }

    return (
        <div className="title">Employee Check In</div>
    )
}