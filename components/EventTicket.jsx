// "use client";

// import { useRef, useState } from "react";
// import { QRCodeSVG } from "qrcode.react";
// import { toPng } from "html-to-image";
// import { jsPDF } from "jspdf";

// /* -------------------------------------------------------
//    HELPER FUNCTIONS
// ------------------------------------------------------- */

// function formatDate(value) {
//     if (!value) return "To be announced";

//     const dateValue = String(value);

//     const date = new Date(
//         dateValue.includes("T")
//             ? dateValue
//             : `${dateValue}T00:00:00`
//     );

//     if (Number.isNaN(date.getTime())) {
//         return dateValue;
//     }

//     return date.toLocaleDateString("en-IN", {
//         weekday: "long",
//         day: "numeric",
//         month: "long",
//         year: "numeric",
//     });
// }

// function getValue(value) {
//     if (value === undefined || value === null || String(value).trim() === "") {
//         return "Not provided";
//     }

//     return String(value).trim();
// }

// function getSafeFileName(value) {
//     return String(value || "WBC")
//         .replace(/[^a-zA-Z0-9-_]/g, "-")
//         .slice(0, 60);
// }

// function formatPrice(value) {
//     if (value === undefined || value === null || value === "") {
//         return "Not announced";
//     }

//     const amount = Number(value);

//     if (!Number.isFinite(amount) || amount < 0) {
//         return "Not announced";
//     }

//     return `₹${amount.toLocaleString("en-IN")}`;
// }

// function getPaymentLabel(ticket) {
//     if (ticket.paymentStatus === "Not Required") {
//         return "Free Event - No Payment Required";
//     }

//     if (ticket.paymentVerificationMethod === "Demo Payment") {
//         return "Demo Payment - Simulation Only";
//     }

//     return getValue(ticket.paymentStatus);
// }

// /* -------------------------------------------------------
//    PDF GENERATION

//    Creates separate A4 PDF files.

//    Long content automatically continues onto
//    additional A4 pages.
// ------------------------------------------------------- */

// async function createPdf(element, fileName) {
//     if (!element) {
//         throw new Error("PDF content is not available.");
//     }

//     if (document.fonts?.ready) {
//         await document.fonts.ready;
//     }

//     const imageData = await toPng(element, {
//         cacheBust: true,
//         pixelRatio: 2,
//         backgroundColor: "#ffffff",
//     });

//     // Read the actual generated image dimensions.
//     const image = new Image();
//     image.src = imageData;

//     if (typeof image.decode === "function") {
//         await image.decode();
//     } else {
//         await new Promise((resolve, reject) => {
//             image.onload = resolve;
//             image.onerror = reject;
//         });
//     }

//     const pdf = new jsPDF({
//         orientation: "portrait",
//         unit: "mm",
//         format: "a4",
//     });

//     const pageWidth = pdf.internal.pageSize.getWidth();
//     const pageHeight = pdf.internal.pageSize.getHeight();

//     const margin = 10;

//     const usableWidth = pageWidth - margin * 2;
//     const usableHeight = pageHeight - margin * 2;

//     if (!image.naturalWidth || !image.naturalHeight) {
//         throw new Error("PDF content has invalid image dimensions.");
//     }

//     // Scale content to fit the A4 page width.
//     const scale = usableWidth / image.naturalWidth;
//     const renderedHeight = image.naturalHeight * scale;

//     // Calculate the number of A4 pages required.
//     const pageCount = Math.max(
//         1,
//         Math.ceil(renderedHeight / usableHeight)
//     );

//     for (let page = 0; page < pageCount; page += 1) {
//         if (page > 0) {
//             pdf.addPage();
//         }

//         /*
//           The same image is shifted upwards for each page.
//           The PDF page boundary clips the previous content,
//           allowing long content to continue on the next page.
//         */

//         pdf.addImage(
//             imageData,
//             "PNG",
//             margin,
//             margin - page * usableHeight,
//             usableWidth,
//             renderedHeight
//         );

