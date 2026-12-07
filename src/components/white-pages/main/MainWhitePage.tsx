"use client";

import React from 'react';
import Script from 'next/script';
import styles from './MainWhitePage.module.css';

export default function MainWhitePage({
  checkoutLink = "https://www.checkout-ds24.com/product/706214",
  productId = 706214
}: {
  checkoutLink?: string;
  productId?: number;
}) {
  const isDigistore = checkoutLink.includes("digistore") || checkoutLink.includes("ds24");

  React.useEffect(() => {
    if (isDigistore && typeof window !== 'undefined' && (window as any).digistorePromocode) {
      (window as any).digistorePromocode({ "product_id": productId, "adjust_all_urls": true, "adjust_domain": true });
    }
  }, [isDigistore, productId]);

  return (
    <div className={styles.mainWrapper}>
      {isDigistore && (
        <Script 
          src="https://www.digistore24-scripts.com/service/digistore.js"
          strategy="afterInteractive"
          onLoad={() => {
            if (typeof window !== 'undefined' && (window as any).digistorePromocode) {
              (window as any).digistorePromocode({ "product_id": productId, "adjust_all_urls": true, "adjust_domain": true });
            }
          }}
        />
      )}
      <div className={styles.topBar}>
        Digital Gardening Guide · Practical, Simple & Beginner-Friendly
      </div>

      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroMain}>
            <span className={styles.eyebrow}>The Residential Gardening Blueprint</span>

            <h1>The Inner Bloom System</h1>

            <p className={styles.heroSubtitle}>
              A simple step-by-step guide for anyone who wants a beautiful, healthy,
              magazine-worthy garden without spending a fortune on professional gardeners.
            </p>

            <div className={styles.heroButtons}>
              <a href="#what-you-get" className={styles.btnSecondary}>See What’s Inside</a>
            </div>
          </div>

          <div className={styles.heroCard}>
            <h2>Your Garden Does Not Need to Be Complicated</h2>

            <p>
              Most people do not fail at gardening because they are “bad with plants.”
              They fail because nobody ever showed them the simple basics: soil, watering,
              light, tools, and early signs of plant stress.
            </p>

            <p>
              This guide was created to help you avoid the most common mistakes and build
              a garden you actually feel proud of — even if you are starting from zero.
            </p>

            <div className={styles.valueMini}>
              <span>Inside The Guide</span>

              <div className={styles.valueList}>
                <div>Soil preparation made simple</div>
                <div>Watering mistakes to avoid</div>
                <div>Common pest warning signs</div>
                <div>Beginner-friendly plant care</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className={styles.whitePageContainer}>
          <div className={styles.sectionHeader}>
            <span className={styles.eyebrow}>Product Overview</span>
            <h2>What Is The Inner Bloom System?</h2>
            <p>
              A practical digital guide that teaches the essential foundations of residential
              gardening in a clear, beginner-friendly way.
            </p>
          </div>

          <div className={styles.premiumBox}>
            <p>
              <strong>The Inner Bloom System</strong> is designed for people who want to
              take better care of their plants, create a more beautiful outdoor or home garden,
              and finally understand what their plants need to stay alive and healthy.
            </p>

            <p>
              Inside, you will learn how to prepare the soil, water correctly, identify common
              pests, choose essential tools, and avoid the mistakes that usually kill plants
              during the first few days or weeks.
            </p>
          </div>
        </section>

        <section className={styles.whitePageContainer} id="what-you-get">
          <div className={styles.sectionHeader}>
            <span className={styles.eyebrow}>What You Will Receive</span>
            <h2>Everything You Need to Start Growing With Confidence</h2>
            <p>
              The guide focuses on simple, practical actions you can apply at home,
              even if you are a complete beginner.
            </p>
          </div>

          <div className={styles.grid}>
            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>1</div>
              <h3>Soil Preparation</h3>
              <p>
                Learn how to prepare a healthy foundation so your plants can grow stronger
                and adapt better.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>2</div>
              <h3>Proper Watering</h3>
              <p>
                Discover when to water, how much to water, and how to avoid one of the biggest
                plant-killing mistakes: overwatering.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>3</div>
              <h3>Common Pest Signs</h3>
              <p>
                Understand the early warning signs of pests and plant problems before they
                become harder to control.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>4</div>
              <h3>Essential Tools</h3>
              <p>
                Know which gardening tools are actually useful so you can start without
                wasting money on unnecessary items.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>5</div>
              <h3>Beginner Plant Care</h3>
              <p>
                Follow practical care routines to avoid killing your plants during the first
                week.
              </p>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureNumber}>6</div>
              <h3>Beautiful Home Garden</h3>
              <p>
                Learn how to organize your plants, pots, beds, and green spaces in a more
                attractive and harmonious way.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.whitePageContainer}>
          <div className={styles.sectionHeader}>
            <span className={styles.eyebrow}>Who This Is For</span>
            <h2>This Guide Is Perfect For You If...</h2>
          </div>

          <div className={styles.audienceList}>
            <div className={styles.audienceItem}>
              You want to start gardening but do not know where to begin.
            </div>

            <div className={styles.audienceItem}>
              You have bought plants before and watched them die after a few days.
            </div>

            <div className={styles.audienceItem}>
              You want your home, balcony, patio, or backyard to feel more beautiful and alive.
            </div>

            <div className={styles.audienceItem}>
              You want to save money by learning the basic care routines yourself.
            </div>

            <div className={styles.audienceItem}>
              You prefer a simple, direct, easy-to-follow method instead of confusing theory.
            </div>

            <div className={styles.audienceItem}>
              You want to feel more confident every time you care for your plants.
            </div>
          </div>
        </section>

        <section className={styles.priceSection}>
          <div className={styles.priceContent}>
            <span className={styles.eyebrow}>Instant Digital Access</span>
            <h2>Start Building a Healthier, More Beautiful Garden Today</h2>

            <div className={styles.mainPrice}>$28 USD</div>

            <p>One-time payment. Digital product delivered online.</p>

            <a href={checkoutLink} className={styles.btnPrimary}>Buy Now</a>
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
                If you feel this guide is not the right fit for you, you may request a refund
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
                The Inner Bloom System is provided for educational and informational purposes only.
                Individual results may vary depending on climate, plant type, environment, watering routine,
                soil condition, and proper application of the recommendations.
              </p>
              <p>
                This product does not guarantee specific results, such as accelerated growth,
                mandatory flowering, or complete elimination of pests.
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
                By purchasing The Inner Bloom System, you receive an individual, non-transferable license
                to access the digital content.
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
        <p>© 2026 The Inner Bloom System. All rights reserved.</p>
        <p>Digital educational product about residential gardening.</p>
      </footer>
    </div>
  );
}
