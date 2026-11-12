# Huddle — Product Requirements Document (PRD)

**Product:** Huddle
**Product Type:** Event Management & Discovery Platform
**Document:** Non-Technical PRD
**Target:** Beginner-friendly, MVP-focused
**Technology:** HTML, CSS, Vanilla JavaScript, Django, MySQL

---

## 1. Product Overview

Huddle is a simple event management platform that allows individuals to create events, publish event pages, collect registrations, manage attendees, and discover upcoming events.

The platform aims to eliminate the need for multiple disconnected tools when organizing events.

Organizers can create an event, share its public link, and manage registrations from one dashboard. Attendees can discover events and register without creating an account.

### Problem Statement

Organizing events often requires several separate tools:

- Creating event announcements manually.
- Sharing registration forms.
- Collecting attendee information.
- Managing registrations through spreadsheets.
- Sending confirmation emails manually.
- Tracking attendance during events.

Huddle brings these essential activities together in one platform.

### Product Vision

**A simple place to create, discover, and manage events.**

---

## 2. Target Users

### A. Event Organizers

Individuals who want to organize events without complicated management software.

Examples:
- University students organizing workshops.
- Developers organizing tech meetups.
- Communities organizing networking events.
- Individuals hosting gatherings.
- Professionals organizing webinars.
- Individuals hosting educational sessions.

### B. Event Attendees

People who want to discover and participate in interesting events.

Examples:
- Students looking for workshops.
- Developers looking for technology events.
- Professionals looking for networking opportunities.
- People interested in local community events.

---

## 3. Product Goals

Huddle should:

1. Make event creation straightforward.
2. Provide professional-looking public event pages.
3. Allow attendees to register without creating accounts.
4. Automatically confirm valid registrations.
5. Help organizers manage attendees.
6. Make event discovery easy.
7. Reduce manual communication.
8. Provide a reliable mobile and desktop experience.

---

## 4. Core Features and Requirements

### 4.1 User Authentication

Users need accounts to create and manage events.

**Requirements:**

- Users can register using their name, email, and password.
- Users can log in and log out.
- Users can reset forgotten passwords.
- Users can update their profile information.
- Users can change their passwords.
- Users can delete their accounts.
- Users can view their account information.

**Important:** Attendees do not need accounts to register for events.

### 4.2 Event Creation

Event creation is the central feature of Huddle.

An authenticated user can create an event by providing its necessary information.

**Event information:**

| Field | Description |
|---|---|
| Event title | Name of the event |
| Description | Information about the event |
| Cover image | Main event banner |
| Category | Type of event |
| Start date | Event starting date |
| Start time | Event starting time |
| End date | Event ending date |
| End time | Event ending time |
| Timezone | Event's local timezone |
| Event format | Online, in-person, or hybrid |
| Location | Physical venue, if applicable |
| Online link | Meeting link, if applicable |
| Capacity | Maximum number of attendees |
| Registration deadline | Optional last registration date |

**Event categories:**

- Technology
- Education
- Business
- Networking
- Workshop
- Conference
- Community
- Entertainment
- Other

**Event formats:**

1. Online: The event takes place through an online meeting platform.
2. In-person: The event takes place at a physical location.
3. Hybrid: The event supports both online and in-person attendance.

**Event visibility:**

- Public: Anyone can discover and register for the event.
- Unlisted: Only people with the event link can access the event page.

**Event requirements:**

- Users can create events.
- Users can publish events.
- Users can edit their own events.
- Users can cancel their own events.
- Users can delete their own events when permitted.
- Every published event gets a unique shareable URL.
- Users cannot manage events belonging to other organizers.

Events are published directly after creation. Draft saving, event preview, and event duplication are not included.

### 4.3 Public Event Pages

Every published event has its own public page.

**The event page displays:**

- Event cover image.
- Event title.
- Event description.
- Event category.
- Date and time.
- Event location or online format.
- Organizer's name.
- Registration status.
- Available seats, where applicable.
- Registration button.
- Important event notices.

**Requirements:**

- Visitors can access public event pages without logging in.
- Unlisted events are excluded from public discovery.
- Visitors can share event links.
- Visitors can copy the event URL.
- Event pages work on mobile and desktop.
- Cancelled events clearly display their cancellation status.
- Registration buttons become unavailable when registration closes.