//         // Page number in the bottom margin.
//         pdf.setFont("helvetica", "normal");
//         pdf.setFontSize(8);
//         pdf.setTextColor(120, 100, 110);

//         pdf.text(
//             `Page ${page + 1} of ${pageCount}`,
//             pageWidth / 2,
//             pageHeight - 4,
//             { align: "center" }
//         );
//     }

//     pdf.save(fileName);
// }

// /* -------------------------------------------------------
//    REUSABLE TICKET DETAIL
// ------------------------------------------------------- */

// function TicketDetail({ label, value }) {
//     return (
//         <div className="min-w-0">
//             <p className="text-[10px] font-bold uppercase tracking-widest text-[#a34f75]">
//                 {label}
//             </p>

//             <p className="mt-1 break-words text-sm font-semibold text-[#542642]">
//                 {getValue(value)}
//             </p>
//         </div>
//     );
// }

// /* -------------------------------------------------------
//    MAIN COMPONENT
// ------------------------------------------------------- */

// export default function EventTicket({ ticket, onClose }) {
//     const ticketRef = useRef(null);
//     const toolkitRef = useRef(null);

//     const [downloading, setDownloading] = useState("");
//     const [downloadError, setDownloadError] = useState("");

//     if (!ticket) return null;

//     const safeName = getSafeFileName(
//         ticket.ticketNumber ||
//         ticket.ticketId ||
//         ticket.registrationId ||
//         "WBC-Registration"
//     );

//     /*
//       This QR contains a unique ticket reference only.

//       Actual scanner-based ticket validation requires
//       a separate authorised WBC check-in system.
//     */

//     const qrValue = ticket.ticketId
//         ? `WBC-TICKET:${ticket.ticketId}`
//         : "";

//     const businessName = getValue(ticket.businessName);

//     const businessCategory = getValue(
//         ticket.businessCategory || ticket.category
//     );

//     const businessDescription = getValue(
//         ticket.businessDescription || ticket.description
//     );

//     const website = getValue(ticket.website);
//     const instagram = getValue(ticket.instagram);

//     const registrationId = getValue(ticket.registrationId);
//     const ticketNumber = getValue(ticket.ticketNumber);

//     const registrationNumber = getValue(
//         ticket.registrationNumberLabel ||
//         ticket.registrationNumber
//     );

//     const attendeeType =
//         ticket.attendeeType === "Member"
//             ? "WBC MEMBER"
//             : ticket.attendeeType === "Non-Member"
//                 ? "NON-MEMBER"
//                 : getValue(ticket.attendeeType).toUpperCase();

//     async function downloadEntryTicket() {
//         setDownloading("ticket");
//         setDownloadError("");

//         try {
//             await createPdf(
//                 ticketRef.current,
//                 `${safeName}-Entry-Ticket.pdf`
//             );
//         } catch (error) {
//             console.error("Entry Ticket PDF error:", error);

//             setDownloadError(
//                 "Entry Ticket PDF could not be generated. Please try again."
//             );
//         } finally {
//             setDownloading("");
//         }
//     }

//     async function downloadMarketingToolkit() {
//         setDownloading("toolkit");
//         setDownloadError("");

//         try {
//             await createPdf(
//                 toolkitRef.current,
//                 `${safeName}-Marketing-Toolkit.pdf`
//             );
//         } catch (error) {
//             console.error("Marketing Toolkit PDF error:", error);

//             setDownloadError(
//                 "Marketing Toolkit PDF could not be generated. Please try again."
//             );
//         } finally {
//             setDownloading("");
//         }
//     }

//     function handleClose() {
//         if (downloading) return;

//         if (onClose) {
//             onClose();
//         }
//     }

//     return (
//         <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/70 p-3 sm:p-6">
//             <div className="my-auto w-full max-w-4xl rounded-3xl bg-white p-4 shadow-2xl sm:p-7">

//                 {/* SUCCESS HEADER */}

//                 <div className="mb-6 flex items-start justify-between gap-3">
//                     <div>
//                         <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-green-800">
//                             Ticket Generated
//                         </span>

