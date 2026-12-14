# 🔐 Security Policy

This document outlines the security practices, supported versions, and vulnerability reporting process for this project, which is built using **AWS Amplify**, **AWS AppSync (GraphQL)**, **Amazon Cognito**, and **AWS S3**.

---

## 📦 Supported Versions

Security updates are provided **only** for actively maintained versions.

| Version | Supported |
|--------|-----------|
| Latest (main / production) | ✅ Yes |
| Previous stable release | ✅ Yes |
| Older or deprecated versions | ❌ No |

> ⚠️ Users running unsupported versions are strongly advised to upgrade, as security fixes will not be backported.

---

## ☁️ Cloud & Infrastructure Security

This project relies on AWS-managed services that follow AWS security best practices:

### 🔑 Authentication & Authorization
- **Amazon Cognito** is used for user authentication and authorization.
- Role-based access control (RBAC) is enforced using:
  - Cognito User Pools
  - Custom user attributes (e.g., roles such as `Clinic`, `Doctor`)
- All API access is protected using:
  - **Cognito User Pool authentication**
  - **API keys with limited validity**
  - **IAM-based authorization** (where applicable)

---

### 📡 API Security (AWS AppSync)
- GraphQL APIs are secured using:
  - Cognito authentication
  - Fine-grained authorization rules
- Unauthorized access to queries, mutations, or subscriptions is explicitly restricted.
- API keys are:
  - Time-bound
  - Scoped
  - Never exposed in public repositories

---

### 🗄️ Data Storage
- **Amazon S3**
  - Used for secure file and asset storage
  - Access is restricted via IAM policies
  - Public access is disabled unless explicitly required
- **Databases**
  - Access is limited to authorized roles only
  - Data is logically separated where required (e.g., per clinic)

---

### 🔐 Secrets & Configuration
- Sensitive values (API keys, secrets, credentials) are stored using:
  - AWS environment variables
  - Amplify-managed secrets
- Secrets are **never hardcoded** in source code.

---

### 🔒 Network & Transport Security
- All communication is encrypted using **HTTPS/TLS**
- AWS-managed encryption is used for:
  - Data at rest
  - Data in transit

---

## 🚨 Reporting a Vulnerability

We take security vulnerabilities seriously and appreciate responsible disclosure.

### ❗ Please Do NOT:
- Open a public GitHub issue
- Post vulnerabilities on social media or forums

---

### 📣 How to Report

Please report security issues using **one** of the following methods:

- 📧 **Email:** `security@yourdomain.com`
- 🛡️ **GitHub Security Advisory (Private Disclosure)** — *preferred*

Include the following details:
- Clear description of the vulnerability
- Steps to reproduce
- Affected service (Amplify, AppSync, Cognito, S3, etc.)
- Affected versions
- Proof of concept (if available)

---

## ⏱️ Response Timeline

| Stage | Expected Time |
|-----|---------------|
| Acknowledgement | Within **48 hours** |
| Initial assessment | Within **5 business days** |
| Fix or mitigation | As soon as reasonably possible |

You will receive regular updates until the issue is resolved.

---

## ✅ Vulnerability Handling Process

- **Accepted vulnerabilities**
  - Will be patched promptly
  - May result in a security release
  - Reporter may be credited (with permission)

- **Declined vulnerabilities**
  - Will receive a clear explanation

---

## 🧑‍💻 Responsible Disclosure Guidelines

We kindly request that security researchers:

- Do not access, modify, or delete user data
- Do not perform denial-of-service attacks
- Do not exploit the vulnerability beyond proof-of-concept
- Allow reasonable time for remediation before public disclosure

---

## 🔐 Security Best Practices for Contributors

Contributors should:
- Never commit secrets or credentials
- Use `.env` files locally and keep them out of version control
- Follow AWS least-privilege IAM principles
- Validate all user input
- Keep dependencies up to date
- Use Amplify-provided authentication mechanisms

---

## 📜 Compliance & Data Protection

Where applicable, the project aligns with:
- General cloud security best practices
- Data minimization principles
- Access control and auditability standards

---

## 📬 Contact

For security-related concerns, please contact:

📧 **info@donto.in**

---

Thank you for helping keep this project secure 🙏