### 4.4 Event Registration

Attendees can register for events directly from their public event pages.

**Registration process:**

1. Attendee opens an event page.
2. Attendee clicks Register.
3. Platform displays the registration form.
4. Attendee provides the required information.
5. Attendee submits the form.
6. Platform validates the submission and checks event availability.
7. Registration is automatically confirmed.
8. Attendee receives a confirmation email.

**Default registration fields:**

| Field | Requirement |
|---|---|
| Full name | Required |
| Email address | Required |
| Phone number | Optional |

**Custom registration questions:**

Organizers can add additional questions to collect relevant information.

Examples:

- What is your occupation?
- Which university do you attend?
- What do you expect to learn from this event?

Supported question types:

- Short text
- Long text
- Single choice
- Multiple choice

Organizers can mark custom questions as required or optional.

**Registration requirements:**

- No attendee account is required.
- The same email address cannot register twice for the same event.
- Required information must be validated.
- Every valid registration is automatically confirmed.
- Registration stops when the event reaches its seat limit.
- Registration stops after its deadline.
- Organizers can manually close registration.
- Attendees receive confirmation after successful registration.

There is no manual registration approval or rejection process.

### 4.5 Automatic Registration and Registration Closing

This is an important part of Huddle.

Every valid registration is automatically accepted while registration is open and seats are available.

Organizers have three ways to control when registration ends.

**A. Seat limit**

Organizers can set the maximum number of attendees.

Example:

- Event capacity: 50 people.
- First 50 valid registrations: Confirmed.
- 51st registration: Not accepted because the event is full.

**B. Time limit**

Organizers can specify a registration deadline.

Example:

- Registration deadline: December 15, 2026, at 11:59 PM.
- Before the deadline: Registration is available if seats remain.
- After the deadline: Registration automatically closes.

**C. Manual closing**

Organizers can manually close registration whenever they want.

Example:

An organizer has an event with a capacity of 100 people but decides to stop accepting registrations after receiving 70 applications.

They can manually close registration without waiting for the capacity or deadline.

**Important business rules:**

- Registration closes as soon as any one of the configured closing conditions is met.
- If no seat limit is configured, the event can accept unlimited registrations until another closing condition applies.
- If no time limit is configured, registration remains available until another closing condition applies.
- Once registration closes, new registrations cannot be submitted.
- Organizers can manually reopen registration if the event has not started or been cancelled, and the other registration conditions still permit it.
- Reopening registration must never exceed the available seat capacity.

### 4.6 Attendee Management

Organizers need a dedicated area to manage their event attendees.

**Dashboard statistics:**

- Total registrations.
- Total confirmed attendees.
- Total cancelled registrations.
- Total checked-in attendees.
- Remaining available seats.

**Attendee information:**

| Information | Description |
|---|---|
| Name | Attendee's full name |
| Email | Contact email |
| Phone | Contact number, if provided |
| Registration date | When the attendee registered |
| Status | Current registration status |
| Attendance | Whether the attendee checked in |

**Requirements:**

- Organizers can view all registrations.
- Organizers can search attendees by name or email.
- Organizers can filter attendees.
- Organizers can view individual registration details.
- Organizers can manually remove an attendee.
- Organizers can export the attendee list as a CSV file.

### 4.7 Registration Cancellation

Attendees should be able to cancel their registrations when they can no longer attend.

**Requirements:**

- Attendees can cancel their registration through a secure cancellation link.
- Cancelled registrations no longer occupy a seat.
- Organizers receive notification of cancellations.
- The attendee receives a cancellation confirmation.
- The released seat becomes available for another registration if registration remains open.

### 4.8 Event Check-in

Organizers need a way to identify attendees who actually attend an event.

Each confirmed registration receives a unique ticket containing a QR code.

**Check-in process:**

1. Attendee presents their ticket.
2. Organizer opens the event's check-in section.
3. Organizer scans the QR code.
4. Platform verifies the ticket.
5. Organizer confirms the check-in.
6. Attendance status changes to Checked In.

**Requirements:**

- Each confirmed registration receives a unique QR ticket.
- Organizers can scan tickets using a supported device camera.
- Organizers can manually search for attendees and check them in.
- Duplicate check-ins are prevented.
- Invalid tickets are rejected.
- Organizers can see the total checked-in count.
- Organizers can reverse an incorrect check-in.

