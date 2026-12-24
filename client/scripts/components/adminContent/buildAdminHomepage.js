import { createNewEvent } from "./fetches/createNewEvent.js";
import { getAllEventsByAdmin } from "./fetches/getAllEventsByAdmin.js";
import { buildEvent } from "./buildEvent.js";
import { getAllUserData } from "./fetches/getAllUserData.js";
import { updateUserProfile } from "../userContent/fetches/updateUserProfile.js";

export async function buildAdminHomepage(serverURL, data, adminID) {
  const body = document.querySelector("body");
    body.replaceChildren();


  const adminPageContainer = document.createElement("div")
  adminPageContainer.id = "adminPageContainer"
  body.append(adminPageContainer)


  const allUsers = await getAllUserData(serverURL);

  const eventListenerStatusObject = {};
  document.addEventListener("click", function (e) {
    // console.log(e.target);

    let identifierArray = Array.from(e.target.id);

    let adminNotesInputItem = document.getElementById(
      identifierArray.slice(0, 16).join("") === "adminNotesInput_"
    );

    let adminNotesItem = document.getElementById(
      identifierArray.slice(0, 11).join("") === "adminNotesInput_"
    );

    if (!adminNotesInputItem) {
      if (e.target.className === "adminNotesInputs") {
        if (eventListenerStatusObject.adminNotes) {
          const updateAdminNotesBtn = document.createElement("button");
          updateAdminNotesBtn.innerText = "submit";
          updateAdminNotesBtn.id = "updateAdminNotesBtn";

          if (!document.getElementById("updateAdminNotesBtn")) {
            e.target.after(updateAdminNotesBtn);
            updateAdminNotesBtn.addEventListener("click", () => {
              const updateObject = { adminNotes: [e.target.value] };
              updateUserProfile(
                serverURL,
                eventListenerStatusObject.adminNotes.userDataID,
                updateObject
              );

              const adminNotesLabel = document.createElement("label");
              adminNotesLabel.innerText = "Admin Notes: ";
              adminNotesLabel.style.gridColumn = "span 2";
              adminNotesLabel.id =
                eventListenerStatusObject.adminNotes.adminNotesLabelID;
              adminNotesLabel.className = "adminNotesLabels";
              adminNotesLabel.setAttribute("for", eventListenerStatusObject.adminNotes.adminNotesID)

              const adminNotes = document.createElement("div");
              adminNotes.id = eventListenerStatusObject.adminNotes.adminNotesID;
              adminNotes.className = "adminNotes";
              // if (singer.adminNotes?.length > 0) {
              adminNotes.innerText = e.target.value;
              e.target.before(adminNotes);
              e.target.remove();
              updateAdminNotesBtn.remove();

              adminNotes.addEventListener("click", function (e) {
                let input;
                input = document.createElement("textarea");
                input.value = e.target.innerText;
                input.className = "adminNotesInputs";
                input.id = `adminNotesInput_${e.target.id.split("_")[1]}`;
                console.log("converting admin notes to input");
                eventListenerStatusObject.adminNotes = {
                  userDataID: eventListenerStatusObject.adminNotes.userDataID,
                  inputID: input.id,
                  adminNotesID: e.target.id,
                  adminNotesLabelID: adminNotesLabel.id,
                };
                e.target.before(input);
                e.target.remove();
              });
              // } else {
              // adminNotes.innerText = "";
              // }
            });
          }
        }
      }

      if (e.target.id === "updateAdminNotesBtn") {
        console.log(e.target);
      }
    } else {
      console.log(identifierArray.join(""));
    }
  });


  const startAndEndForm = document.createElement("form");
  startAndEndForm.id = "startAndEndForm";

  const calendarStartDateFieldLabel = document.createElement("label");
  calendarStartDateFieldLabel.setAttribute("for", "calendarStartDateField");
  calendarStartDateFieldLabel.innerText = "Start Date";

  const date = new Date();

  const calendarStartDateField = document.createElement("input");
  calendarStartDateField.type = "date";
  calendarStartDateField.id = "calendarStartDateField";
  calendarStartDateField.name = "calendarStartDateField";
  calendarStartDateField.min = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  // calendarStartDateField.max = "2025-12-24";
  calendarStartDateField.value = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

  const calendarEndDateFieldLabel = document.createElement("label");
  calendarEndDateFieldLabel.setAttribute("for", "calendarEndDateField");
  calendarEndDateFieldLabel.innerText = "End Date";

  const calendarEndDateField = document.createElement("input");
  calendarEndDateField.type = "date";
  calendarEndDateField.id = "calendarEndDateField";
  calendarEndDateField.name = "calendarEndDateField";
  calendarEndDateField.min = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  // calendarEndDateField.max = "2025-12-24";
  calendarEndDateField.value = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

  const startAndEndFormSubmitBtn = document.createElement("button");
  startAndEndFormSubmitBtn.innerText = "Submit";
  startAndEndFormSubmitBtn.type = "submit";
  startAndEndFormSubmitBtn.addEventListener("click", (e) => {
    e.preventDefault();
    if (!eventNameField.value) {
      alert("Enter Event Name");
      return;
    }
    createNewEvent(serverURL, {
      name: eventNameField.value,
      adminEmail: data.user.email,
      adminID: data.user._id,
      dates: {
        startDate: calendarStartDateField.value,
        endDate: calendarEndDateField.value,
      },
      singerAvailability: [],
      dailySchedules: {},
      songList: [],
      archived: false,
    });
  });


  const newEventInputForm = document.createElement("div");
  newEventInputForm.id = "newEventInputForm";

  startAndEndForm.append(
    calendarStartDateFieldLabel,
    calendarStartDateField,
    calendarEndDateFieldLabel,
    calendarEndDateField,
    startAndEndFormSubmitBtn
  );

  const eventNameLabel = document.createElement("label");
  eventNameLabel.innerText = "Event Name: ";
  eventNameLabel.setAttribute("for", "eventNameField");

  const eventNameField = document.createElement("input");
  eventNameField.placeholder = "enter name of event";
  eventNameField.id = "eventNameField";
  eventNameField.name = "eventNameField";
  eventNameField.setAttribute("required", true);

  newEventInputForm.append(eventNameLabel, eventNameField, startAndEndForm);

  const logoutBtn = document.createElement("button");
  logoutBtn.innerText = "Log Out";
  logoutBtn.addEventListener("click", () => {
    sessionStorage.removeItem("token");
    window.location.reload();
  });

  const newEventSection = document.createElement("div")
  newEventSection.id = "newEventSection"

  const newEventSectionHeader = document.createElement("h2")

  newEventSectionHeader.innerText = "Create New Event"
  newEventSection.append(newEventSectionHeader)

  newEventSection.append(newEventInputForm)


  adminPageContainer.append(logoutBtn)

  adminPageContainer.append(newEventSection);

  const eventData = await getAllEventsByAdmin(serverURL, sessionStorage.token);

  // console.log("first eventData: ",eventData)
  //   console.log(eventData.events);

  const eventTable = document.createElement("table");
  eventTable.id = "eventTable";
  const eventHeaderLine = document.createElement("tr");

  const eventName = document.createElement("th");
  eventName.innerText = "Name";
  const eventStartDate = document.createElement("th");
  eventStartDate.innerText = "Start";
  const eventEndDate = document.createElement("th");
  eventEndDate.innerText = "End";

  eventHeaderLine.append(eventName, eventStartDate, eventEndDate);
  eventTable.append(eventHeaderLine);

  // const deleteTable = document.createElement("table");
  // deleteTable.id = "deleteTable";
  // const deleteHeaderRow = document.createElement("tr");
  const deleteHeader = document.createElement("th");
  deleteHeader.innerText = "Delete";

  eventHeaderLine.append(deleteHeader)

  // deleteHeaderRow.append(deleteHeader);
  // deleteTable.append(deleteHeaderRow);

  const eventTableSection = document.createElement("div")
  eventTableSection.id = "eventTableSection"

  const eventTableSectionTitle = document.createElement("h2")
  eventTableSectionTitle.innerText = "Select an Event"

  eventTableSection.append(eventTableSectionTitle,eventTable)

  adminPageContainer.append(eventTableSection)
  // , deleteTable);

  for (let i = 0; i < eventData.events.length; i++) {
    const event = eventData.events[i];
    // console.log("event: ", event)
    buildEvent(
      event,
      eventData,
      serverURL,
      allUsers,
      eventListenerStatusObject,
      adminID
    );
  }
}

