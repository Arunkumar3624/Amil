import React from 'react';

const FAQ_ITEMS = [
  {
    question: 'Where is Hotel Amil?',
    answer:
      'Hotel Amil is at 259-A, Madurai–Tenkasi Main Road (NH-744), Sundaranachiapuram PO, Rajapalayam 626142, Virudhunagar District, Tamil Nadu, India.',
  },
  {
    question: "What are Hotel Amil's check-in and check-out times?",
    answer: 'Check-in is at 12:00 PM and check-out is at 11:00 AM.',
  },
  {
    question: 'What facilities does Hotel Amil offer?',
    answer:
      'Hotel Amil offers air-conditioned rooms, an outdoor swimming pool, complimentary on-site parking, Saffron Restaurant, Amil Bakery and Café, Kings Bar, and a banquet hall.',
  },
  {
    question: 'How far is Hotel Amil from Madurai Airport?',
    answer:
      'Madurai Airport (IXM) is approximately 93 km from Hotel Amil, around 1.5 to 2 hours by road via NH-744. Travel time can vary.',
  },
  {
    question: 'How can I contact Hotel Amil?',
    answer:
      'Call the front desk at +91 4563 233600 or reservations at +91 78670 94947.',
  },
];

export const FAQSection: React.FC = () => (
  <section id="faq" className="section section-ivory faq-section">
    <div className="container">
      <div className="section-header reveal-sheet">
        <span className="eyebrow dark">Hotel Amil · Rajapalayam</span>
        <h2>Frequently Asked Questions</h2>
        <p className="section-sub">
          Essential details about our location, facilities, arrival times, and reservations.
        </p>
      </div>
      <div className="faq-list">
        {FAQ_ITEMS.map(({ question, answer }) => (
          <details className="faq-item" key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);
