import {
  SiAmericanexpress,
  SiApplepay,
  SiMastercard,
  SiPaypal,
  SiVisa,
} from "@icons-pack/react-simple-icons";

const paymentNames = "Visa, Mastercard, American Express, PayPal, and Apple Pay";

export function PaymentMarks() {
  return <div className="footer-payments" role="group" aria-labelledby="footer-payments-label">
    <span id="footer-payments-label" className="footer-payments-label">Accepted payments</span>
    <span className="sr-only">{paymentNames}</span>
    <span className="footer-payment-marks" aria-hidden="true">
      <SiVisa className="footer-payment-mark footer-payment-mark-visa" title="" aria-hidden="true" focusable="false" />
      <SiMastercard className="footer-payment-mark footer-payment-mark-mastercard" title="" aria-hidden="true" focusable="false" />
      <SiAmericanexpress className="footer-payment-mark footer-payment-mark-amex" title="" aria-hidden="true" focusable="false" />
      <SiPaypal className="footer-payment-mark footer-payment-mark-paypal" title="" aria-hidden="true" focusable="false" />
      <SiApplepay className="footer-payment-mark footer-payment-mark-applepay" title="" aria-hidden="true" focusable="false" />
    </span>
  </div>;
}
