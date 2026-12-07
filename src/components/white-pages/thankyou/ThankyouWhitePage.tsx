"use client";

import React from 'react';
import styles from './ThankyouWhitePage.module.css';

export default function ThankyouWhitePage() {
  return (
    <div className={styles.container}>
      <main className={styles.thankYouCard}>
        <div className={styles.icon}>✓</div>

        <h1 className={styles.title}>Thank You For Your Purchase</h1>

        <p className={styles.subtitle}>
          Your order has been received successfully. Please check your email inbox for the access details to your digital product.
        </p>

        <section className={styles.infoBox}>
          <h2>Billing Notice</h2>
          <p>
            The charge will appear through <strong>Digistore24</strong>.
          </p>
        </section>

        <section className={styles.infoBox}>
          <h2>How To Access Your Product</h2>
          <p>
            Your product access information will be sent to the email address used during checkout.
            Please also check your spam, promotions, or junk folder in case the message does not appear in your main inbox.
          </p>
        </section>

        <div className={styles.digistoreSeal}>
          <div className={styles.label}>Secure Payment Processed By</div>
          <div className={styles.brand}>Digistore24</div>
        </div>

        <p className={styles.footerNote}>
          If you have any questions about your purchase or product access, please contact our support team at{' '}
          <strong>innerbloomsystem@outlook.com</strong>.
        </p>
      </main>
    </div>
  );
}