### 4.9 Email Notifications

Email is the primary communication channel.

**Attendee notifications:**

| Situation | Email |
|---|---|
| Successful registration | Registration confirmation |
| Registration cancellation | Cancellation confirmation |
| Event cancellation | Event cancellation notice |
| Event date changed | Updated event information |
| Event location changed | Updated location |
| Before the event | Event reminder |

**Organizer notifications:**

- New registration received.
- Attendee cancellation.
- Event registration reaching capacity.

**Requirements:**

- Emails contain relevant event information.
- Confirmation emails include event date, time, and location.
- Confirmed attendees receive ticket information.
- Event reminders are sent automatically.
- Organizers can send announcements to registered attendees.

### 4.10 Event Discovery

Visitors should be able to find interesting events without creating accounts.

**Discovery page includes:**

- Featured events.
- Upcoming events.
- Recently published events.
- Event categories.
- Search bar.
- Event cards.

**Search options:**

- Event name.
- Event description.
- Organizer name.
- Category.
- Location.

**Filters:**

- Event category.
- Online events.
- In-person events.
- Hybrid events.
- Upcoming events.

**Requirements:**

- Only published public events appear in discovery.
- Cancelled and completed events are excluded from default upcoming listings.
- Visitors can open event pages from event cards.
- Discovery is accessible without authentication.

### 4.11 Organizer Dashboard

Every authenticated user has a personal dashboard.

**Dashboard sections:**

1. Overview
2. My Events
3. Create Event
4. Profile Settings

**Overview displays:**

- Total events created.
- Total registrations.
- Upcoming events.
- Recently created events.
- Recent registrations.

**My Events displays:**

- Event title.
- Event date.
- Event status.
- Visibility.
- Registration count.
- Registration availability.
- Event management actions.

Organizers can access their public event pages and attendee management areas directly from the dashboard.

### 4.12 Basic Event Statistics

Organizers can view basic information about event performance.

**Statistics include:**

- Total event page visits.
- Total registrations.
- Total cancelled registrations.
- Total check-ins.
- Attendance percentage.

Example:

An event receives 100 confirmed registrations, and 70 attendees check in.

The organizer sees a 70% attendance rate.

Advanced marketing analytics are not required.

---

## 5. Event Statuses

Events have the following statuses:

| Status | Meaning |
|---|---|
| Published | Event is active and available |
| Cancelled | Organizer has cancelled the event |
| Completed | Event has finished |

Registration availability is managed separately:

| Registration status | Meaning |
|---|---|
| Open | Attendees can register |
| Closed | New registrations are not accepted |

An event can remain Published even when its registration is Closed.

---

## 6. Registration Statuses

| Status | Meaning |
|---|---|
| Confirmed | Registration automatically accepted |
| Cancelled | Attendee cancelled registration |
| Checked In | Attendee attended the event |

There are no Pending, Approved, Declined, or Waitlisted statuses.

---

## 7. Main User Journeys

### Journey A: Organizer Creates an Event

1. User creates an account.
2. User logs in.
3. User opens the dashboard.
4. User selects Create Event.
5. User enters event information.
6. User configures registration settings.
7. User publishes the event.
8. Platform generates a shareable event link.
9. User shares the link.

### Journey B: Attendee Registers

1. Attendee opens an event link.
2. Attendee reads event information.
3. Attendee clicks Register.
4. Attendee fills out the registration form.
5. Attendee submits the form.
6. Platform checks availability and validates information.
7. Platform automatically confirms the registration.
8. Attendee receives a confirmation email and ticket.

### Journey C: Organizer Manages Attendees

1. Organizer logs in.
2. Organizer opens My Events.
3. Organizer selects an event.
4. Organizer opens Attendees.
5. Organizer views registrations.
6. Organizer searches or filters attendees.
7. Organizer exports the attendee list if necessary.

### Journey D: Organizer Checks In Attendees

1. Organizer opens an event dashboard.
2. Organizer opens Check-in.
3. Attendee presents their QR ticket.
4. Organizer scans the ticket.
5. Platform validates the registration.
6. Attendance is recorded.

---

## 8. Important Business Rules

