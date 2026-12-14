import { Box, Typography, Container, Divider, List, ListItem } from "@mui/material";

const TermsAndConditions = () => {
  return (
    <Container  sx={{ p: 5, }}>
      
        <Typography variant="h4" fontWeight={700} textAlign="center" gutterBottom sx={{ color: "#333"}}>
          Terms & Conditions
        </Typography>

        <Typography variant="subtitle1" textAlign="center" sx={{ mb: 4, color: "text.secondary" }}>
          Last Updated: December 2025
        </Typography>

        <Typography variant="subtitle2" textAlign="center" sx={{ mb: 4, color: "text.secondary", fontStyle: "italic" }}>
          By continuing to use <b>Donto</b>, you agree to the following terms of service. Please read these terms carefully before accessing or using our platform.
        </Typography>

        <Section title="1. Introduction & Service Overview">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            Donto is a digital platform that connects dental clinics with qualified part-time dental professionals (dentists). These Terms and Conditions ("Terms") constitute a legally binding agreement between you and Donto ("Company," "we," "us," or "our") regarding your access to and use of the Donto application, website, and related services (collectively, the "Platform" or "Service").
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            <b>Who We Are:</b> Donto is operated by White Square Medical Innovations and provides a technology platform to facilitate professional connections. By accessing or using the Platform, you acknowledge that you have read, understood, and agree to be bound by these Terms.
          </Typography>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            <b>Eligibility:</b> You must be at least 18 years of age and have the legal authority to enter into binding agreements. If you represent a clinic, you must have authorization from the clinic to accept these Terms on its behalf.
          </Typography>
        </Section>

        <Section title="2. Service Description & Scope">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            Donto provides a marketplace platform that:
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Connects dental clinics with part-time dental professionals for temporary or ongoing staffing needs</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Facilitates communication between clinics and doctors through in-app messaging, scheduling, and profile management</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Provides clinic management tools for patient data, appointment scheduling, and professional coordination</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Does NOT process or handle payments between clinics and doctors - clinics arrange compensation directly with professionals</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Does NOT practice medicine or provide medical advice - the Platform is purely a connection and management service</Typography>
            </ListItem>
          </List>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mt: 2 }}>
            <b>Note:</b> Donto is not responsible for the quality of clinical services provided. All clinical services remain solely the responsibility of the licensed healthcare professionals and clinics using the Platform.
          </Typography>
        </Section>

        <Section title="3. User Responsibilities & Compliance">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            <b>For Dental Clinics:</b>
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Maintain accurate, current, and complete patient records in compliance with applicable healthcare regulations and privacy laws</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Verify that all dental professionals you engage through Donto possess valid licenses, credentials, and appropriate malpractice insurance</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Ensure all treatment protocols comply with local dental board regulations and professional standards of care</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Obtain informed consent from patients before treatment and maintain records as required by law</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Implement appropriate sterilization, infection control, and bio-medical waste management protocols</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Be responsible for all employment and compensation arrangements with dental professionals, including tax and regulatory compliance</Typography>
            </ListItem>
          </List>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2, mt: 3 }}>
            <b>For Dental Professionals:</b>
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Maintain all required professional licenses, certifications, and continuing education requirements</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Maintain a professional demeanor and provide services in accordance with the highest standards of clinical practice</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Comply with all applicable dental board regulations, clinical standards, and ethical guidelines</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Maintain patient confidentiality and comply with all privacy and data protection laws</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Report accurate credentials, experience, and qualifications in your profile</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Disclose any disciplinary history, license suspensions, or malpractice claims as required</Typography>
            </ListItem>
          </List>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2, mt: 3 }}>
            <b>For All Users:</b>
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Comply with all applicable federal, state, and local laws and healthcare regulations</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Not use the Platform for any illegal, fraudulent, or harmful purposes</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Maintain the confidentiality of your login credentials and report any unauthorized access immediately</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Not share patient data or professional information through unsecured channels</Typography>
            </ListItem>
          </List>
        </Section>

        <Section title="4. Data Privacy & Security">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            <b>Patient Data Protection:</b> You acknowledge that the Platform may contain sensitive patient health information protected under HIPAA, GDPR, POPIA, and other applicable privacy laws. You agree to:
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Only access patient data for legitimate clinical and administrative purposes</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Not share, sell, or disclose patient information to unauthorized third parties</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Implement appropriate security measures to protect against unauthorized access or data breaches</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Comply with all data breach notification requirements if unauthorized access occurs</Typography>
            </ListItem>
          </List>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mt: 2 }}>
            <b>Platform Security:</b> Donto employs industry-standard encryption and security protocols to protect data in transit and at rest. However, we make no guarantee of absolute security. You use the Platform at your own risk regarding data security.
          </Typography>
        </Section>

        <Section title="5. Limitation of Liability & Disclaimer">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            <b>No Responsibility for Disputes:</b> Donto is not responsible for disputes, disagreements, or conflicts between doctors and clinics, including matters relating to:
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Compensation, payment terms, or contract disputes between clinics and professionals</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Clinical outcomes, treatment disputes, or professional conduct issues</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Employment-related matters, benefits, or labor disputes</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Patient care quality or treatment results</Typography>
            </ListItem>
          </List>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2, mt: 3 }}>
            <b>AS-IS Service:</b> The Platform is provided "AS IS" and "AS AVAILABLE" without warranties of any kind, express or implied, including merchantability, fitness for a particular purpose, or non-infringement. Donto does not warrant that the Platform will be uninterrupted, error-free, or free from viruses or harmful components.
          </Typography>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            <b>Limitation on Damages:</b> To the maximum extent permitted by law, Donto shall not be liable for indirect, incidental, special, consequential, or punitive damages arising from your use of the Platform, including loss of profits, revenue, or data.
          </Typography>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            <b>Clinical Services Responsibility:</b> Donto does not provide, supervise, or control clinical services. All clinical decisions, diagnoses, treatments, and outcomes are solely the responsibility of the licensed professionals providing care and the clinics employing them. Donto is not liable for any clinical outcomes or medical complications.
          </Typography>
        </Section>

        <Section title="6. Intellectual Property & Content Rights">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            All content on the Donto Platform, including logos, designs, text, images, and software code, is the exclusive property of Donto or its content providers and is protected by copyright, trademark, and other intellectual property laws. You may not:
          </Typography>
          <List sx={{ pl: 3 }}>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Reproduce, distribute, or publicly display any Platform content without permission</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Attempt to reverse-engineer, decompile, or extract the underlying source code of the Platform</Typography>
            </ListItem>
            <ListItem sx={{ display: "list-item" }}>
              <Typography variant="body1">Create derivative works based on the Platform without authorization</Typography>
            </ListItem>
          </List>
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mt: 2 }}>
            You retain ownership of patient data and professional profiles you create, but grant Donto a worldwide, non-exclusive license to use this content to operate and improve the Platform.
          </Typography>
        </Section>

        <Section title="7. Indemnification">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            You agree to indemnify and hold harmless Donto, its officers, directors, employees, and agents from any claims, damages, losses, or expenses (including legal fees) arising from: (a) your violation of these Terms; (b) your use of the Platform; (c) your infringement of any third-party intellectual property rights; or (d) any patient data breaches resulting from your failure to implement adequate security measures.
          </Typography>
        </Section>

        <Section title="8. Modification & Termination">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            <b>Changes to Terms:</b> Donto reserves the right to modify these Terms at any time. We will notify users of material changes via email or in-app notification. Continued use of the Platform following such notification constitutes acceptance of the modified Terms.
          </Typography>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            <b>Account Termination:</b> Donto reserves the right to suspend or terminate any user account that violates these Terms, engages in fraudulent activity, or poses a risk to other users or patient safety. Termination is effective immediately and may be without refund or notice.
          </Typography>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            <b>Survival:</b> Sections regarding limitation of liability, indemnification, intellectual property, and data privacy shall survive termination of these Terms.
          </Typography>
        </Section>

        <Section title="9. Governing Law & Dispute Resolution">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            These Terms are governed by the laws of India, without regard to its conflict-of-law principles. Any disputes arising from these Terms shall be subject to the exclusive jurisdiction of the courts located in [Specify City], India.
          </Typography>

          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            <b>Dispute Resolution:</b> Before initiating legal proceedings, parties agree to attempt good-faith negotiation to resolve disputes. If negotiation fails, disputes may be referred to mediation or arbitration as agreed by the parties.
          </Typography>
        </Section>

        <Section title="10. Contact & Support">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8, mb: 2 }}>
            For questions about these Terms, privacy concerns, or support requests, please contact:
          </Typography>
          <Box sx={{ bgcolor: "#f5f5f5", p: 2, borderRadius: 1, ml: 3 }}>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <b>Email:</b> <a href="mailto:contact@donto.in" style={{ color: "#2196F3" }}>contact@donto.in</a>
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <b>Support Portal:</b> www.donto.in/contact
            </Typography>
            <Typography variant="body1">
              <b>Response Time:</b> We aim to respond to all inquiries within 24-48 hours
            </Typography>
          </Box>
        </Section>

        <Section title="11. Severability">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            If any provision of these Terms is found to be invalid or unenforceable by a court of competent jurisdiction, that provision shall be limited to the minimum extent necessary to make it enforceable, and all remaining provisions shall remain in full force and effect.
          </Typography>
        </Section>

        <Section title="12. Entire Agreement">
          <Typography variant="body1" sx={{ color: "#333", lineHeight: 1.8 }}>
            These Terms, together with Donto's Privacy Policy and any other agreements you may enter into with Donto, constitute the entire agreement between you and Donto regarding the Platform and supersede all prior negotiations, understandings, and agreements, whether written or oral. No waiver of any provision of these Terms shall be effective unless in writing and signed by an authorized representative of Donto.
          </Typography>
        </Section>

     
    </Container>
  );
};

export default TermsAndConditions;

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