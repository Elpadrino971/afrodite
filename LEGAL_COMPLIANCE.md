# Legal Compliance Guide for Afrodite Platform

## Overview

This platform handles adult content and must comply with multiple legal frameworks. This document outlines mandatory compliance requirements.

## ⚠️ CRITICAL: Age Verification (18 U.S.C. § 2257)

### U.S. Federal Law Requirements

If operating in or serving U.S. customers:

1. **18 U.S.C. § 2257 Compliance**
   - All creators must provide government-issued ID
   - Platform must maintain records proving age
   - Custodian of records must be designated
   - Records must be available for inspection

2. **Implementation**
   - Current: Basic date of birth verification ✅
   - **Required for production**: ID document verification
   - Recommended services:
     - Jumio
     - Onfido
     - Veriff
     - Persona

### EU Requirements (GDPR + Age Verification)

1. Age verification mandatory under AVMSD
2. Privacy-preserving verification methods
3. Data protection requirements

## KYC/AML Requirements

### For Creators (Mandatory)

**Why**: Tax compliance, anti-fraud, anti-money laundering

**Required Information**:
- Full legal name
- Date of birth
- Government-issued photo ID
- Proof of address
- Tax identification number (SSN/EIN for US, VAT for EU)

**When Required**:
- Before first payout
- When earnings exceed threshold (e.g., $600/year for US 1099)

**Implementation**:
```typescript
// Already in schema as:
kyc_verified: boolean
kyc_verified_at: timestamp
```

### For Platform

**Requirements**:
1. Business registration (SAS in France)
2. Payment facilitator license (if applicable)
3. AML compliance program
4. SAR (Suspicious Activity Reports) procedures

## GDPR Compliance (EU)

### User Rights

Must implement:

1. **Right to Access** - Users can export their data
2. **Right to Deletion** - Users can delete account
3. **Right to Portability** - Export data in machine-readable format
4. **Right to Rectification** - Users can update their data
5. **Right to Object** - Users can object to processing

### Implementation Checklist

- [ ] Privacy Policy page
- [ ] Cookie consent banner
- [ ] Data export functionality
- [ ] Account deletion functionality
- [ ] Data retention policies
- [ ] DPO (Data Protection Officer) appointed (if required)
- [ ] GDPR-compliant email templates

### Data Storage

- User data encrypted at rest ✅ (Supabase)
- HTTPS encryption ✅
- EU data residency (choose Supabase EU region)
- Data processing agreements with vendors

## Payment Processing Compliance

### PCI DSS

**Good news**: If using CCBill/Segpay:
- Payment processor handles PCI compliance
- Platform never stores credit card data
- Tokenized payments only

**Requirements**:
- Use HTTPS ✅
- Secure webhook endpoints ✅
- Validate webhook signatures ✅

### Tax Compliance

#### For Platform

1. **France (if SAS)**:
   - TVA (VAT) registration
   - Quarterly VAT returns
   - Annual corporate tax filing

2. **US Operations**:
   - 1099 forms for creators earning $600+
   - Withholding for non-US creators (30% typically)

#### For Creators

1. **Automatic 1099 Generation** (implement):
```typescript
// End of year, generate 1099 for each creator
if (creatorEarnings >= 600 && creator.country === 'US') {
  generate1099(creator)
}
```

2. **EU VAT**:
   - Creators may need VAT registration
   - Reverse charge mechanism

## Content Moderation Requirements

### Illegal Content (Zero Tolerance)

Automatically banned:
- Child sexual abuse material (CSAM)
- Non-consensual content
- Revenge porn
- Content involving minors
- Bestiality
- Extreme violence

### Prohibited Content (Platform Policy)

- Illegal drugs
- Weapons sales
- Hate speech
- Harassment
- Impersonation
- Copyright infringement

### Moderation Process

1. **Automated Scanning** (Recommended):
   - PhotoDNA for images
   - AWS Rekognition
   - Microsoft Content Moderator

2. **Manual Review**:
   - Reports reviewed within 24 hours
   - Content flagged by users
   - New creator uploads (first 3 posts)

3. **Actions Available**:
   - Warning
   - Content removal
   - Temporary suspension
   - Permanent ban
   - Law enforcement report (if illegal)

## DMCA Compliance

### Digital Millennium Copyright Act

**Required**:
1. DMCA agent registered with U.S. Copyright Office
2. DMCA takedown policy page
3. Designated contact email
4. Response within 24-48 hours

### Implementation

Create `/dmca` page with:
- Agent contact information
- Takedown request form
- Counter-notification process
- Repeat infringer policy

## Adult Content Regulations

### By Country

#### United States
- 18 U.S.C. § 2257 (records keeping) ✅
- State obscenity laws vary
- California: Additional consent requirements

#### European Union
- AVMSD (Audiovisual Media Services Directive)
- Age verification mandatory
- Content classification requirements

