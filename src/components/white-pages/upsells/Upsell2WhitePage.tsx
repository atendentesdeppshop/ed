"use client";

import React from 'react';
import Link from 'next/link';
import Script from 'next/script';
import styles from './Upsell2WhitePage.module.css';

interface Upsell2WhitePageProps {
  checkoutLink: string;
  declineLink: string;
}

export default function Upsell2WhitePage({ checkoutLink, declineLink }: Upsell2WhitePageProps) {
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
        Flowering Garden Upgrade · Color, Blooming & Seasonal Beauty
      </div>

      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroMain}>
            <span className={styles.eyebrow}>Premium Upgrade For a More Colorful Garden</span>

            <h1>Flowers & Colors: The Blooming Guide</h1>

            <p className={styles.heroSubtitle}>
              Learn how to encourage stronger blooms, brighter colors, and longer-lasting flowers
              so your garden looks more vibrant throughout the year.
            </p>

            <div className={styles.heroButtons}>
              <a href="#what-you-get" className={styles.btnSecondary}>See What’s Included</a>
            </div>
          </div>

          <div className={styles.heroCard}>
            <h2>A Garden Feels Different When It Finally Blooms</h2>

            <p>
              Keeping plants alive is the first step. But once your garden is healthy, the next goal
              is beauty: more color, more flowers, better timing, and a space that feels truly alive.
            </p>

            <p>
              This upgrade was created to help you understand the simple techniques that support
              flowering, color intensity, pruning, and seasonal bloom routines.
            </p>

            <div className={styles.valueMini}>
              <span>Inside This Upgrade</span>

              <div className={styles.valueList}>
                <div>Bloom stimulation basics</div>
                <div>Color intensity guidance</div>
                <div>Pruning for more flowers</div>
                <div>Seasonal flowering routines</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className={styles.whitePageContainer}>
          <div className={styles.sectionHeader}>
            <span className={styles.eyebrow}>Product Overview</span>
            <h2>What Is Flowers & Colors?</h2>
            <p>
              A premium digital guide focused on helping you create a more colorful, blooming,
              and visually impressive garden after learning the basics of plant care.
            </p>
          </div>

          <div className={styles.premiumBox}>
            <p>
              <strong>Flowers & Colors: The Blooming Guide</strong> is designed for plant lovers
              who want to go beyond keeping plants alive and start creating a garden that feels
              more vibrant, decorative, and full of life.
            </p>

            <p>
              Inside, you will learn practical strategies for stimulating blooms, improving flower
              longevity, understanding pH influence on color, pruning for new growth, and maintaining
              a more attractive flowering routine across different seasons.
            </p>
          </div>
        </section>

        <section className={styles.whitePageContainer} id="what-you-get">
          <div className={styles.sectionHeader}>
            <span className={styles.eyebrow}>What You Will Receive</span>
            <h2>Simple Techniques For a More Colorful Garden</h2>
            <p>
              This guide gives you practical flowering and color strategies that can be applied to
              home gardens, pots, beds, balconies, and ornamental spaces.
            </p>
          </div>

          <div className={styles.grid}>
            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>1</div>
              <h3>Bloom Stimulation</h3>
              <p>
                Learn the basic routines that can help encourage plants to produce stronger and more consistent flowers.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>2</div>
              <h3>Color & pH Basics</h3>
              <p>
                Understand how soil conditions and pH can influence flower color, vibrancy, and overall appearance.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>3</div>
              <h3>Pruning For New Growth</h3>
              <p>
                Discover how strategic pruning can support healthier growth and better flowering cycles.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>4</div>
              <h3>Longer-Lasting Flowers</h3>
              <p>
                Learn care tips that may help flowers stay beautiful for longer, depending on the species and season.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>5</div>
              <h3>Seasonal Flowering</h3>
              <p>
                Understand how to plan garden care around warmer and colder periods to support better blooming.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>6</div>
              <h3>Favorite Flower Propagation</h3>
              <p>
                Get beginner-friendly guidance on multiplying favorite flowering plants using simple propagation basics.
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
              You already know the basics and want your garden to look more colorful.
            </div>

            <div className={styles.audienceItem}>
              Your plants grow leaves but rarely produce flowers.
            </div>

            <div className={styles.audienceItem}>
              You want to understand how to make blooms last longer when possible.
            </div>

            <div className={styles.audienceItem}>
              You want better-looking pots, beds, balconies, or outdoor spaces.
            </div>

            <div className={styles.audienceItem}>
              You enjoy flowers and want a more decorative home garden.
            </div>

            <div className={styles.audienceItem}>
              You want simple flowering routines without confusing technical gardening language.
            </div>
          </div>
        </section>

        <section className={styles.priceSection}>
          <div className={styles.priceContent}>
            <span className={styles.eyebrow}>Special One-Time Upgrade</span>
            <h2>Add Flowers & Colors To Your Order Today</h2>
            <p>
              Get instant digital access to this blooming guide and learn how to bring more color,
              flowers, and seasonal beauty into your garden.
            </p>

            <div className={styles.mainPrice}>$49 USD</div>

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
                Flowers & Colors: The Blooming Guide is provided for educational and informational purposes only.
                Individual results may vary depending on plant species, climate, soil condition, sunlight exposure,
                watering routine, pruning, season, and proper application of the recommendations.
              </p>
              <p>
                This product does not guarantee specific results, such as year-round blooming, permanent color changes,
                accelerated flowering, or cloning success for every plant species.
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
                By purchasing Flowers & Colors: The Blooming Guide, you receive an individual, non-transferable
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
        <p>© 2026 Flowers & Colors: The Blooming Guide. All rights reserved.</p>
        <p>Digital educational product about flowering plants, garden colors, and residential blooming care.</p>
      </footer>
    </div>
  );
}