//                         <h2 className="mt-3 text-2xl font-bold text-[#542642] sm:text-3xl">
//                             Your Registration Details Are Ready!
//                         </h2>

//                         <p className="mt-2 text-sm leading-6 text-[#78636e]">
//                             Download your Entry Ticket and Marketing Toolkit
//                             separately using the buttons below.
//                         </p>
//                     </div>

//                     <button
//                         type="button"
//                         onClick={handleClose}
//                         disabled={!!downloading}
//                         aria-label="Close"
//                         className="rounded-full px-3 py-1 text-2xl text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
//                     >
//                         ×
//                     </button>
//                 </div>

//                 {/* TWO SEPARATE DOWNLOAD CARDS */}

//                 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

//                     {/* ENTRY TICKET DOWNLOAD */}

//                     <div className="rounded-2xl border border-[#e7d5df] bg-[#faf5f8] p-5">
//                         <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#542642] text-sm font-bold text-white">
//                             PDF
//                         </div>

//                         <h3 className="mt-4 text-lg font-bold text-[#542642]">
//                             Entry Ticket PDF
//                         </h3>

//                         <p className="mt-2 min-h-[48px] text-sm leading-6 text-[#78636e]">
//                             Your event admission document with ticket reference
//                             and registration details.
//                         </p>

//                         <ul className="mt-4 space-y-2 text-sm text-[#542642]">
//                             <li>✓ QR ticket reference</li>
//                             <li>✓ Ticket Number and Ticket ID</li>
//                             <li>✓ Registration ID and serial number</li>
//                             <li>✓ Attendee name and attendee type</li>
//                             <li>✓ Event date, time and venue</li>
//                             <li>✓ Ticket price and payment status</li>
//                         </ul>

//                         <button
//                             type="button"
//                             onClick={downloadEntryTicket}
//                             disabled={!!downloading}
//                             className="mt-6 w-full rounded-full bg-[#542642] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#713653] disabled:cursor-not-allowed disabled:opacity-60"
//                         >
//                             {downloading === "ticket"
//                                 ? "Preparing Entry Ticket..."
//                                 : "Download Entry Ticket PDF"}
//                         </button>
//                     </div>

//                     {/* MARKETING TOOLKIT DOWNLOAD */}

//                     <div className="rounded-2xl border border-[#ead6df] bg-[#fffaf7] p-5">
//                         <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#a34f75] text-sm font-bold text-white">
//                             PDF
//                         </div>

//                         <h3 className="mt-4 text-lg font-bold text-[#542642]">
//                             Marketing Toolkit PDF
//                         </h3>

//                         <p className="mt-2 min-h-[48px] text-sm leading-6 text-[#78636e]">
//                             A business introduction document to help you present
//                             your business and connect with entrepreneurs.
//                         </p>

//                         <ul className="mt-4 space-y-2 text-sm text-[#542642]">
//                             <li>✓ Business Name and Category</li>
//                             <li>✓ Business Description</li>
//                             <li>✓ Website and Instagram</li>
//                             <li>✓ Business Introduction Guide</li>
//                             <li>✓ Networking Tips</li>
//                             <li>✓ After-Event Follow-up Checklist</li>
//                         </ul>

//                         <button
//                             type="button"
//                             onClick={downloadMarketingToolkit}
//                             disabled={!!downloading}
//                             className="mt-6 w-full rounded-full bg-[#a34f75] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#853d60] disabled:cursor-not-allowed disabled:opacity-60"
//                         >
//                             {downloading === "toolkit"
//                                 ? "Preparing Marketing Toolkit..."
//                                 : "Download Marketing Toolkit PDF"}
//                         </button>
//                     </div>
//                 </div>

//                 {/* DOWNLOAD ERROR */}

//                 {downloadError && (
//                     <p
//                         role="alert"
//                         className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700"
//                     >
//                         {downloadError}
//                     </p>
//                 )}

//                 {/* =========================================
//                     ENTRY TICKET PDF CONTENT
//                 ========================================= */}

