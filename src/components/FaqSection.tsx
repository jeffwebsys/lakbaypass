import { ChevronDown } from 'lucide-react';
import { getHomepageFaqs } from '@/lib/seo/corridorPages';
import { JsonLd } from './JsonLd';

export function FaqSection() {
  const faqs = getHomepageFaqs();

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <section id="faq" className="faq-section" aria-label="Frequently asked questions">
      <JsonLd data={faqSchema} />
      <div className="wrap">
        <div className="faq-head" data-reveal data-reveal-order="0">
          <span className="section-label">2026 TRB &amp; RFID FAQ</span>
          <h2 className="h-md">
            Common toll questions, <em>answered upfront.</em>
          </h2>
        </div>

        <div className="faq-list">
          {faqs.map((item, idx) => (
            <details
              key={item.question}
              className="faq-item"
              open={idx === 0}
              data-reveal
              data-reveal-order={idx % 3}
            >
              <summary className="faq-q">
                <span>{item.question}</span>
                <ChevronDown size={17} className="faq-chevron" aria-hidden="true" />
              </summary>
              <p className="faq-a">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