| Situation | Expected behavior |
|---|---|
| Event reaches capacity | Registration automatically closes |
| Registration deadline passes | Registration automatically closes |
| Organizer manually closes registration | New registrations are stopped |
| Attendee registers twice | Duplicate registration is prevented |
| Attendee cancels registration | Seat becomes available if registration remains open |
| Organizer cancels event | Registered attendees are notified |
| Organizer changes event details | Affected attendees receive important updates |
| Event is unlisted | Excluded from public discovery |
| Event is cancelled | Registration is unavailable |
| Event has ended | Registration is closed |
| Invalid QR code is scanned | Check-in is rejected |
| Already checked-in ticket is scanned | Duplicate check-in is prevented |

---

## 9. Main Pages and Screens

| Page | Purpose | Access |
|---|---|---|
| Home | Introduce Huddle and show featured events | Public |
| Discover Events | Browse upcoming events | Public |
| Event Details | Display event information | Public |
| Registration | Register for an event | Public |
| Registration Result | Show registration confirmation | Public |
| Login | Authenticate users | Public |
| Register | Create an account | Public |
| Forgot Password | Recover account access | Public |
| Dashboard | Organizer overview | Authenticated |
| My Events | Manage created events | Authenticated |
| Create Event | Create and publish an event | Authenticated |
| Edit Event | Update event information | Event owner |
| Event Management | Manage an individual event | Event owner |
| Attendees | Manage registrations | Event owner |
| Check-in | Verify attendee tickets | Event owner |
| Statistics | View event performance | Event owner |
| Profile Settings | Manage account information | Authenticated |

---

## 10. Navigation Structure

### Public Navigation

- Home
- Discover
- Create Event
- Login / Sign Up

### Authenticated Navigation

- Home
- Discover
- Dashboard
- My Events
- Create Event
- Profile

### Event Management Navigation

- Overview
- Event Details
- Attendees
- Check-in
- Statistics

---

## 11. MVP Prioritization

### Must Have — Version 1

| Feature | Priority |
|---|---|
| User registration and login | Essential |
| Personal organizer dashboard | Essential |
| Event creation and editing | Essential |
| Direct event publishing | Essential |
| Public and unlisted event pages | Essential |
| Event cover images | Essential |
| Online and in-person events | Essential |
| Event discovery and search | Essential |
| Attendee registration without accounts | Essential |
| Custom registration questions | Essential |
| Automatic registration confirmation | Essential |
| Seat capacity management | Essential |
| Registration deadline | Essential |
| Manual registration closing | Essential |
| Attendee management | Essential |
| Registration cancellation | Essential |
| Confirmation emails | Essential |
| Event cancellation | Essential |
| CSV attendee export | Essential |

### Should Have — Version 1.1

| Feature | Priority |
|---|---|
| QR code tickets | High |
| Attendee check-in | High |
| Automatic event reminders | High |
| Basic event statistics | High |
| Event announcement emails | Medium |

### Future Features — Version 2+

| Feature | Description |
|---|---|
| Paid tickets | Sell event tickets |
| Multiple ticket types | Early bird, regular, VIP |
| Discount codes | Promotional discounts |
| Recurring events | Repeat events |
| Public organizer calendars | Display upcoming organizer events |
| Event bookmarks | Save interesting events |
| Follow organizers | Receive updates about new events |
| Social features | Attendee interactions |
| Co-hosting | Allow multiple organizers |
| Advanced analytics | Detailed performance reports |
| Calendar integration | Sync with external calendars |

---

## 12. Features Excluded from Huddle

The following are deliberately excluded:

- Event draft saving.
- Event preview before publishing.
- Event duplication.
- Manual registration approval.
- Registration rejection.
- Waitlist management.
- Paid ticket processing.
- Subscription billing.
- Mobile applications.
- Real-time messaging.
- Video conferencing.
- Built-in live streaming.
- Organization workspaces.
- Multiple organizer permission levels.
- Complex CRM functionality.
- AI-powered recommendations.
- Advanced marketing automation.

These features are not necessary for the initial product.

---

## 13. Edge Cases

### Event-related

- Organizer attempts to create an event without a title.
- Event end time is earlier than its start time.
- Registration deadline is after the event ends.
- Organizer cancels an event with existing registrations.
- Organizer changes the event date after registrations.
- Organizer changes the event location after registrations.
- Organizer attempts to edit an event belonging to someone else.
- Organizer attempts to reopen registration when capacity is already reached.