//                 <div className="mt-8 max-h-[55vh] overflow-auto rounded-2xl bg-[#f7f0f4] p-3 sm:p-5">
//                     <div
//                         ref={ticketRef}
//                         className="mx-auto w-full max-w-[720px] overflow-hidden rounded-2xl border border-[#e7d5df] bg-white text-[#292326]"
//                     >
//                         {/* TICKET HEADER */}

//                         <div className="bg-[#542642] px-6 py-7 text-white sm:px-8">
//                             <p className="text-xs font-bold uppercase tracking-[0.22em] text-pink-200">
//                                 Women Business Club
//                             </p>

//                             <p className="mt-1 text-[11px] tracking-widest text-pink-100">
//                                 OFFICIAL EVENT ADMISSION TICKET
//                             </p>

//                             <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
//                                 <h3 className="text-2xl font-bold leading-tight sm:text-3xl">
//                                     {getValue(ticket.eventTitle)}
//                                 </h3>

//                                 <span className="rounded-full border border-green-200/50 bg-green-400/15 px-3 py-1.5 text-xs font-bold text-green-100">
//                                     TICKET ISSUED
//                                 </span>
//                             </div>

//                             <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-pink-100">
//                                 <span>{formatDate(ticket.eventDate)}</span>

//                                 <span>
//                                     {getValue(ticket.eventTime)}
//                                 </span>
//                             </div>
//                         </div>

//                         {/* TICKET DETAILS */}

//                         <div className="grid gap-6 p-6 sm:grid-cols-[1fr_160px] sm:p-8">

//                             <div className="min-w-0">

//                                 {/* ATTENDEE TYPE */}

//                                 <div className="flex flex-wrap items-center gap-3">
//                                     <span className="text-xs font-bold uppercase tracking-widest text-[#a34f75]">
//                                         Attendee
//                                     </span>

//                                     <span
//                                         className={`rounded-full px-3 py-1.5 text-xs font-extrabold ${ticket.attendeeType === "Member"
//                                                 ? "bg-[#f4e4ec] text-[#713650]"
//                                                 : "bg-[#f1edf0] text-[#5b4a54]"
//                                             }`}
//                                     >
//                                         {attendeeType}
//                                     </span>
//                                 </div>

//                                 <p className="mt-2 break-words text-xl font-bold text-[#542642]">
//                                     {getValue(ticket.fullName)}
//                                 </p>

//                                 {/* CONTACT AND REGISTRATION DETAILS */}

//                                 <div className="mt-5 grid gap-x-5 gap-y-4 sm:grid-cols-2">
//                                     <TicketDetail
//                                         label="Mobile Number"
//                                         value={ticket.phone}
//                                     />

//                                     <TicketDetail
//                                         label="Email Address"
//                                         value={ticket.email}
//                                     />

//                                     <TicketDetail
//                                         label="Ticket Number"
//                                         value={ticketNumber}
//                                     />

//                                     <TicketDetail
//                                         label="Ticket ID"
//                                         value={ticket.ticketId}
//                                     />

//                                     <TicketDetail
//                                         label="Registration ID"
//                                         value={registrationId}
//                                     />

//                                     <TicketDetail
//                                         label="Event Registration No."
//                                         value={registrationNumber}
//                                     />

//                                     <TicketDetail
//                                         label="Ticket Price"
//                                         value={formatPrice(ticket.ticketPrice)}
//                                     />

//                                     <TicketDetail
//                                         label="Payment Status"
//                                         value={getPaymentLabel(ticket)}
//                                     />
//                                 </div>

//                                 {/* EVENT VENUE */}

//                                 <div className="mt-5 rounded-xl bg-[#faf5f8] p-3">
//                                     <p className="text-[10px] font-bold uppercase tracking-widest text-[#a34f75]">
//                                         Event Venue
//                                     </p>

//                                     <p className="mt-1 break-words text-sm font-semibold leading-6 text-[#542642]">
//                                         {getValue(ticket.eventVenue)}
//                                     </p>
//                                 </div>
//                             </div>