/* 
Start Date
End Date
Event Name Input Field

Calendar that is selectable
When Date Cells are selected, a list of times pops up, with the last option for creating a new time

        When the time is selected, groups are listed, with the option of creating a new group.
                When Groups are selected, members are listed by section, with the option of adding members (when adding a member, select from lists of each voice part)



Header: Date, Time Start & End
Soprano, Alto, Tenor and Bass sections. Group Leader denoted.

Selected time slots will be added to an object (containing start and end times), and added to an array, attached to the date key of the schedule object.

Lists of singers will be populated for each voice part.

Singers add thier availability, that goes to the availability controller for the event

Scheduling Calendar:
When the admin adds singers to a given scheduled date/time/group, their availability is checked to make sure they can sing the whole range of time for the shift before suggesting them for the dropdown list.

Total singer list:
The admin should also be able to look at total availability for each singer on a calendar with hours for each available day.

First step: create dates needed
Those dates are sent to the back end, and sent to singers upon initial availibity input. Singers see the date needed, and write in their availibility, start and end times.

When the first calendar of shifts is complete, the admin may send out a bulk email

As singers' shifts are changed, they receive an update email


{
    12-1-2025: 
        [
            {
                start: 5:00,
                end: 7:00,
                groups[
                        {
                            Group_1: {
                                    Soprano: [],
                                    Alto: [],
                                    Tenor: [],
                                    Bass: [],
                                    Leader: ""
                                    },
                            Group_2: {
                                    Soprano: [],
                                    Alto: [],
                                    Tenor: [],
                                    Bass: [],
                                    Leader: ""
                                    },
                        }
                    ]
            },
            {
                start: 7:00,
                end: 9:00,
                groups[
                        {
                            Group_1: {
                                Soprano: [],
                                Alto: [],
                                Tenor: [],
                                Bass: [],
                                Leader: ""
                                    },
                            Group_2: {
                                    Soprano: [],
                                    Alto: [],
                                    Tenor: [],
                                    Bass: [],
                                    Leader: ""
                                    },
                        }
                    ]
            },
        ]

    12-2-2025:

}

*/
