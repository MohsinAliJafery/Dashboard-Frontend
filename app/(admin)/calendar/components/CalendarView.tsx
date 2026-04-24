"use client";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import timeGridPlugin from "@fullcalendar/timegrid";

export default function CalendarView({
  events,
  onDateClick,
  onEventClick,
}: {
  events: any[];
  onDateClick: (date: string) => void;
  onEventClick: (event: any) => void;
}) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-md border-none">
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin, timeGridPlugin]}
        initialView="dayGridMonth"
        height="auto"
        events={events}
        dateClick={(info) => onDateClick(info.dateStr)}
        eventClick={(info) => onEventClick(info.event)}
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,timeGridWeek,timeGridDay",
        }}
        // Custom classes for styling
        buttonText={{
          today: "Today",
          month: "Month",
          week: "Week",
          day: "Day"
        }}
        // Apply custom classes to buttons
        customButtons={{
          customPrev: {
            text: "‹",
            click: function() {
              const calendarApi = this.getApi();
              calendarApi.prev();
            }
          },
          customNext: {
            text: "›",
            click: function() {
              const calendarApi = this.getApi();
              calendarApi.next();
            }
          }
        }}
        headerToolbar={{
          left: "customPrev,customNext today",
          center: "title",
          right: "dayGridMonth,timeGridWeek,timeGridDay",
        }}
        // Button styling
        buttonClassNames="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-medium py-2 px-4 rounded shadow-md transition-all duration-200 mx-1"
        // Individual button overrides
        dayHeaderClassNames="bg-orange-100 text-orange-700 font-semibold"
        dayCellClassNames="hover:bg-orange-50 transition-all"
        eventClassNames="bg-orange-500 text-white px-2 py-1 rounded shadow-md"
        moreLinkClassNames="text-orange-600 font-medium hover:underline"
      />
      {/* Add custom CSS for button hover states */}
      <style jsx global>{`
        .fc-button {
          background: linear-gradient(to right, #f97316, #ea580c) !important;
          border: none !important;
          color: white !important;
          font-weight: 500 !important;
          padding: 0.5rem 1rem !important;
          border-radius: 0.375rem !important;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06) !important;
          margin: 0 0.25rem !important;
          transition: all 0.2s ease !important;
        }
        
        .fc-button:hover {
          background: linear-gradient(to right, #ea580c, #c2410c) !important;
          transform: translateY(-1px) !important;
        }
        
        .fc-button-active {
          background: linear-gradient(to right, #ea580c, #c2410c) !important;
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.2) !important;
        }
        
        /* Today button special styling */
        .fc-today-button {
          background: linear-gradient(to right, #f97316, #ea580c) !important;
        }
        
        .fc-today-button:hover {
          background: linear-gradient(to right, #ea580c, #c2410c) !important;
        }
        
        .fc-today-button.fc-button-active {
          background: linear-gradient(to right, #ea580c, #c2410c) !important;
        }
        
        /* Prev/Next buttons */
        .fc-prev-button, .fc-next-button {
          background: linear-gradient(to right, #f97316, #ea580c) !important;
        }
        
        .fc-prev-button:hover, .fc-next-button:hover {
          background: linear-gradient(to right, #ea580c, #c2410c) !important;
        }
        
        /* View buttons (Month, Week, Day) */
        .fc-dayGridMonth-button, 
        .fc-timeGridWeek-button, 
        .fc-timeGridDay-button {
          background: linear-gradient(to right, #f97316, #ea580c) !important;
        }
        
        .fc-dayGridMonth-button:hover,
        .fc-timeGridWeek-button:hover,
        .fc-timeGridDay-button:hover {
          background: linear-gradient(to right, #ea580c, #c2410c) !important;
        }
        
        .fc-dayGridMonth-button.fc-button-active,
        .fc-timeGridWeek-button.fc-button-active,
        .fc-timeGridDay-button.fc-button-active {
          background: linear-gradient(to right, #ea580c, #c2410c) !important;
        }
      `}</style>
    </div>
  );
}