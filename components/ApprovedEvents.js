
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import EventTicket from "./EventTicket.js";

const PENDING_MEMBER_REGISTRATION_KEY =
  "wbcPendingMemberEventRegistration";

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  attendeeType: "Member",
  businessName: "",
  businessCategory: "",
  businessDescription: "",
  website: "",
  instagram: "",
};

export default function ApprovedEvents() {
  const router = useRouter();

  const [approvedEvents, setApprovedEvents] = useState([]);
  const [activeEvent, setActiveEvent] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const [isWaitingList, setIsWaitingList] = useState(false);
  const [ticketData, setTicketData] = useState(null);

  // True after returning from successful member login.
  const [isMemberLoginCompleted, setIsMemberLoginCompleted] =
    useState(false);

  // LOAD APPROVED EVENTS
  const loadEvents = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);

      setLoadError("");

      const response = await fetch("/api/events", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load upcoming events."
        );
      }

      setApprovedEvents(
        Array.isArray(data.events) ? data.events : []
      );

    } catch (error) {
      console.error("Public events loading error:", error);

      setLoadError(
        error.message || "Unable to load events."
      );

    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  // UPDATE FORM FIELD
  function updateForm(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  // FORMAT DATE
  function formatDate(date) {
    if (!date) return "Date to be announced";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  // FORMAT PRICE
  function formatPrice(price) {
    if (
      price === undefined ||
      price === null ||
      price === ""
    ) {
      return "Not announced";
    }

    const amount = Number(price);

    if (!Number.isFinite(amount) || amount < 0) {
      return "Not announced";
    }

    return `₹${amount.toLocaleString("en-IN")}`;
  }

  // GET REGISTRATION COUNT
  function getRegistrationCount(event) {
    if (Array.isArray(event.registrations)) {
      return event.registrations.length;
    }

    const count = Number(
      event.registrations ?? event.registeredSeats ?? 0
    );

    return Number.isFinite(count) && count >= 0
      ? count
      : 0;
  }

  // GET AVAILABLE SEATS
  function getAvailableSeats(event) {
    if (
      event.availableSeats !== undefined &&
      event.availableSeats !== null
    ) {
      const available = Number(event.availableSeats);

      if (Number.isFinite(available)) {
        return Math.max(available, 0);
      }
    }

    const totalSeats = Number(event.totalSeats);

    if (!Number.isFinite(totalSeats) || totalSeats <= 0) {
      return null;
    }

    return Math.max(
      totalSeats - getRegistrationCount(event),
      0
    );
  }

  // CHECK REGISTRATION DEADLINE
  function isRegistrationClosed(event) {
    const now = new Date();

    const today = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");

    if (
      event.registrationDeadline &&
      today > event.registrationDeadline
    ) {
      return true;
    }

    if (event.date && today >= event.date) {
      return true;
    }

    return false;
  }

  // GET TICKET PRICE
  function getTicketPrice(
    event,
    attendeeType = form.attendeeType
  ) {
    const price =
      attendeeType === "Member"
        ? event.memberTicketPrice
        : event.nonMemberTicketPrice;

    if (
      price === undefined ||
      price === null ||
      price === ""
    ) {
      return null;
    }

    const amount = Number(price);

    return Number.isFinite(amount) && amount >= 0
      ? amount
      : null;
  }

  // OPEN REGISTRATION MODAL
  function openRegistration(event, waitingList = false) {
    setActiveEvent(event);
    setForm(initialForm);
    setFormError("");
    setNotice("");
    setIsWaitingList(waitingList);
    setTicketData(null);
    setIsMemberLoginCompleted(false);
  }

  // CLOSE REGISTRATION MODAL
  function closeRegistration() {
    if (submitting) return;

    setActiveEvent(null);
    setForm(initialForm);
    setFormError("");
    setIsWaitingList(false);
    setIsMemberLoginCompleted(false);
  }

  // COMPLETE MEMBER REGISTRATION AFTER LOGIN
  async function resumeMemberRegistration(
    event,
    waitingList = false
  ) {
    if (!event) return;

    setSubmitting(true);
    setFormError("");
    setIsMemberLoginCompleted(true);

    try {
      const endpoint = waitingList
        ? "/api/events/waitlist"
        : "/api/events";

      const requestBody = {
        eventId: event._id || event.id,
        attendeeType: "Member",
      };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      // LOGIN SESSION COULD NOT BE VERIFIED
      if (response.status === 401) {
        setIsMemberLoginCompleted(false);

        setFormError(
          "Your login session could not be verified. Please log in again with your WBC member account."
        );

        return;
      }

      // HANDLE REGISTRATION ERRORS
      if (!response.ok) {
        setFormError(
          data.message ||
          (waitingList
            ? "Unable to join the waiting list."
            : "Member registration could not be completed.")
        );

        return;
      }

      // WAITING LIST SUCCESS
      if (waitingList) {
        setNotice(
          `${data.message || "Successfully joined the waiting list."} ${data.waitingList?.queuePosition
            ? `Your queue position is ${data.waitingList.queuePosition}.`
            : ""
          }`
        );

        setActiveEvent(null);
        setForm(initialForm);
        setIsWaitingList(false);
        setIsMemberLoginCompleted(false);

        await loadEvents(false);

        return;
      }

      // SUCCESSFUL EVENT REGISTRATION
      if (
        data.registration?.ticketIssued === true &&
        data.registration?.ticketId
      ) {
        setTicketData(data.registration);
        setNotice("");
        setActiveEvent(null);
        setForm(initialForm);
        setIsWaitingList(false);
        setIsMemberLoginCompleted(false);

        await loadEvents(false);

        return;
      }

      // REGISTRATION RESPONSE WITHOUT TICKET
      setNotice(
        data.message ||
        "Registration submitted, but ticket details are not available yet."
      );

      setActiveEvent(null);
      setForm(initialForm);
      setIsWaitingList(false);
      setIsMemberLoginCompleted(false);

      await loadEvents(false);

    } catch (error) {
      console.error(
        "Member event registration error:",
        error
      );

      setFormError(
        "Something went wrong while completing your registration. Please try again."
      );

    } finally {
      setSubmitting(false);
    }
  }

  // RESUME PENDING MEMBER REGISTRATION AFTER LOGIN
  useEffect(() => {
    if (loading || loadError) return;

    let pendingData = null;

    try {
      const savedRegistration =
        window.sessionStorage.getItem(
          PENDING_MEMBER_REGISTRATION_KEY
        );

      if (!savedRegistration) return;

      pendingData = JSON.parse(savedRegistration);

      // Remove immediately so the same registration
      // is not automatically submitted more than once.
      window.sessionStorage.removeItem(
        PENDING_MEMBER_REGISTRATION_KEY
      );

    } catch (error) {
      console.error(
        "Pending member registration read error:",
        error
      );

      try {
        window.sessionStorage.removeItem(
          PENDING_MEMBER_REGISTRATION_KEY
        );
      } catch {
        // Ignore storage cleanup errors.
      }

      setNotice(
        "Unable to restore your previous event registration. Please select the event again."
      );

      return;
    }

    if (!pendingData?.eventId) return;

    const selectedEvent = approvedEvents.find(
      (event) =>
        String(event._id || event.id) ===
        String(pendingData.eventId)
    );

    if (!selectedEvent) {
      setNotice(
        "The event you selected is no longer available. Please check the upcoming events."
      );

      return;
    }

    // RESTORE THE SELECTED EVENT
    setActiveEvent(selectedEvent);

    setForm({
      ...initialForm,
      attendeeType: "Member",
    });

    setFormError("");
    setNotice("");
    setTicketData(null);

    setIsWaitingList(
      pendingData.isWaitingList === true
    );

    setIsMemberLoginCompleted(true);

    // NOW CHECK MEMBER IDENTITY AND DUPLICATE REGISTRATION
    // THROUGH THE SERVER AFTER LOGIN.
    resumeMemberRegistration(
      selectedEvent,
      pendingData.isWaitingList === true
    );

  }, [loading, loadError, approvedEvents]);

  // HANDLE REGISTRATION SUBMISSION
  async function handleRegistration(e) {
    e.preventDefault();

    if (!activeEvent) return;

    const selectedType = isWaitingList
      ? "Member"
      : form.attendeeType;

    const selectedPrice = getTicketPrice(
      activeEvent,
      selectedType
    );

    if (!isWaitingList && selectedPrice === null) {
      setFormError(
        "The ticket price for this attendee type has not been configured. Please contact the event organiser."
      );

      return;
    }

    // VALIDATE NON-MEMBER DETAILS
    if (
      !isWaitingList &&
      selectedType === "Non-Member"
    ) {
      if (
        !form.fullName.trim() ||
        !form.email.trim() ||
        !form.phone.trim()
      ) {
        setFormError(
          "Please complete your name, email and phone number."
        );

        return;
      }

      if (!/^\d{10}$/.test(form.phone)) {
        setFormError(
          "Please enter a valid 10-digit mobile number."
        );

        return;
      }

      if (
        !form.businessName.trim() ||
        !form.businessCategory.trim() ||
        !form.businessDescription.trim()
      ) {
        setFormError(
          "Please enter your business name, business category and business description."
        );

        return;
      }
    }

    // MEMBER FLOW
    // FIRST SAVE EVENT DETAILS AND SEND MEMBER TO LOGIN.
    // DUPLICATE CHECK WILL HAPPEN AFTER SUCCESSFUL LOGIN.
    if (selectedType === "Member") {
      // If the member has already returned from login,
      // retry the server registration request directly.
      if (isMemberLoginCompleted) {
        await resumeMemberRegistration(
          activeEvent,
          isWaitingList
        );

        return;
      }

      try {
        const pendingRegistration = {
          eventId: String(
            activeEvent._id || activeEvent.id
          ),
          isWaitingList: Boolean(isWaitingList),
        };

        window.sessionStorage.setItem(
          PENDING_MEMBER_REGISTRATION_KEY,
          JSON.stringify(pendingRegistration)
        );

        // Always ask the member to log in for event registration.
        router.push("/login?redirect=%2Fevents");

        return;

      } catch (error) {
        console.error(
          "Could not save pending event registration:",
          error
        );

        setFormError(
          "Unable to continue to login. Please enable browser session storage and try again."
        );

        return;
      }
    }

    // NON-MEMBER REGISTRATION FLOW
    // THIS FLOW REMAINS UNCHANGED.
    setSubmitting(true);
    setFormError("");

    try {
      const endpoint = isWaitingList
        ? "/api/events/waitlist"
        : "/api/events";

      const requestBody = {
        eventId: activeEvent._id || activeEvent.id,
        attendeeType: selectedType,
      };

      if (
        selectedType === "Non-Member" &&
        !isWaitingList
      ) {
        requestBody.fullName = form.fullName.trim();
        requestBody.email = form.email.trim();
        requestBody.phone = form.phone.trim();

        requestBody.businessName =
          form.businessName.trim();

        requestBody.businessCategory =
          form.businessCategory.trim();

        requestBody.businessDescription =
          form.businessDescription.trim();

        requestBody.website = form.website.trim();
        requestBody.instagram = form.instagram.trim();
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (!response.ok) {
        setFormError(
          data.message ||
          "Registration could not be submitted."
        );

        return;
      }

      // NON-MEMBER WAITING LIST
      if (isWaitingList) {
        setNotice(
          `${data.message || "Successfully joined the waiting list."} ${data.waitingList?.queuePosition
            ? `Your queue position is ${data.waitingList.queuePosition}.`
            : ""
          }`
        );

      } else if (
        data.registration?.ticketIssued === true &&
        data.registration?.ticketId
      ) {
        // NON-MEMBER TICKET
        setTicketData(data.registration);
        setNotice("");

      } else {
        setNotice(
          data.message ||
          "Registration submitted, but ticket details are not available yet."
        );
      }

      setActiveEvent(null);
      setForm(initialForm);
      setIsWaitingList(false);

      await loadEvents(false);

    } catch (error) {
      console.error(
        "Non-Member event submission error:",
        error
      );

      setFormError(
        "Something went wrong. Please try again."
      );

    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-6">

      {/* SUCCESS NOTICE */}
      {notice && (
        <div
          role="status"
          className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-left text-sm font-medium text-green-800"
        >
          {notice}
        </div>
      )}

      {/* LOADING */}
      {loading ? (
        <div className="rounded-2xl bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#542642]">
            Loading upcoming events...
          </p>
        </div>

      ) : loadError ? (
        <div className="rounded-2xl border border-red-200 bg-white px-6 py-12 text-center">
          <p className="text-sm text-red-600">
            {loadError}
          </p>

          <button
            type="button"
            onClick={() => loadEvents()}
            className="mt-4 rounded-full bg-[#542642] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#713653]"
          >
            Try Again
          </button>
        </div>

      ) : approvedEvents.length > 0 ? (

        /* APPROVED EVENTS */
        <div className="grid gap-5 text-left sm:grid-cols-2 lg:grid-cols-3">

          {approvedEvents.map((event) => {
            const eventId = event._id || event.id;

            const totalSeats =
              Number(event.totalSeats) || 0;

            const registrations =
              getRegistrationCount(event);

            const seatsLeft =
              getAvailableSeats(event);

            const isFull =
              seatsLeft !== null && seatsLeft === 0;

            const isClosed =
              isRegistrationClosed(event);

            const eventImage =
              event.image ||
              event.imageUrl ||
              event.bannerImage;

            const memberPrice =
              getTicketPrice(event, "Member");

            const nonMemberPrice =
              getTicketPrice(event, "Non-Member");

            return (
              <article
                key={eventId}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#f0e1e8] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >

                {/* EVENT IMAGE */}
                <div className="relative h-44 shrink-0 overflow-hidden bg-gradient-to-br from-[#542642] via-[#713653] to-[#a34f75]">

                  {eventImage && (
                    <img
                      src={eventImage}
                      alt={event.title || "Event"}
                      className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  )}

                  {eventImage && (
                    <div className="absolute inset-0 bg-gradient-to-t from-[#321726]/90 via-[#321726]/30 to-transparent" />
                  )}

                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-pink-200">
                      Women Business Club
                    </p>

                    <h3 className="mt-1 text-xl font-bold leading-tight text-white">
                      {event.title}
                    </h3>
                  </div>

                  <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-semibold text-[#8b4565] shadow">
                    {event.type || "Community Event"}
                  </span>
                </div>

                {/* EVENT DETAILS */}
                <div className="flex flex-1 flex-col p-5">

                  <div className="grid grid-cols-2 gap-x-3 gap-y-4">

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#a34f75]">
                        Date
                      </p>

                      <p className="mt-1 text-sm font-medium text-[#542642]">
                        {formatDate(event.date)}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#a34f75]">
                        Time
                      </p>

                      <p className="mt-1 text-sm font-medium text-[#542642]">
                        {event.time || "To be announced"}
                      </p>
                    </div>

                    <div className="col-span-2">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#a34f75]">
                        Venue
                      </p>

                      <p className="mt-1 text-sm font-medium text-[#542642]">
                        {event.venue ||
                          event.location ||
                          "To be announced"}
                      </p>
                    </div>

                  </div>

                  {event.description && (
                    <p className="mt-4 line-clamp-3 text-sm leading-6 text-[#78636e]">
                      {event.description}
                    </p>
                  )}

                  {/* TICKET PRICING */}
                  <div className="mt-5 border-t border-[#f0e1e8] pt-4">
                    <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#542642]">
                      Ticket Pricing
                    </p>

                    <div className="grid grid-cols-2 gap-2">

                      <div className="rounded-xl border border-[#d7e9df] bg-[#f0f8f3] p-3">
                        <span className="inline-block rounded-full bg-[#d7eadf] px-2 py-1 text-[10px] font-bold text-[#286342]">
                          MEMBER
                        </span>

                        <p className="mt-2 text-lg font-bold text-[#286342]">
                          {formatPrice(memberPrice)}
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#e8d8c5] bg-[#fcf5eb] p-3">
                        <span className="inline-block rounded-full bg-[#f1e2ce] px-2 py-1 text-[10px] font-bold text-[#895b2c]">
                          NON-MEMBER
                        </span>

                        <p className="mt-2 text-lg font-bold text-[#895b2c]">
                          {formatPrice(nonMemberPrice)}
                        </p>
                      </div>

                    </div>
                  </div>

                  {/* SEAT AVAILABILITY */}
                  <div className="mt-5 rounded-xl bg-[#faf5f8] p-4">

                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-semibold text-[#542642]">
                        Seat Availability
                      </p>

                      {isFull ? (
                        <span className="rounded-full bg-red-100 px-3 py-1 text-[10px] font-bold text-red-700">
                          FULL
                        </span>
                      ) : (
                        <span className="rounded-full bg-green-100 px-3 py-1 text-[10px] font-bold text-green-700">
                          OPEN
                        </span>
                      )}
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 text-center">

                      <div>
                        <p className="text-lg font-bold text-[#542642]">
                          {totalSeats > 0 ? totalSeats : "—"}
                        </p>

                        <p className="text-[10px] text-[#84727b]">
                          Total
                        </p>
                      </div>

                      <div>
                        <p className="text-lg font-bold text-[#542642]">
                          {registrations}
                        </p>

                        <p className="text-[10px] text-[#84727b]">
                          Registered
                        </p>
                      </div>

                      <div>
                        <p className="text-lg font-bold text-[#542642]">
                          {seatsLeft !== null ? seatsLeft : "—"}
                        </p>

                        <p className="text-[10px] text-[#84727b]">
                          Available
                        </p>
                      </div>

                    </div>
                  </div>

                  {/* EVENT ACTIONS */}
                  <div className="mt-auto border-t border-[#f0e1e8] pt-5">

                    <Link
                      href={`/events/${encodeURIComponent(String(eventId))}`}
                      className="flex w-full items-center justify-center rounded-lg border border-[#542642] bg-white px-3 py-3 text-sm font-semibold text-[#542642] transition hover:bg-[#faf5f8]"
                    >
                      View Event Details →
                    </Link>

                    {isClosed ? (
                      <p className="mt-3 text-center text-sm font-semibold text-red-600">
                        Registration Closed
                      </p>

                    ) : isFull ? (
                      <>
                        <p className="mt-3 text-center text-xs font-semibold text-red-600">
                          All seats are currently booked.
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            openRegistration(event, true)
                          }
                          className="mt-3 w-full rounded-lg bg-[#542642] px-3 py-3 text-sm font-semibold text-white transition hover:bg-[#713653]"
                        >
                          Join Waiting List
                        </button>
                      </>

                    ) : (
                      <button
                        type="button"
                        onClick={() => openRegistration(event)}
                        className="mt-3 w-full rounded-lg bg-[#542642] px-3 py-3 text-sm font-semibold text-white transition hover:bg-[#713653]"
                      >
                        Register for Event
                      </button>
                    )}

                  </div>
                </div>
              </article>
            );
          })}

        </div>

      ) : (

        /* NO UPCOMING EVENTS */
        <div className="rounded-2xl border border-dashed border-[#d9bdcb] bg-white px-6 py-12 text-center">
          <h3 className="text-lg font-bold text-[#542642]">
            No Upcoming Events Yet
          </h3>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#84727b]">
            New community events will appear here once they are approved and announced.
          </p>
        </div>
      )}

      {/* REGISTRATION MODAL */}
      {activeEvent && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-registration-title"
        >
          <div className="my-auto max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">

            {/* MODAL HEADER */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="event-registration-title"
                  className="text-xl font-bold text-[#542642]"
                >
                  {isWaitingList
                    ? "Join Event Waiting List"
                    : "Event Registration"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {activeEvent.title}
                </p>
              </div>

              <button
                type="button"
                onClick={closeRegistration}
                disabled={submitting}
                aria-label="Close registration form"
                className="text-2xl text-gray-500 hover:text-gray-800 disabled:opacity-50"
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleRegistration}
              className="mt-6 space-y-4"
            >

              {/* WAITING LIST MESSAGE */}
              {isWaitingList ? (
                <div className="rounded-xl border border-[#ead6e1] bg-[#faf5f8] p-4">

                  <p className="text-sm font-semibold text-[#542642]">
                    WBC Member Waiting List
                  </p>

                  <p className="mt-2 text-sm leading-6 text-[#624c57]">
                    Member login is required to join this waiting list.
                  </p>

                </div>

              ) : (

                /* ATTENDEE TYPE */
                <div>
                  <label
                    htmlFor="attendeeType"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Select Attendee Type
                  </label>

                  <select
                    id="attendeeType"
                    value={form.attendeeType}
                    onChange={(e) => {
                      setForm({
                        ...initialForm,
                        attendeeType: e.target.value,
                      });

                      setFormError("");
                      setIsMemberLoginCompleted(false);
                    }}
                    disabled={submitting}
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#542642] disabled:bg-gray-100"
                  >
                    <option value="Member">
                      WBC Member
                    </option>

                    <option value="Non-Member">
                      Non-Member
                    </option>
                  </select>
                </div>
              )}

              {/* MEMBER REGISTRATION */}
              {form.attendeeType === "Member" ? (

                <div className="rounded-xl border border-[#d7e9df] bg-[#f0f8f3] p-4">

                  <p className="text-sm font-semibold text-[#286342]">
                    Member Registration
                  </p>

                  <p className="mt-2 text-sm leading-6 text-[#456b53]">
                    {isMemberLoginCompleted
                      ? "Your login was successful. Your WBC membership and existing event registration are being verified."
                      : "Continue using your WBC account. You will be redirected to the member login page. After successful login, you will return here and your registration will be checked automatically."}
                  </p>

                </div>

              ) : (

                /* NON-MEMBER REGISTRATION FORM */
                !isWaitingList && (
                  <>

                    {/* FULL NAME */}
                    <div>
                      <label
                        htmlFor="attendeeName"
                        className="mb-2 block text-sm font-semibold text-gray-700"
                      >
                        Full Name *
                      </label>

                      <input
                        id="attendeeName"
                        required
                        type="text"
                        maxLength={100}
                        value={form.fullName}
                        onChange={(e) =>
                          updateForm("fullName", e.target.value)
                        }
                        placeholder="Enter your full name"
                        disabled={submitting}
                        className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#542642] disabled:bg-gray-100"
                      />
                    </div>

                    {/* EMAIL */}
                    <div>
                      <label
                        htmlFor="attendeeEmail"
                        className="mb-2 block text-sm font-semibold text-gray-700"
                      >
                        Email Address *
                      </label>

                      <input
                        id="attendeeEmail"
                        required
                        type="email"
                        maxLength={254}
                        value={form.email}
                        onChange={(e) =>
                          updateForm("email", e.target.value)
                        }
                        placeholder="Enter your email"
                        disabled={submitting}
                        className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#542642] disabled:bg-gray-100"
                      />
                    </div>

                    {/* PHONE */}
                    <div>
                      <label
                        htmlFor="attendeePhone"
                        className="mb-2 block text-sm font-semibold text-gray-700"
                      >
                        Phone Number *
                      </label>

                      <input
                        id="attendeePhone"
                        required
                        type="tel"
                        inputMode="numeric"
                        pattern="[0-9]{10}"
                        maxLength={10}
                        value={form.phone}
                        onChange={(e) =>
                          updateForm(
                            "phone",
                            e.target.value.replace(/\D/g, "")
                          )
                        }
                        placeholder="10 digit mobile number"
                        disabled={submitting}
                        className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#542642] disabled:bg-gray-100"
                      />
                    </div>

                    {/* BUSINESS INFORMATION */}
                    <div className="border-t border-[#ead6e1] pt-4">
                      <h3 className="text-base font-bold text-[#542642]">
                        Business Information
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-gray-500">
                        These details will be included in your Marketing Toolkit PDF.
                      </p>
                    </div>

                    {/* BUSINESS NAME */}
                    <div>
                      <label
                        htmlFor="businessName"
                        className="mb-2 block text-sm font-semibold text-gray-700"
                      >
                        Business Name *
                      </label>

                      <input
                        id="businessName"
                        required
                        type="text"
                        maxLength={150}
                        value={form.businessName}
                        onChange={(e) =>
                          updateForm("businessName", e.target.value)
                        }
                        placeholder="Enter your business name"
                        disabled={submitting}
                        className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#542642] disabled:bg-gray-100"
                      />
                    </div>

                    {/* BUSINESS CATEGORY */}
                    <div>
                      <label
                        htmlFor="businessCategory"
                        className="mb-2 block text-sm font-semibold text-gray-700"
                      >
                        Business Category *
                      </label>

                      <input
                        id="businessCategory"
                        required
                        type="text"
                        maxLength={150}
                        value={form.businessCategory}
                        onChange={(e) =>
                          updateForm(
                            "businessCategory",
                            e.target.value
                          )
                        }
                        placeholder="e.g. Fashion, Food, Education, Technology"
                        disabled={submitting}
                        className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#542642] disabled:bg-gray-100"
                      />
                    </div>

                    {/* BUSINESS DESCRIPTION */}
                    <div>
                      <label
                        htmlFor="businessDescription"
                        className="mb-2 block text-sm font-semibold text-gray-700"
                      >
                        Business Description *
                      </label>

                      <textarea
                        id="businessDescription"
                        required
                        rows={4}
                        maxLength={3000}
                        value={form.businessDescription}
                        onChange={(e) =>
                          updateForm(
                            "businessDescription",
                            e.target.value
                          )
                        }
                        placeholder="Tell us what your business does, products or services you offer..."
                        disabled={submitting}
                        className="w-full resize-y rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#542642] disabled:bg-gray-100"
                      />

                      <p className="mt-1 text-right text-xs text-gray-400">
                        {form.businessDescription.length}/3000
                      </p>
                    </div>

                    {/* WEBSITE */}
                    <div>
                      <label
                        htmlFor="businessWebsite"
                        className="mb-2 block text-sm font-semibold text-gray-700"
                      >
                        Business Website
                      </label>

                      <input
                        id="businessWebsite"
                        type="text"
                        maxLength={300}
                        value={form.website}
                        onChange={(e) =>
                          updateForm("website", e.target.value)
                        }
                        placeholder="https://example.com (optional)"
                        disabled={submitting}
                        className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#542642] disabled:bg-gray-100"
                      />
                    </div>

                    {/* INSTAGRAM */}
                    <div>
                      <label
                        htmlFor="businessInstagram"
                        className="mb-2 block text-sm font-semibold text-gray-700"
                      >
                        Instagram Handle / Link
                      </label>

                      <input
                        id="businessInstagram"
                        type="text"
                        maxLength={150}
                        value={form.instagram}
                        onChange={(e) =>
                          updateForm("instagram", e.target.value)
                        }
                        placeholder="@yourbusiness (optional)"
                        disabled={submitting}
                        className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#542642] disabled:bg-gray-100"
                      />
                    </div>

                  </>
                )
              )}

              {/* SELECTED TICKET PRICE */}
              {!isWaitingList && (
                <div className="rounded-xl bg-[#faf5f8] p-4">

                  <p className="text-sm text-gray-600">
                    Selected Ticket Price
                  </p>

                  <p className="mt-2 text-2xl font-bold text-[#542642]">
                    {formatPrice(
                      getTicketPrice(activeEvent)
                    )}
                  </p>

                  <p className="mt-3 text-xs leading-5 text-gray-500">
                    The final ticket price is determined by the event configuration.
                    This project currently uses Demo Payment for paid registrations;
                    it is not a real payment gateway confirmation.
                  </p>

                </div>
              )}

              {/* WAITING LIST INFORMATION */}
              {isWaitingList && (
                <div className="rounded-xl border border-[#ead6e1] bg-[#faf5f8] p-4">

                  <p className="text-sm leading-6 text-[#624c57]">
                    This event is currently full. Joining the waiting list does
                    not confirm a registration or issue an event ticket. Your
                    member login is required.
                  </p>

                </div>
              )}

              {/* FORM ERROR */}
              {formError && (
                <div
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                  {formError}
                </div>
              )}

              {/* FORM BUTTONS */}
              <div className="flex flex-col gap-3 sm:flex-row">

                <button
                  type="submit"
                  disabled={
                    submitting ||
                    (!isWaitingList &&
                      getTicketPrice(activeEvent) === null)
                  }
                  className="flex-1 rounded-lg bg-[#542642] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#713653] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting
                    ? "Please wait..."
                    : form.attendeeType === "Member" ||
                      isWaitingList
                      ? isMemberLoginCompleted
                        ? "Retry Member Registration"
                        : "Continue to Member Login / Verification"
                      : "Confirm Non-Member Registration"}
                </button>

                <button
                  type="button"
                  onClick={closeRegistration}
                  disabled={submitting}
                  className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

      {/* EVENT ENTRY TICKET + MARKETING TOOLKIT */}
      {ticketData && (
        <EventTicket
          ticket={ticketData}
          onClose={() => setTicketData(null)}
        />
      )}

    </div>
  );
}
