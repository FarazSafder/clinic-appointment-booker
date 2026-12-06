export const doctors = [
    { label: "All", value: "All" },
    { label: "Dr. Ali", value: "Dr. Ali" },
    { label: "Dr. Sara", value: "Dr. Sara" },
    { label: "Dr. Usman", value: "Dr. Usman" },
] as const


export const statusFilters = [
    { label: "All", value: "All" },
    { label: "Booked", value: "Booked" },
    { label: "Completed", value: "Completed" },
    { label: "Cancelled", value: "Cancelled" },
] as const;


// export const timeSlots = Array.from({ length: 31 }, (_, i) => {
//     const totalMinutes = 9 * 60 + 15 + i * 15;

//     const hours = Math.floor(totalMinutes / 60);
//     const minutes = totalMinutes % 60;

//     const period = hours >= 12 ? "PM" : "AM";
//     const displayHours = hours % 12 || 12;

//     return `${displayHours}:${String(minutes).padStart(2, "0")} ${period}`;
// });