//                             {/* QR CODE */}

//                             <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d9bdcb] bg-[#fffafc] p-3">
//                                 {qrValue ? (
//                                     <QRCodeSVG
//                                         value={qrValue}
//                                         size={128}
//                                         level="H"
//                                         includeMargin
//                                     />
//                                 ) : (
//                                     <div className="flex h-32 w-32 items-center justify-center bg-gray-100 text-center text-xs text-gray-500">
//                                         QR reference unavailable
//                                     </div>
//                                 )}

//                                 <p className="mt-2 text-center text-[10px] font-bold uppercase tracking-wider text-[#542642]">
//                                     Ticket QR Reference
//                                 </p>

//                                 <p className="mt-1 break-all text-center text-[8px] text-[#8b7480]">
//                                     {getValue(ticket.ticketId)}
//                                 </p>
//                             </div>
//                         </div>

//                         {/* TICKET FOOTER */}

//                         <div className="border-t border-dashed border-[#d9bdcb] px-6 py-4 text-center sm:px-8">
//                             <p className="text-xs font-semibold text-[#542642]">
//                                 Please keep this ticket available for event entry.
//                             </p>

//                             <p className="mt-1 text-[10px] leading-5 text-[#8b7480]">
//                                 This QR contains your unique ticket reference.
//                                 Authorised scanner verification requires the
//                                 WBC check-in system.
//                             </p>

//                             {ticket.paymentVerificationMethod === "Demo Payment" && (
//                                 <p className="mt-2 text-[10px] font-bold leading-5 text-red-700">
//                                     DEMO MODE: Payment status is simulated. This
//                                     document is not proof of an actual payment.
//                                 </p>
//                             )}
//                         </div>
//                     </div>
//                 </div>

//                 {/* =========================================
//                     MARKETING TOOLKIT PDF CONTENT
//                 ========================================= */}

//                 <div className="mt-6 max-h-[55vh] overflow-auto rounded-2xl bg-[#f7f0f4] p-3 sm:p-5">
//                     <div
//                         ref={toolkitRef}
//                         className="mx-auto w-full max-w-[720px] overflow-hidden border border-[#ead6df] bg-white text-[#292326]"
//                     >
//                         {/* TOOLKIT HEADER */}

//                         <div className="bg-[#542642] px-7 py-8 text-white sm:px-10">
//                             <p className="text-xs font-bold uppercase tracking-[0.22em] text-pink-200">
//                                 Women Business Club
//                             </p>

//                             <p className="mt-2 text-xs tracking-widest text-pink-100">
//                                 COME TOGETHER, GROW TOGETHER
//                             </p>

//                             <h3 className="mt-7 text-3xl font-bold">
//                                 Business Marketing Toolkit
//                             </h3>

//                             <p className="mt-3 text-sm leading-6 text-pink-100">
//                                 Your business introduction and networking guide.
//                             </p>
//                         </div>

//                         <div className="space-y-6 p-7 sm:p-10">

//                             {/* BUSINESS PROFILE */}

//                             <div>
//                                 <p className="text-xs font-bold uppercase tracking-widest text-[#a34f75]">
//                                     Business Profile
//                                 </p>

//                                 <h4 className="mt-2 break-words text-2xl font-bold text-[#542642]">
//                                     {businessName}
//                                 </h4>

//                                 <p className="mt-2 break-words text-sm font-semibold text-[#a34f75]">
//                                     {businessCategory}
//                                 </p>
//                             </div>

//                             {/* BUSINESS DESCRIPTION */}

//                             <div className="rounded-xl bg-[#faf5f8] p-5">
//                                 <p className="text-xs font-bold uppercase tracking-widest text-[#a34f75]">
//                                     About the Business
//                                 </p>

//                                 <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-[#542642]">
//                                     {businessDescription}
//                                 </p>
//                             </div>

//                             {/* BUSINESS CONTACT DETAILS */}

