import React, { useState } from 'react';

const Calendar = ({ logs = [], userCreatedAt }) => {
    const [currentDate, setCurrentDate] = useState(new Date());

    const getDaysInMonth = (year, month) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (year, month) => {
        return new Date(year, month, 1).getDay();
    };

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const monthName = currentDate.toLocaleString('default', { month: 'long' });

    const prevMonth = () => {
        setCurrentDate(new Date(year, month - 1, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(year, month + 1, 1));
    };

    const days = [];
    for (let i = 0; i < firstDay; i++) {
        days.push(null); // Empty slots
    }
    for (let i = 1; i <= daysInMonth; i++) {
        days.push(i);
    }

    // Helper to check status
    const getDayStatus = (day) => {
        if (!day) return 'empty';

        const checkDate = new Date(year, month, day);
        checkDate.setHours(0, 0, 0, 0); // Normalize to start of day
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const createdDate = userCreatedAt ? new Date(userCreatedAt) : new Date(0); // If no created date, assume old
        createdDate.setHours(0, 0, 0, 0);

        // Has log?
        const hasLog = logs.some(log => {
            const logDate = typeof log === 'string' ? log : log.date;
            return logDate.startsWith(dateStr);
        });

        if (hasLog) return 'active'; // Green

        // strict check: checkDate < today
        // AND checkDate >= createdDate (only mark missed if user existed)
        if (checkDate < today && checkDate >= createdDate) {
            return 'missed'; // Red
        }

        return 'neutral';
    };

    return (
        <div className="calendar-container">
            <div className="calendar-header">
                <button onClick={prevMonth} className="calendar-nav-btn">&lt;</button>
                <h3>{monthName} {year}</h3>
                <button onClick={nextMonth} className="calendar-nav-btn">&gt;</button>
            </div>

            <div className="calendar-grid">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                    <div key={d} className="calendar-day-header">{d}</div>
                ))}

                {days.map((day, idx) => {
                    const status = getDayStatus(day);
                    return (
                        <div
                            key={idx}
                            className={`calendar-day ${day ? '' : 'empty'} ${status}`}
                        >
                            {day}
                        </div>
                    );
                })}
            </div>

            <div className="calendar-legend">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <span className="dot active"></span>
                    <span>Done</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <span className="dot missed"></span>
                    <span>Missed</span>
                </div>
            </div>
        </div>
    );
};

export default Calendar;
