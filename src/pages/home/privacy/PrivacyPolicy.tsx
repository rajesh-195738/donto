import { Box, Typography, Container, Divider, List, ListItem } from "@mui/material";

const PrivacyPolicy = () => {
  return (
    <Container  sx={{ p: 5, }}>
        <Typography variant="h4" fontWeight={700} textAlign="center" gutterBottom sx={{ color: "#333"}}>
          Privacy Policy
        </Typography>

        <Typography variant="subtitle1" textAlign="center" sx={{ mb: 2, color: "text.secondary" }}>
          Last Updated: December 2025
        </Typography>

        <Typography variant="subtitle2" textAlign="center" sx={{ mb: 4, color: "text.secondary", fontStyle: "italic" }}>
          Your privacy is important to us. We protect and handle your data responsibly in compliance with HIPAA, DPDP Act 2023, GDPR, and other applicable regulations.
        </Typography>

        <Section title="1. Introduction & Data Controller">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            This Privacy Policy explains how Donto (operated by White Square Medical Innovations) collects, uses, shares, protects, and retains your personal information and patient health data when you access or use the Donto platform, website, and related services.
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            <b>Data Controller:</b> Donto is the primary data controller responsible for your information under HIPAA, DPDP Act 2023, GDPR, and other applicable laws. Clinics are also data controllers for patient health information they maintain.
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            <b>Cloud Infrastructure:</b> Donto uses Amazon Web Services (AWS) with HIPAA-eligible services to store and process health information. AWS is our Business Associate under HIPAA BAA and has executed a Data Processing Agreement for DPDP Act compliance.
          </Typography>
        </Section>

        <Section title="2. Information We Collect">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            We collect various types of information to operate the Platform and provide our services:
          </Typography>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2, fontWeight: 600 }}>
            <b>A. Information You Provide Directly:</b>
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Account Information:</b> Name, email address, phone number, physical address, professional credentials (for doctors), clinic details, practice license numbers</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Professional Information:</b> Dental license numbers, specialization, qualifications, certifications, years of experience, malpractice insurance details, bank account information (payment routing)</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Patient Data (PHI):</b> Patient names, dates of birth, contact information, medical history, dental treatment records, imaging files (X-rays, CBCT scans), appointment notes, treatment plans, allergies, medical conditions</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Communication Data:</b> Messages through Platform, appointment requests, consultation notes, documentation shared between clinics and professionals</Typography>
            </ListItem>
          </List>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2, fontWeight: 600, mt: 3 }}>
            <b>B. Information Collected Automatically:</b>
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Device Information:</b> Device type, operating system, browser type, mobile app version, device identifiers</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Usage Data:</b> Features accessed, frequency of use, time spent on Platform, clicks, searches, appointment patterns</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Location Data:</b> IP address, approximate geographic location (city/region level)</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Log Data:</b> Access timestamps, login/logout times, API requests, error logs, system performance metrics</Typography>
            </ListItem>
          </List>
        </Section>

        <Section title="3. Legal Basis for Processing Data (DPDP Act & HIPAA)">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            <b>Under DPDP Act 2023 (India):</b>
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Explicit Consent:</b> You provide clear, informed, voluntary consent before we process your personal data. You can withdraw consent anytime by contacting privacy@donto.in</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Legitimate Uses:</b> Processing without consent is permitted for lawful purposes including medical emergencies, government-mandated services, or statutory obligations</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Purpose Limitation:</b> We use your data only for the specific purpose you consented to. Any new use requires fresh consent.</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Data Minimization:</b> We collect only the minimum data necessary for the stated purpose</Typography>
            </ListItem>
          </List>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2, fontWeight: 600, mt: 3 }}>
            <b>Under HIPAA (if applicable):</b>
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Processing of Protected Health Information (PHI) is permitted for treatment, payment, healthcare operations, and other covered purposes under HIPAA Privacy Rule</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">All healthcare providers and business associates maintain HIPAA-covered entity agreements and BAAs</Typography>
            </ListItem>
          </List>
        </Section>

        <Section title="4. How We Use Your Information">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            We use collected information for the following purposes:
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Service Delivery:</b> Facilitating clinic-professional connections, managing appointments, processing scheduling requests, clinic management</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Communication:</b> Appointment reminders, account notifications, support responses, Platform updates</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Patient Care:</b> Enabling licensed professionals to access patient records needed for treatment, maintaining medical documentation (HIPAA compliance)</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Security & Fraud Prevention:</b> Detecting unauthorized access, preventing fraud, protecting against malicious activities</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Compliance:</b> Meeting legal requirements, responding to lawful government requests, DPDP Act compliance, HIPAA audit trails</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Platform Improvement:</b> Analyzing usage patterns, improving user experience, developing new features (with aggregated, anonymized data only)</Typography>
            </ListItem>
          </List>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, fontWeight: 600, mt: 3 }}>
            <b>Data Accuracy Requirement (DPDP Act):</b>
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            We maintain data that is complete, accurate, and consistent, especially when used for decision-making or disclosure. You can request corrections anytime through your account settings or by contacting privacy@donto.in.
          </Typography>
        </Section>

        <Section title="5. Data Sharing & Disclosure">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            <b>We do NOT sell personal data.</b> We share information only when necessary for Platform operations or legally required:
          </Typography>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2, fontWeight: 600 }}>
            <b>DPDP Act Permitted Sharing:</b>
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">With healthcare professionals engaged by clinics for treatment purposes (as authorized by patient/clinic)</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">With service providers (AWS, payment processors, credential verifiers) under Data Processing Agreements prohibiting further use</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">With legal authorities when required by law or court order</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">NO transfer of personal data outside India without explicit consent (DPDP Act compliance)</Typography>
            </ListItem>
          </List>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2, fontWeight: 600, mt: 3 }}>
            <b>HIPAA Permitted Sharing (if applicable):</b>
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            PHI is shared only for treatment, payment, healthcare operations, or as required by law. All sharing partners have executed HIPAA BAAs. We maintain detailed audit trails of all PHI access and sharing.
          </Typography>
        </Section>

        <Section title="6. Data Security & AWS HIPAA Compliance">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            <b>AWS HIPAA-Eligible Services:</b>
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">All patient health information is stored on AWS services covered by the HIPAA Business Associate Addendum (BAA)</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">AWS services used: S3 (encrypted storage), RDS (encrypted database), DynamoDB (encrypted NoSQL), KMS (key management), CloudTrail (audit logging)</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">AWS maintains HIPAA compliance certifications and undergoes regular security audits</Typography>
            </ListItem>
          </List>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2, fontWeight: 600, mt: 3 }}>
            <b>Security Measures (DPDP Act & HIPAA Compliant):</b>
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Encryption:</b> AES-256 encryption for data at rest; TLS 1.2+ encryption for data in transit (AWS managed keys via KMS)</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Authentication:</b> Multi-factor authentication (MFA) required for all users; session timeout for inactive users</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Access Control:</b> Role-based access control (RBAC) limiting data access to authorized personnel only (HIPAA minimum necessary principle)</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Audit Logging:</b> All access to patient data logged via AWS CloudTrail with user identification, timestamp, action taken (HIPAA audit trail requirement)</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Network Security:</b> AWS firewalls, intrusion detection, DDoS protection, secure API endpoints</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Regular Testing:</b> Penetration testing, vulnerability assessments, security audits (DPDP Act requirement)</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Backup & Recovery:</b> Regular encrypted backups with disaster recovery procedures, AWS multi-region redundancy</Typography>
            </ListItem>
          </List>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, fontWeight: 600, mt: 3 }}>
            <b>DPDP Act Breach Prevention:</b>
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            We implement technical and organizational safeguards to prevent unauthorized processing, accidental disclosure, acquisition, sharing, alteration, or destruction of personal data. Data is retained for at least 1 year for breach detection and investigation.
          </Typography>
        </Section>

        <Section title="7. Data Retention & Deletion (DPDP Act Compliance)">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            <b>DPDP Act Retention Principles:</b>
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            Personal data is retained only as long as necessary for the stated purpose. Once the purpose is fulfilled or consent is withdrawn, data is deleted unless legally required to retain (tax records, medical record retention).
          </Typography>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2, fontWeight: 600 }}>
            <b>Specific Retention Periods:</b>
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Patient Medical Records:</b> Retained for duration of patient-clinic relationship plus 7 years (Indian medical records regulations)</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Account Data (Active):</b> Retained during account activity plus 1 year</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Deleted Accounts:</b> Account data deleted within 90 days; personal data deletion initiated immediately upon request (DPDP Act right to erasure)</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Appointment Records:</b> Retained 5 years for audit and compliance</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Audit Logs:</b> Retained 2 years for security investigations and breach detection (DPDP Act requirement: at least 1 year)</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Payment Records:</b> Retained 7 years per Indian tax regulations</Typography>
            </ListItem>
          </List>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, fontWeight: 600, mt: 3 }}>
            <b>Secure Deletion:</b>
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            When data is deleted, we use cryptographic erasure or AWS data destruction methods ensuring recovery is infeasible (DPDP Act compliance for irreversible deletion).
          </Typography>
        </Section>

        <Section title="8. Your Privacy Rights">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            <b>DPDP Act 2023 Data Principal Rights (India):</b>
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Right to Information:</b> Request details about personal data processing, including what data is collected, why, how long it's retained</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Right to Correction:</b> Request correction of inaccurate or incomplete personal data</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Right to Erasure:</b> Request deletion of personal data once its purpose is fulfilled or consent is withdrawn (subject to legal retention requirements)</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Right to Restrict Processing:</b> Request we limit how we use your data</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Right to Grievance Redressal:</b> Lodge a grievance with Donto's Data Protection Officer or the Data Protection Board of India</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1"><b>Right to Nominate:</b> Nominate another person to exercise rights if you become incapacitated or deceased</Typography>
            </ListItem>
          </List>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2, fontWeight: 600, mt: 3 }}>
            <b>How to Exercise Your Rights:</b>
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            Submit requests to privacy@donto.in or www.donto.in/privacy/dsr. We will respond within 30 days (DPDP Act requirement). All requests must include sufficient information to identify you and your data.
          </Typography>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, fontWeight: 600, mt: 3 }}>
            <b>GDPR Rights (for EU/EEA users):</b>
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            If you're in the EU/EEA, you have additional GDPR rights including right of access, rectification, erasure, restriction, portability, and objection.
          </Typography>
        </Section>

        <Section title="9. Consent & Withdrawal">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            <b>DPDP Act Consent Requirements:</b>
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">We obtain clear, informed, voluntary, specific consent before processing personal data</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Consent requests include explicit disclosure of what data is collected and how it will be used</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Consent can be withdrawn anytime without penalty via account settings or by emailing privacy@donto.in</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Withdrawing consent does not affect processing already done with prior consent</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Separate consent is obtained for different purposes (purpose limitation principle)</Typography>
            </ListItem>
          </List>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, fontWeight: 600, mt: 3 }}>
            <b>Legitimate Uses Without Explicit Consent:</b>
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            Data may be processed without explicit consent for: medical emergencies, compliance with legal obligations, government-mandated services, voluntary sharing by you, or employment purposes.
          </Typography>
        </Section>

        <Section title="10. Data Breach Notification (DPDP Act & HIPAA)">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            <b>Breach Definition (DPDP Act):</b>
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            Any unauthorized processing of personal data or accidental disclosure, acquisition, sharing, use, alteration, destruction, or loss of access that compromises confidentiality, integrity, or availability of data.
          </Typography>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2, fontWeight: 600 }}>
            <b>Our Breach Response (DPDP Act & HIPAA):</b>
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Immediately investigate and contain the breach</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Notify affected individuals promptly (DPDP Act requirement; HIPAA: within 60 days)</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Report to Data Protection Board of India (DPDP Act) or HHS (HIPAA) as required</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Document breach details: nature, extent, timing, location, consequences, mitigating measures</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Implement corrective measures to prevent recurrence</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Provide credit monitoring or remediation if applicable</Typography>
            </ListItem>
          </List>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, fontWeight: 600, mt: 3 }}>
            <b>Breach Notification Email:</b>
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            In case of breach, contact privacy@donto.in or security@donto.in immediately.
          </Typography>
        </Section>

        <Section title="11. Children's Data Protection">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            <b>DPDP Act Requirement:</b>
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Parental consent is required to process personal data of children under 18 years</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Donto does not knowingly collect personal data from children without parental consent</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Patient data for minors is managed by clinic/parent with enhanced privacy safeguards</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">No targeted advertising or profiling of children's data</Typography>
            </ListItem>
          </List>
        </Section>

        <Section title="12. Cross-Border Data Transfers">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            <b>DPDP Act Restriction:</b>
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            Personal data of Indian residents will NOT be transferred outside India without explicit consent. AWS infrastructure is primarily India-based per DPDP compliance.
          </Typography>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, fontWeight: 600 }}>
            <b>International Transfer Process (GDPR):</b>
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            For EU/EEA data transfers, we use Standard Contractual Clauses (SCCs) or other GDPR-approved mechanisms ensuring equivalent data protection levels.
          </Typography>
        </Section>

        <Section title="13. Significant Data Fiduciary (SDF) - DPDP Act">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            If Donto is classified as a Significant Data Fiduciary (SDF) under DPDP Act, we commit to:
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Appointing a Data Protection Officer (DPO) responsible for compliance</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Conducting Data Protection Impact Assessments (DPIA) for high-risk processing</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Maintaining detailed processing records and audit trails</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Restricting cross-border transfers to authorized jurisdictions only</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Periodic external compliance audits and certifications</Typography>
            </ListItem>
          </List>
        </Section>

        <Section title="14. Contact & Data Protection Officer">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            For privacy questions, data subject requests, or to report concerns:
          </Typography>
          <Box sx={{ bgcolor: "#f5f5f5", p: 2, borderRadius: 1, ml: 3 }}>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <b>Data Protection Officer (DPO):</b> <a href="mailto:dpo@donto.in" style={{ color: "#2196F3" }}>dpo@donto.in</a>
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <b>Privacy Email:</b> <a href="mailto:privacy@donto.in" style={{ color: "#2196F3" }}>privacy@donto.in</a>
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <b>Security Issues:</b> <a href="mailto:security@donto.in" style={{ color: "#2196F3" }}>security@donto.in</a>
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <b>Data Subject Request Portal:</b> www.donto.in/privacy/dsr
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <b>Response Time:</b> 30 days for DPDP Act requests, within prescribed timelines for other regulations
            </Typography>
            <Typography variant="body1">
              <b>Mailing Address:</b> White Square Medical Innovations, Chennai, India
            </Typography>
          </Box>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, fontWeight: 600, mt: 3 }}>
            <b>Complaint to Data Protection Board:</b>
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            If you're unsatisfied with our response to your request, you have the right to lodge a complaint with the Data Protection Board of India (www.dpb.gov.in).
          </Typography>
        </Section>

        <Section title="15. Policy Updates & Compliance">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            This Privacy Policy may be updated to reflect regulatory changes, new compliance requirements, or Platform improvements. Material changes will be notified via email or in-app notification 30 days before implementation.
          </Typography>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, fontWeight: 600 }}>
            <b>Compliance Framework:</b>
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            Donto complies with HIPAA, DPDP Act 2023, GDPR, CCPA, and other applicable healthcare and privacy regulations. For compliance documentation, contact privacy@donto.in.
          </Typography>
        </Section>
    </Container>
  );
};

export default PrivacyPolicy;

const Section = ({ title, children }: { title: string; children: any }) => (
  <Box mb={4}>
    <Typography variant="h6" fontWeight={600} sx={{ color: "#083c68", mb: 1 }}>
      {title}
    </Typography>
    <Box sx={{ color: "#333", lineHeight: 1.8 }}>
      {children}
    </Box>
    <Divider sx={{ mt: 2 }} />
  </Box>
);