### Registration-related

- Attendee submits incomplete information.
- Attendee submits the same registration twice.
- Attendee registers when the event is full.
- Attendee registers after the deadline.
- Attendee provides an invalid email.
- Attendee tries to cancel an already cancelled registration.
- Two people attempt to register for the final available seat simultaneously.
- Attendee tries to register after the organizer closes registration.

### Check-in-related

- QR code does not belong to the event.
- QR code belongs to a cancelled registration.
- QR code has already been checked in.
- Organizer scans a ticket after event cancellation.
- Organizer accidentally checks in the wrong attendee.

The platform should handle these situations with clear messages rather than failing silently.

---

## 14. Non-Functional Requirements

### Usability
- Easy for first-time users.
- Simple event creation.
- Short registration process.
- Clear action labels.
- Helpful form validation messages.

### Performance
- Public event pages should load quickly.
- Event discovery should remain responsive.
- Images should not unnecessarily slow down the platform.
- The platform should work well on lower-end devices and slower internet connections.

### Responsiveness
- Desktop, tablet, and mobile support.
- Mobile-friendly event registration.
- Mobile-friendly organizer dashboard.

### Reliability
- Successful registrations must be recorded correctly.
- Duplicate registrations must be prevented.
- Event capacity must be enforced consistently.
- Email notifications should not be unnecessarily duplicated.

### Security and Privacy
- Account information remains private.
- Organizers can only manage their own events.
- Attendee information is not publicly exposed.
- Registration data is accessible only to authorized people.
- Event management pages require authentication.
- Account deletion must handle personal information appropriately.

---

## 15. Success Metrics

| Metric | What it measures |
|---|---|
| Registered organizers | Number of users creating accounts |
| Published events | Number of successfully published events |
| Total registrations | Number of attendee registrations |
| Registration conversion | Visitors who complete registration |
| Event completion rate | Published events that reach completion |
| Check-in rate | Confirmed attendees who attend |
| Event creation completion | Users who successfully publish events |
| Registration failure rate | Unexpected registration failures |

### Initial Success Criteria

- An organizer can create and publish an event without assistance.
- An attendee can register without creating an account.
- Registrations are automatically confirmed.
- Capacity restrictions work correctly.
- Registration closes correctly based on the configured conditions.
- Organizers can manage attendees from one place.
- Attendees receive relevant confirmation emails.
- The platform works comfortably on mobile devices.

---

## 16. Product Limitations and Assumptions

For the initial release:

1. Huddle primarily targets individual event organizers.
2. Each account manages its own events.
3. Organization workspaces are not supported.
4. All events are free.
5. Paid ticketing is not supported.
6. Attendees do not need accounts.
7. Online events use externally provided meeting links.
8. Email is the primary communication channel.
9. Event discovery uses searchable public listings.
10. Huddle is a web application, not a mobile application.
11. All valid registrations are automatically confirmed while registration is open.
12. Registration ends when the seat limit, deadline, or organizer's manual closing condition is reached.

---

## 17. Development Milestones

Development should proceed through complete, manageable feature groups.

| Milestone | Deliverable |
|---|---|
| 1. Accounts | Registration, login, logout, profile |
| 2. Event Management | Create, edit, publish, cancel events |
| 3. Public Event Experience | Event details and shareable pages |
| 4. Registration | Registration forms and custom questions |
| 5. Registration Rules | Automatic confirmation, capacity and closing conditions |
| 6. Attendee Management | Attendee lists, cancellation and CSV export |
| 7. Notifications | Confirmation and important event emails |
| 8. Discovery | Search, categories and filters |
| 9. Check-in | QR tickets and attendance management |
| 10. Statistics | Basic event performance dashboard |

Each milestone should be completed and manually tested before moving to the next.

---

## 18. Final Product Definition

Huddle is a lightweight event management and discovery platform designed for individuals.

It allows people to:

- Create and publish events.
- Share professional event pages.
- Discover interesting events.
- Collect attendee registrations.
- Automatically confirm registrations.
- Control registration closing conditions.
- Manage attendee information.
- Send event notifications.
- Track event attendance.

**Huddle's central purpose is to make organizing and attending events straightforward, without unnecessary complexity.**