#### United Kingdom
- Age verification required
- BBFC guidelines compliance
- Online Safety Act (2023)

#### Australia
- Restricted Content Scheme
- Age verification required
- Classification requirements

### Geo-Blocking

Consider blocking in jurisdictions with complex regulations:
- Certain U.S. states
- Countries with adult content bans

## Terms of Service Requirements

### Must Include

1. **User Agreement**:
   - Eligibility (18+)
   - Account termination rights
   - Content ownership
   - Prohibited conduct

2. **Creator Agreement**:
   - Commission structure (80/20)
   - Payout terms
   - Content ownership
   - Prohibited content
   - Indemnification

3. **Liability Limitations**:
   - Platform is intermediary
   - No liability for creator content
   - DMCA safe harbor

4. **Dispute Resolution**:
   - Governing law
   - Arbitration clause
   - Jurisdiction

## Privacy Policy Requirements

### Must Include

1. Data collection practices
2. Data usage
3. Third-party sharing
4. Cookie usage
5. User rights (GDPR)
6. Data retention
7. Children's privacy (COPPA compliance)
8. International transfers
9. Contact information

## Banking & Payment Compliance

### High-Risk Merchant Account

Adult content platforms are "high-risk":

**Approved Payment Processors**:
- CCBill ✅ (implemented)
- Segpay ✅ (alternative)
- Epoch
- Verotel

**Why traditional processors don't work**:
- Stripe: Prohibits adult content
- PayPal: Prohibits adult content
- Square: Prohibits adult content

### Chargeback Management

Adult industry has high chargeback risk:

**Best Practices**:
1. Clear billing descriptors
2. 24/7 customer support
3. Transparent refund policy
4. Keep chargeback rate < 1%

## Operational Compliance

### Required Roles

1. **Compliance Officer**: Oversees all legal requirements
2. **DMCA Agent**: Handles copyright claims
3. **Content Moderators**: Review flagged content
4. **Customer Support**: Handle user issues
5. **DPO** (if EU): Data protection oversight

### Regular Audits

- Monthly: Content moderation review
- Quarterly: Age verification audit
- Annually: Security audit, Compliance audit

### Incident Response Plan

1. **Data Breach**:
   - Notify affected users within 72 hours (GDPR)
   - Report to supervisory authority
   - Document incident

2. **Illegal Content**:
   - Immediate removal
   - Report to NCMEC (if CSAM)
   - Cooperate with law enforcement
   - Ban user permanently

3. **Payment Fraud**:
   - Freeze transactions
   - Notify payment processor
   - Investigate and document

## Insurance Requirements

Recommended coverage:

1. **Cyber Liability Insurance**
   - Data breach coverage
   - Network security liability
   - Media liability

2. **General Liability**
   - Bodily injury
   - Property damage
   - Personal injury

3. **Errors & Omissions**
   - Professional liability
   - Technology E&O

## Ongoing Compliance

### Monthly Tasks
- Review content reports
- Check payment processor compliance
- Monitor chargeback rates
- Review security logs

### Quarterly Tasks
- Audit age verification process
- Review and update policies
- Compliance training for staff
- Security vulnerability scan

### Annual Tasks
- Full compliance audit
- Update Terms of Service
- Renew business licenses
- Tax filings
- Security penetration test

## Red Flags to Watch For

1. **Suspicious Creator Activity**:
   - Extremely high earnings overnight
   - Multiple accounts
   - Age verification anomalies
   - IP address mismatches

2. **Suspicious User Activity**:
   - Chargebacks
   - Harassment reports
   - Fake accounts
   - Scraping attempts

3. **Content Issues**:
   - Underage appearance (remove immediately)
   - Non-consensual claims
   - Impersonation
   - Copyrighted material

## Legal Team Recommendations

### Essential Legal Documents

Hire attorney to draft:
1. Terms of Service ⚠️ **REQUIRED**
2. Privacy Policy ⚠️ **REQUIRED**
3. Creator Agreement ⚠️ **REQUIRED**
4. DMCA Policy ⚠️ **REQUIRED**
5. Community Guidelines ⚠️ **REQUIRED**

### Jurisdictions

Consider incorporation in:
- **Delaware, USA**: Corporate-friendly
- **Nevada, USA**: Privacy protections
- **Estonia**: E-Residency, digital-friendly
- **Seychelles/Belize**: Offshore options (proceed with caution)

## Disclaimer

This guide is for informational purposes only and does not constitute legal advice. Consult with qualified attorneys specializing in:
- Internet law
- Adult entertainment law
- Payment processing
- Data privacy (GDPR)
- Tax law

**Bottom Line**: Cutting corners on legal compliance will result in:
- Platform shutdown
- Payment processor termination
- Legal liability
- Criminal charges (in extreme cases)

**Invest in proper legal compliance from day one.**
