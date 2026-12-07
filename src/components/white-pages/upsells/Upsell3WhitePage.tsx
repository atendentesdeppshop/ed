"use client";

import React from 'react';
import Link from 'next/link';
import Script from 'next/script';
import styles from './Upsell3WhitePage.module.css';

interface Upsell3WhitePageProps {
  checkoutLink: string;
  declineLink: string;
}

export default function Upsell3WhitePage({ checkoutLink, declineLink }: Upsell3WhitePageProps) {
  React.useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).digistoreUpsell) {
      (window as any).digistoreUpsell();
    }
  }, []);

  return (
    <div className={styles.mainWrapper}>
      <Script 
        src="https://www.digistore24-scripts.com/service/digistore.js"
        strategy="afterInteractive"
        onLoad={() => {
          if (typeof window !== 'undefined' && (window as any).digistoreUpsell) {
            (window as any).digistoreUpsell();
          }
        }}
      />
      <div className={styles.topBar}>
        Premium Landscaping Upgrade · Palms, Structure & Resort-Style Impact
      </div>

      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroMain}>
            <span className={styles.eyebrow}>Premium Upgrade For High-Impact Landscaping</span>

            <h1>Palms & Premium Landscaping</h1>

            <p className={styles.heroSubtitle}>
              Learn how to use palms and ornamental plants to create a more elegant, structured,
              high-value garden with a resort-inspired visual impact.
            </p>

            <div className={styles.heroButtons}>
              <a href="#what-you-get" className={styles.btnSecondary}>See What’s Included</a>
            </div>
          </div>

          <div className={styles.heroCard}>
            <h2>The Right Palm Can Change the Entire Look of a Property</h2>

            <p>
              Palms are not just plants. When chosen and positioned correctly, they can create height,
              elegance, symmetry, and a premium landscape effect that makes an outdoor space feel more
              refined.
            </p>

            <p>
              This upgrade helps you understand how to choose, plant, and care for palms and ornamental
              plants without making expensive placement mistakes.
            </p>

            <div className={styles.valueMini}>
              <span>Inside This Upgrade</span>

              <div className={styles.valueList}>
                <div>Choosing the right palm</div>
                <div>Premium visual placement</div>
                <div>Planting safety basics</div>
                <div>Fast-growth care routines</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className={styles.whitePageContainer}>
          <div className={styles.sectionHeader}>
            <span className={styles.eyebrow}>Product Overview</span>
            <h2>What Is Palms & Premium Landscaping?</h2>
            <p>
              A premium digital guide focused on helping homeowners and garden lovers create a more
              impressive landscape using palms, ornamental plants, and high-impact design principles.
            </p>
          </div>

          <div className={styles.premiumBox}>
            <p>
              <strong>Palms & Premium Landscaping</strong> is designed for people who want to create a
              more elegant garden, backyard, entrance, pool area, patio, or front yard with plants that
              create a stronger visual presence.
            </p>

            <p>
              Inside, you will learn how to choose palm varieties, understand where they fit best,
              avoid risky planting near walls and structures, support healthy growth, and use ornamental
              plants to create a more valuable-looking outdoor environment.
            </p>
          </div>
        </section>

        <section className={styles.whitePageContainer} id="what-you-get">
          <div className={styles.sectionHeader}>
            <span className={styles.eyebrow}>What You Will Receive</span>
            <h2>Create a Garden With More Presence, Height & Premium Appeal</h2>
            <p>
              This guide gives you practical landscaping strategies for using palms and ornamental plants
              in a beautiful, structured, and beginner-friendly way.
            </p>
          </div>

          <div className={styles.grid}>
            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>1</div>
              <h3>Palm Variety Guide</h3>
              <p>
                Learn the differences between popular palm types and how to choose a better option for your space.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>2</div>
              <h3>Premium Placement</h3>
              <p>
                Understand where palms create stronger visual impact in entrances, gardens, patios, and pool areas.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>3</div>
              <h3>Safe Planting Basics</h3>
              <p>
                Learn what to consider before planting near walls, structures, paths, and outdoor living areas.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>4</div>
              <h3>Growth & Fertilization</h3>
              <p>
                Discover care routines that support healthier development and a stronger ornamental appearance.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>5</div>
              <h3>Ornamental Pairing</h3>
              <p>
                Learn how to combine palms with other plants to create a more complete and polished landscape.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>6</div>
              <h3>High-Value Garden Look</h3>
              <p>
                Apply simple visual principles used in premium landscaping to make your outdoor space look more refined.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.whitePageContainer}>
          <div className={styles.sectionHeader}>
            <span className={styles.eyebrow}>Who This Is For</span>
            <h2>This Upgrade Is Perfect For You If...</h2>
          </div>

          <div className={styles.audienceList}>
            <div className={styles.audienceItem}>
              You have a backyard, front yard, patio, pool area, or outdoor entrance to improve.
            </div>

            <div className={styles.audienceItem}>
              You want a more premium, resort-style, or high-impact garden appearance.
            </div>

            <div className={styles.audienceItem}>
              You like palms but do not know which type is best for your space.
            </div>

            <div className={styles.audienceItem}>
              You want to avoid planting mistakes that may affect walls, paths, or structures.
            </div>

            <div className={styles.audienceItem}>
              You want to combine palms with ornamental plants in a more elegant way.
            </div>

            <div className={styles.audienceItem}>
              You want a landscape that feels more valuable, organized, and visually impressive.
            </div>
          </div>
        </section>

        <section className={styles.priceSection}>
          <div className={styles.priceContent}>
            <span className={styles.eyebrow}>Special One-Time Upgrade</span>
            <h2>Add Palms & Premium Landscaping To Your Order Today</h2>
            <p>
              Get instant digital access to this premium landscaping guide and learn how to create
              a stronger, more elegant garden using palms and ornamental plants.
            </p>

            <div className={styles.mainPrice}>$69 USD</div>

            <p>One-time payment. Digital product delivered online.</p>

            <div className={styles.offerActions}>
              <a href={checkoutLink} className={styles.btnPrimary}>Yes, Add This To My Order</a>
              <a href={declineLink} className={styles.btnDecline}>No, I’ll Pass On This Upgrade</a>
            </div>

            <div className={styles.declineNote}>
              You can continue without this upgrade by choosing the decline option.
            </div>
          </div>
        </section>

        <section className={styles.whitePageContainer}>
          <div className={`${styles.premiumBox} ${styles.guarantee}`}>
            <div className={styles.seal}>
              60-Day<br />
              Satisfaction<br />
              Guarantee
            </div>

            <div>
              <div className={styles.sectionHeader} style={{ marginBottom: '18px' }}>
                <span className={styles.eyebrow}>Guarantee</span>
                <h2>Your Purchase Is Protected</h2>
              </div>

              <p>
                You are covered by a <strong>60-day satisfaction guarantee</strong>.
                If you feel this upgrade is not the right fit for you, you may request a refund
                within 60 calendar days after purchase, according to the refund policy below.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.whitePageContainer}>
          <div className={styles.sectionHeader}>
            <span className={styles.eyebrow}>Legal Information</span>
            <h2>Policies, Terms & Important Notices</h2>
            <p>
              Please read the information below before completing your purchase.
            </p>
          </div>

          <div className={styles.legalGrid}>
            <div className={styles.legalCard}>
              <h3>Legal Disclaimer</h3>
              <p>
                Palms & Premium Landscaping is provided for educational and informational purposes only.
                Individual results may vary depending on palm species, climate, soil, sunlight exposure,
                irrigation, spacing, planting location, and proper application of the recommendations.
              </p>
              <p>
                This product does not guarantee property value increases, specific growth speed, structural
                safety outcomes, or professional landscaping results. For complex structural concerns, consult
                a qualified local professional.
              </p>
            </div>

            <div className={styles.legalCard}>
              <h3>Refund Policy</h3>
              <p>
                Customers may request a refund within <strong>60 calendar days</strong> after purchase,
                according to the rules of the payment platform used at checkout.
              </p>
              <p>
                To request a refund, contact support using the same email address used during purchase.
              </p>
            </div>

            <div className={styles.legalCard}>
              <h3>Privacy Policy & Promotional Emails</h3>
              <p>
                Information provided during purchase, such as name and email address, may be used to deliver
                product access, customer support, product updates, and promotional communications.
              </p>
              <p>
                You may unsubscribe from promotional emails at any time by clicking the unsubscribe link
                at the bottom of our emails or by contacting customer support.
              </p>
              <p>
                Personal information will not be sold or shared with third parties for commercial purposes
                without consent, except when required for payment processing, product delivery, or legal compliance.
              </p>
            </div>

            <div className={styles.legalCard}>
              <h3>Terms of Use</h3>
              <p>
                By purchasing Palms & Premium Landscaping, you receive an individual, non-transferable
                license to access the digital content.
              </p>
              <p>
                Copying, reselling, distributing, publicly sharing, or reproducing any part of the material
                without prior authorization is strictly prohibited.
              </p>
              <p>
                Misuse of the content may result in access cancellation and other applicable measures.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.whitePageContainer}>
          <div className={styles.contactBox}>
            <h2>Contact & Support</h2>
            <p>
              For questions about access, payment, refund requests, or product support, please contact:
            </p>
            <strong>innerbloomsystem@outlook.com</strong>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>© 2026 Palms & Premium Landscaping. All rights reserved.</p>
        <p>Digital educational product about palms, ornamental plants, and residential landscaping.</p>
      </footer>
    </div>
  );
}