//                             <div>
//                                 <p className="text-xs font-bold uppercase tracking-widest text-[#a34f75]">
//                                     Connect With This Business
//                                 </p>

//                                 <div className="mt-3 space-y-3 text-sm text-[#542642]">
//                                     <p className="break-all">
//                                         <strong>Website:</strong> {website}
//                                     </p>

//                                     <p className="break-all">
//                                         <strong>Instagram:</strong> {instagram}
//                                     </p>
//                                 </div>
//                             </div>

//                             {/* BUSINESS INTRODUCTION */}

//                             <div className="border-t border-[#ead6df] pt-6">
//                                 <h4 className="text-lg font-bold text-[#542642]">
//                                     Your Business Introduction
//                                 </h4>

//                                 <p className="mt-3 text-sm leading-7 text-[#6e5964]">
//                                     Use this introduction when meeting other
//                                     entrepreneurs at networking events.
//                                 </p>

//                                 <div className="mt-3 rounded-xl border border-dashed border-[#d9bdcb] p-4 text-sm leading-7 text-[#542642]">
//                                     Hello! I am {getValue(ticket.fullName)}.
//                                     I represent {businessName}, working in the
//                                     {" "}{businessCategory} category.

//                                     {businessDescription !== "Not provided"
//                                         ? ` ${businessDescription}`
//                                         : ""}

//                                     {" "}I would love to connect, exchange ideas
//                                     and explore opportunities to collaborate.
//                                 </div>
//                             </div>

//                             {/* NETWORKING TIPS */}

//                             <div className="border-t border-[#ead6df] pt-6">
//                                 <h4 className="text-lg font-bold text-[#542642]">
//                                     Networking Tips
//                                 </h4>

//                                 <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-[#6e5964]">
//                                     <li>
//                                         Introduce yourself and explain what your
//                                         business offers.
//                                     </li>

//                                     <li>
//                                         Listen to other entrepreneurs and
//                                         understand their work.
//                                     </li>

//                                     <li>
//                                         Exchange contact details with people
//                                         you would like to connect with.
//                                     </li>

//                                     <li>
//                                         Explore genuine collaboration and
//                                         partnership opportunities.
//                                     </li>

//                                     <li>
//                                         Follow up with your new connections
//                                         after the event.
//                                     </li>
//                                 </ul>
//                             </div>

//                             {/* FOLLOW-UP CHECKLIST */}

//                             <div className="border-t border-[#ead6df] pt-6">
//                                 <h4 className="text-lg font-bold text-[#542642]">
//                                     After-Event Follow-up Checklist
//                                 </h4>

//                                 <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-[#6e5964]">
//                                     <li>
//                                         Send a thank-you message to new contacts.
//                                     </li>

//                                     <li>
//                                         Share your website or business profile
//                                         when relevant.
//                                     </li>

//                                     <li>
//                                         Reconnect with potential collaborators.
//                                     </li>

//                                     <li>
//                                         Keep in touch and build long-term
//                                         professional relationships.
//                                     </li>
//                                 </ul>
//                             </div>
//                         </div>

//                         {/* TOOLKIT FOOTER */}

//                         <div className="bg-[#542642] px-7 py-5 text-center text-white sm:px-10">
//                             <p className="text-sm font-bold">
//                                 Women Business Club
//                             </p>

//                             <p className="mt-1 text-xs text-pink-100">
//                                 Come Together, Grow Together
//                             </p>
//                         </div>
//                     </div>
//                 </div>

//                 {/* FINAL CLOSE BUTTON */}

//                 <div className="mt-6 flex justify-end">
//                     <button
//                         type="button"
//                         onClick={handleClose}
//                         disabled={!!downloading}
//                         className="rounded-full border border-[#d9bdcb] px-7 py-3 text-sm font-semibold text-[#542642] hover:bg-[#faf5f8] disabled:cursor-not-allowed disabled:opacity-50"
//                     >
//                         {downloading ? "Please wait..." : "Close"}
//                     </button>
//                 </div>
//             </div>
//         </div>
//     );
// }