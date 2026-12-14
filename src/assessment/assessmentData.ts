export type AssessmentCategory =
  | 'Phishing Email Identification'
  | 'Fake URL Identification'
  | 'Cybersecurity Knowledge Quiz';

export type AssessmentDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface AssessmentQuestion {
  id: string;
  category: AssessmentCategory;
  difficulty: AssessmentDifficulty;
  prompt: string;
  artifact?: {
    label: string;
    content: string;
  };
  options: string[];
  correctIndex: number;
  explanation: string;
  keyIndicator: string;
}

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // PHISHING EMAIL IDENTIFICATION
  {
    id: 'email-beg-1',
    category: 'Phishing Email Identification',
    difficulty: 'Beginner',
    prompt: 'Examine this incoming email message. What is the strongest phishing indicator?',
    artifact: {
      label: 'Email Snippet',
      content:
        'From: PayPal Billing Support <alerts@paypal-verify-billing99.xyz>\nSubject: URGENT: Account suspended within 2 hours!\nBody: Dear Valued Customer, click below immediately to confirm your password and debit card PIN or your funds will be frozen permanently.',
    },
    options: [
      'The sender domain does not belong to paypal.com and requests a password and PIN under a 2-hour ultimatum',
      'The email contains a subject line with a colon character',
      'The message uses standard plain text formatting without images',
      'The sender claims to be from a billing department',
    ],
    correctIndex: 0,
    explanation:
      'Legitimate financial institutions send security alerts from their official root domain and never ask for passwords or debit PINs via email links under an artificial 2-hour threat.',
    keyIndicator: 'Mismatched sender domain (.xyz) + urgency coercion + sensitive credential solicitation',
  },
  {
    id: 'email-beg-2',
    category: 'Phishing Email Identification',
    difficulty: 'Beginner',
    prompt: 'You receive an unexpected email claiming you won a $1,000 hardware gift voucher with an attached file named "Claim_Voucher_2026.zip". What is the safest response?',
    artifact: {
      label: 'Attachment Notice',
      content:
        'From: Rewards Desk <prizes@promo-winners-hub.top>\nAttachment: Claim_Voucher_2026.zip (418 KB)\nBody: Open the attached archive and run the setup form to claim your prize before midnight.',
    },
    options: [
      'Extract the ZIP archive offline to see what is inside',
      'Reply to the sender asking if the giveaway is legitimate',
      'Delete and report the email as phishing without opening or downloading the archive',
      'Forward the ZIP file to coworkers to verify whether they received it',
    ],
    correctIndex: 2,
    explanation:
      'Unsolicited prize offers paired with compressed archives (.zip, .rar, .iso) are classic malware delivery mechanisms designed to evade email gateway scanners.',
    keyIndicator: 'Unsolicited reward lure + compressed executable archive',
  },
  {
    id: 'email-int-1',
    category: 'Phishing Email Identification',
    difficulty: 'Intermediate',
    prompt: 'An email arrives with the display name "Chief Financial Officer" from an external Gmail address asking you to purchase 6 digital gift cards discreetly before a board meeting. Which attack vector is this?',
    artifact: {
      label: 'Message Header & Body',
      content:
        'From: Sarah Lin (CFO) <sarah.lin.exec.office@gmail.com>\nSubject: Quick confidential task — do not call\nBody: I am stepping into an investor briefing. Please buy 6x $200 Apple gift cards and email me the redemption codes within 20 minutes. Reimbursement processed today.',
    },
    options: [
      'DNS Cache Poisoning',
      'Business Email Compromise (BEC) / Executive Impersonation',
      'Distributed Denial of Service (DDoS)',
      'SQL Injection via Mail Headers',
    ],
    correctIndex: 1,
    explanation:
      'Executive impersonation (CEO/CFO fraud) uses authority pressure, artificial secrecy ("do not call"), and external free email accounts to bypass normal procurement approvals.',
    keyIndicator: 'Free webmail sender impersonating corporate executive + secrecy demand',
  },
  {
    id: 'email-int-2',
    category: 'Phishing Email Identification',
    difficulty: 'Intermediate',
    prompt: 'Inspect this Microsoft 365 storage warning. Why should this message be quarantined?',
    artifact: {
      label: 'IT Quota Alert',
      content:
        'From: IT Helpdesk <noreply@mail-quota-sync.net>\nSubject: Mailbox 99.4% Full — Incoming Messages Queued\nLink Anchor: https://outlook.office.com/mail\nActual Href: https://mail-quota-sync.net/o365/auth?user=employee',
    },
    options: [
      'Microsoft 365 mailboxes never reach capacity limits',
      'The displayed anchor text spoofs outlook.office.com while the actual hyperlink points to an external credential harvester',
      'IT departments never use automated noreply addresses',
      'Percentage decimals are invalid in automated quota notifications',
    ],
    correctIndex: 1,
    explanation:
      'Hyperlink mismatching is a primary credential phishing technique: the visible text displays a trusted URL while the underlying destination redirects to an attacker-controlled server.',
    keyIndicator: 'Anchor text vs. actual href destination mismatch',
  },
  {
    id: 'email-adv-1',
    category: 'Phishing Email Identification',
    difficulty: 'Advanced',
    prompt: 'A compromised vendor partner sends a genuine reply inside an existing invoice email thread attaching a link to a cloud document asking for your corporate SSO login and 6-digit authenticator code. What makes this attack particularly dangerous?',
    artifact: {
      label: 'Thread Hijacking Telemetry',
      content:
        'SPF: PASS · DKIM: PASS (sent from compromised vendor account)\nThread: Re: Q3 Consulting Statement #4410\nLink: https://docs-viewer-secure.cloud-relay.io/auth',
    },
    options: [
      'SPF and DKIM pass because the vendor mailbox itself was compromised, and the landing page can act as an Adversary-in-the-Middle (AiTM) proxy stealing session cookies',
      'Thread hijacking only affects legacy POP3 email clients',
      'Passing SPF guarantees the embedded external link is malware-free',
      'Authenticator codes cannot be relayed by reverse-proxy servers',
    ],
    correctIndex: 0,
    explanation:
      'When a legitimate partner account is hijacked, SPF/DKIM authentication succeeds. Combined with an AiTM reverse proxy, attackers can capture both passwords and live TOTP codes to hijack active sessions.',
    keyIndicator: 'Vendor thread hijacking + AiTM credential/MFA proxy lure',
  },
  {
    id: 'email-adv-2',
    category: 'Phishing Email Identification',
    difficulty: 'Advanced',
    prompt: 'An attacker sends an email containing an HTML attachment ("Remittance_Advice.html") that renders an offline corporate sign-in screen when double-clicked. What technique is being used?',
    artifact: {
      label: 'Attachment Telemetry',
      content:
        'Filename: Remittance_Advice.html\nObserved Behavior: Contains embedded base64 logo and JavaScript POST endpoint to external collector',
    },
    options: [
      'ARP Spoofing',
      'HTML Smuggling / Local Credential Phishing Attachment',
      'BGP Route Hijacking',
      'Buffer Overflow Escalation',
    ],
    correctIndex: 1,
    explanation:
      'HTML attachments bypass URL reputation filters because the fake login form renders locally inside the browser and posts captured credentials directly to an external collector.',
    keyIndicator: 'Local .html attachment hosting an embedded login form',
  },

  // FAKE URL IDENTIFICATION
  {
    id: 'url-beg-1',
    category: 'Fake URL Identification',
    difficulty: 'Beginner',
    prompt: 'Which of the following URLs actually navigates to the official Microsoft login domain?',
    artifact: {
      label: 'Candidate URLs',
      content:
        'A) https://login.microsoftonline.com/common/oauth2\nB) https://microsoft.com.account-verify.xyz/signin\nC) http://micros0ft-security-update.com/login\nD) https://support-microsoft-helpdesk.net/auth',
    },
    options: [
      'https://login.microsoftonline.com/common/oauth2',
      'https://microsoft.com.account-verify.xyz/signin',
      'http://micros0ft-security-update.com/login',
      'https://support-microsoft-helpdesk.net/auth',
    ],
    correctIndex: 0,
    explanation:
      'Reading right-to-left before the first single slash shows "microsoftonline.com" is Microsoft\'s official identity domain, whereas the other options belong to account-verify.xyz, micros0ft-security-update.com, and support-microsoft-helpdesk.net.',
    keyIndicator: 'Right-to-left root domain validation',
  },
  {
    id: 'url-beg-2',
    category: 'Fake URL Identification',
    difficulty: 'Beginner',
    prompt: 'Why is this banking link immediately flagged as High Risk by PhishShield?',
    artifact: {
      label: 'Suspicious URL',
      content: 'http://198.51.100.74:8080/chase/online-banking/verify-password.php',
    },
    options: [
      'It uses a raw IPv4 address over unencrypted HTTP on a non-standard port instead of an official bank domain',
      'It ends with the .php file extension',
      'The path contains hyphens between words',
      'Banks never host login endpoints under subdirectories',
    ],
    correctIndex: 0,
    explanation:
      'Legitimate financial institutions never serve customer authentication portals from raw IP addresses or unencrypted HTTP endpoints.',
    keyIndicator: 'Raw IP host + unencrypted HTTP + non-standard port 8080',
  },
  {
    id: 'url-int-1',
    category: 'Fake URL Identification',
    difficulty: 'Intermediate',
    prompt: 'If a user clicks the URL below, which server will the browser actually connect to?',
    artifact: {
      label: 'RFC 3986 Authority URL',
      content: 'https://accounts.google.com@credential-drop.example-host.net/signin',
    },
    options: [
      'accounts.google.com',
      'credential-drop.example-host.net',
      'google.com/signin',
      'The browser blocks all URLs containing subdomains automatically',
    ],
    correctIndex: 1,
    explanation:
      'Under RFC 3986, everything before the "@" sign in the authority component is treated as userinfo, and the browser connects to the hostname immediately following "@".',
    keyIndicator: 'URL Authority Spoofing using the "@" delimiter',
  },
  {
    id: 'url-int-2',
    category: 'Fake URL Identification',
    difficulty: 'Intermediate',
    prompt: 'Inspect this URL carefully. What deceptive technique is being exploited?',
    artifact: {
      label: 'Address Bar Inspection',
      content: 'https://portal.bankofamerica.com.security-check.top/verify/session',
    },
    options: [
      'Subdomain spoofing where the legitimate brand is placed as a subdomain of attacker-owned security-check.top',
      'Valid multi-region load balancing by Bank of America',
      'Missing TLS certificate encryption',
      'Port forwarding via WebSockets',
    ],
    correctIndex: 0,
    explanation:
      'Attackers can create arbitrary subdomains like "portal.bankofamerica.com" under any domain they register ("security-check.top"). Always inspect the registrable root domain immediately before the first slash.',
    keyIndicator: 'Nested brand subdomain masking malicious root domain (.top)',
  },
  {
    id: 'url-adv-1',
    category: 'Fake URL Identification',
    difficulty: 'Advanced',
    prompt: 'Your browser address bar converts a visually normal link into the string below. What attack is underway?',
    artifact: {
      label: 'Canonical Address Bar Output',
      content: 'https://xn--pple-43d.com/icloud/account-recovery',
    },
    options: [
      'IPv6 Tunneling',
      'Internationalized Domain Name (IDN) Punycode Homograph Spoofing',
      'Cross-Origin Resource Sharing (CORS) Preflight',
      'DNSSEC Key Rollover',
    ],
    correctIndex: 1,
    explanation:
      'The "xn--" prefix reveals Punycode encoding of non-Latin characters (such as a Cyrillic "а") substituted into a brand name to make the domain visually indistinguishable from apple.com.',
    keyIndicator: 'Punycode "xn--" IDN homograph encoding',
  },
  {
    id: 'url-adv-2',
    category: 'Fake URL Identification',
    difficulty: 'Advanced',
    prompt: 'Why can a link starting with a legitimate domain still deliver a victim to a phishing kit?',
    artifact: {
      label: 'Chained Redirect URL',
      content: 'https://trusted-portal.example.org/logout?redirect=https%3A%2F%2Fevil-harvest.xyz%2Flogin',
    },
    options: [
      'Unvalidated Open Redirect query parameters bounce the browser from a trusted host to an attacker-controlled destination',
      'Percent-encoding automatically upgrades HTTP to HTTPS',
      'The /logout path disables TLS verification globally',
      'Query parameters cannot contain external URLs in modern browsers',
    ],
    correctIndex: 0,
    explanation:
      'Attackers abuse open redirect parameters (redirect=, next=, url=) on reputable domains to pass email link reputation checks before forwarding victims to a phishing page.',
    keyIndicator: 'Percent-encoded external URL inside a redirect query parameter',
  },

  // CYBERSECURITY KNOWLEDGE QUIZ
  {
    id: 'know-beg-1',
    category: 'Cybersecurity Knowledge Quiz',
    difficulty: 'Beginner',
    prompt: 'You visit an unfamiliar website and see a green/gray HTTPS padlock icon in the browser address bar. What does the padlock actually guarantee?',
    options: [
      'The website is officially verified as safe and free of phishing',
      'Traffic between your browser and that server is encrypted in transit, NOT that the site owner is trustworthy',
      'The company has passed an independent cybersecurity audit',
      'Your password cannot be stolen even if you type it into a fake login form',
    ],
    correctIndex: 1,
    explanation:
      'Over 80% of modern phishing sites obtain free automated TLS/SSL certificates. HTTPS encrypts data in transit to the server—including when that server belongs to an attacker.',
    keyIndicator: 'HTTPS confirms transport encryption, not organizational legitimacy',
  },
  {
    id: 'know-beg-2',
    category: 'Cybersecurity Knowledge Quiz',
    difficulty: 'Beginner',
    prompt: 'Which practice provides the strongest protection against credential stuffing breaches across multiple online accounts?',
    options: [
      'Using one complex 10-character password with symbols on every website',
      'Adding the current year to the end of your standard password',
      'Using a password manager to generate and store a unique, long random password for every service',
      'Writing passwords in a browser bookmark folder',
    ],
    correctIndex: 2,
    explanation:
      'Unique passwords per service prevent a breach at one vendor from compromising your email or bank. Password managers also refuse to autofill credentials on lookalike phishing domains.',
    keyIndicator: 'Unique high-entropy credentials + domain-bound autofill',
  },
  {
    id: 'know-int-1',
    category: 'Cybersecurity Knowledge Quiz',
    difficulty: 'Intermediate',
    prompt: 'Which Multi-Factor Authentication (MFA) method provides mathematical resistance against real-time Adversary-in-the-Middle (AiTM) phishing proxies?',
    options: [
      'SMS one-time text passcodes',
      'Email verification links',
      'FIDO2 / WebAuthn Passkeys or hardware security keys',
      'Security questions (e.g., first pet name)',
    ],
    correctIndex: 2,
    explanation:
      'FIDO2 / WebAuthn cryptographically binds authentication responses to the exact origin domain in the browser, making stolen passcodes useless on phishing proxy domains.',
    keyIndicator: 'Origin-bound cryptographic authentication (FIDO2 / Passkeys)',
  },
  {
    id: 'know-int-2',
    category: 'Cybersecurity Knowledge Quiz',
    difficulty: 'Intermediate',
    prompt: 'You accidentally entered your corporate password on a phishing site. After changing your password from a clean device, what critical next step stops an attacker who captured your session cookie?',
    options: [
      'Clear your browser search history only',
      'Revoke all active sessions / sign out all devices and inspect account forwarding rules & MFA settings',
      'Wait 30 days for the password policy to rotate automatically',
      'Disable two-factor authentication temporarily',
    ],
    correctIndex: 1,
    explanation:
      'Changing a password does not always immediately invalidate stolen session cookies or covert mailbox forwarding rules. Revoking all active sessions and auditing persistence rules closes attacker access.',
    keyIndicator: 'Session revocation & persistence audit after credential exposure',
  },
  {
    id: 'know-adv-1',
    category: 'Cybersecurity Knowledge Quiz',
    difficulty: 'Advanced',
    prompt: 'How do SPF, DKIM, and DMARC work together to defend an organization\'s domain from email spoofing?',
    options: [
      'They encrypt email attachments with AES-256 end-to-end',
      'SPF authorizes sending IPs, DKIM cryptographically signs message integrity, and DMARC enforces alignment and policy (reject/quarantine)',
      'They scan embedded URLs inside PDF documents automatically',
      'They replace TLS encryption on SMTP relays',
    ],
    correctIndex: 1,
    explanation:
      'SPF validates authorized mail servers, DKIM verifies cryptographic signatures against DNS public keys, and DMARC binds both to the visible From header domain with an enforcement policy.',
    keyIndicator: 'Email authentication triad: SPF + DKIM + DMARC alignment',
  },
  {
    id: 'know-adv-2',
    category: 'Cybersecurity Knowledge Quiz',
    difficulty: 'Advanced',
    prompt: 'An attacker initiates repeated MFA approval push prompts to a user\'s mobile authenticator app at 2:00 AM hoping the user taps "Approve" to stop the alerts. What is this attack called?',
    options: [
      'MFA Fatigue / Push Bombing Attack',
      'Pass-the-Hash Lateral Movement',
      'DNS Amplification',
      'Watering Hole Injection',
    ],
    correctIndex: 0,
    explanation:
      'MFA Fatigue exploits already-stolen passwords by flooding a target with push notifications until they accidentally approve access. Number-matching MFA and FIDO2 keys defeat push bombing.',
    keyIndicator: 'Unexpected MFA push floods indicate password compromise',
  },
];
