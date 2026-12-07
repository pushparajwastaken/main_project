import { course, playlist, video } from "../helpers";
import type { SheetSeed } from "../types";

export const cybersecuritySheet: SheetSeed = {
  slug: "cybersecurity",
  title: "Cybersecurity",
  description:
    "Networking and Linux foundations, cryptography, web and network security, ethical hacking and defence. Practise only on systems you own or have permission to test.",
  subjects: [
    {
      slug: "security-foundations",
      title: "Foundations",
      description:
        "The networking, Linux and security basics everything else builds on.",
      topics: [
        {
          slug: "networking-for-security",
          title: "Networking Basics",
          resources: [
            video(
              "Practical Networking: OSI Model, a practical perspective",
              "LkolbURrtTs",
              "The layers attackers and defenders talk about.",
            ),
            video(
              "PowerCert: TCP vs UDP",
              "uwoD5YsGACg",
              "The two transport protocols and where each is used.",
            ),
          ],
        },
        {
          slug: "linux-command-line",
          title: "Linux Command Line",
          resources: [
            video(
              "NetworkChuck: Linux for Hackers, episode 1",
              "VbEx7B_PTOE",
              "Getting comfortable in a Linux terminal.",
            ),
            video(
              "freeCodeCamp: Introduction to Linux",
              "sWbUDq4S6Y8",
              "A full course on files, permissions, processes and shells.",
            ),
            course(
              "OverTheWire: Bandit",
              "https://overthewire.org/wargames/bandit/",
              "A free beginner wargame that teaches the Linux command line level by level.",
            ),
          ],
        },
        {
          slug: "security-principles",
          title: "Security Principles",
          description:
            "Confidentiality, integrity, availability and access control.",
          resources: [
            video(
              "Professor Messer: The CIA Triad",
              "SBcDGb9l6yo",
              "Confidentiality, integrity and availability.",
            ),
            video(
              "Professor Messer: Authentication, Authorization and Accounting",
              "AhaZtj5P2a8",
              "Proving who you are, what you may do and recording it.",
            ),
            course(
              "roadmap.sh: Cyber Security roadmap",
              "https://roadmap.sh/cyber-security",
              "The full community cybersecurity roadmap, for going deeper than this sheet.",
            ),
          ],
        },
      ],
    },
    {
      slug: "cryptography",
      title: "Cryptography",
      description: "Encryption, keys and storing passwords safely.",
      topics: [
        {
          slug: "encryption-basics",
          title: "Encryption & Public Keys",
          resources: [
            video(
              "Simply Explained: Asymmetric encryption",
              "AQDCe585Lnc",
              "Public and private keys in under five minutes.",
            ),
            video(
              "Computerphile: Public key cryptography",
              "GSIDS_lvRv4",
              "Why public-key cryptography works.",
            ),
          ],
        },
        {
          slug: "password-hashing",
          title: "Hashing & Passwords",
          resources: [
            video(
              "Computerphile: How NOT to store passwords",
              "8ZtInClXe1Q",
              "Hashing, salting and the mistakes that leak passwords.",
            ),
            video(
              "Computerphile: Password cracking",
              "7U-RbOKanYs",
              "How attackers crack weak hashes, and why slow hashes help.",
            ),
          ],
        },
      ],
    },
    {
      slug: "web-security",
      title: "Web Security",
      description: "The most common ways web applications are attacked.",
      topics: [
        {
          slug: "owasp-top-10",
          title: "OWASP Top 10",
          resources: [
            video(
              "Telusko: OWASP Top 10 web application security risks",
              "wUaeKEl1RCw",
              "A tour of the ten most critical web risks.",
            ),
            video(
              "Aikido Security: OWASP Top 10 2025 guide",
              "Jzr0Jdnq_EI",
              "The current list explained with examples.",
            ),
            course(
              "freeCodeCamp: Information Security",
              "https://www.freecodecamp.org/learn/information-security/",
              "Free interactive lessons on securing Node apps and Python pen-testing tools.",
            ),
          ],
        },
        {
          slug: "cross-site-scripting",
          title: "Cross-Site Scripting & CSRF",
          resources: [
            video(
              "Computerphile: Cross-site scripting",
              "L5l9lSnNMxg",
              "How injected scripts run in other users' browsers.",
            ),
            video(
              "Computerphile: Cross-site request forgery",
              "vRBihr41JTo",
              "Tricking a signed-in browser into sending requests.",
            ),
          ],
        },
        {
          slug: "sql-injection",
          title: "SQL Injection",
          resources: [
            video(
              "Hacksplaining: What is SQL injection?",
              "wcaiKgQU6VE",
              "The attack in under three minutes.",
            ),
            video(
              "Computerphile: Hacking websites with SQL injection",
              "_jKylhJtPmI",
              "How unescaped input becomes a query, and how parameters prevent it.",
            ),
          ],
        },
      ],
    },
    {
      slug: "network-security",
      title: "Network Security",
      description:
        "Watching traffic, scanning networks and protecting the perimeter.",
      topics: [
        {
          slug: "wireshark",
          title: "Packet Analysis with Wireshark",
          resources: [
            video(
              "David Bombal: Free Wireshark course, video 0",
              "QXfaGOMT7MY",
              "Starting point of a free Wireshark and ethical hacking series.",
            ),
            playlist(
              "David Bombal: Wireshark with Chris Greer",
              "PLhfrWIlLOoKO8522T1OAhR5Bb2mD6Qy_l",
              "A playlist on reading real packet captures.",
            ),
          ],
        },
        {
          slug: "nmap",
          title: "Network Scanning with Nmap",
          resources: [
            video(
              "NetworkChuck: Nmap tutorial",
              "4t4kBkMsDbQ",
              "Discovering hosts, open ports and services on your own network.",
            ),
          ],
        },
        {
          slug: "firewalls-and-vpns",
          title: "Firewalls & VPNs",
          resources: [
            video(
              "PowerCert: What is a firewall?",
              "kDEX1HXybrU",
              "Packet filtering and what firewalls block.",
            ),
            video(
              "PowerCert: VPN explained",
              "R-JUOpCgTZc",
              "Encrypted tunnels across untrusted networks.",
            ),
          ],
        },
      ],
    },
    {
      slug: "offensive-security",
      title: "Ethical Hacking",
      description: "How attacks work, practised legally in labs and CTFs.",
      topics: [
        {
          slug: "ethical-hacking-basics",
          title: "Ethical Hacking Methodology",
          resources: [
            video(
              "freeCodeCamp: Hands-on cybersecurity and ethical hacking",
              "ug8W0sFiVJo",
              "Reconnaissance, scanning and exploitation in a lab.",
            ),
          ],
        },
        {
          slug: "capture-the-flag",
          title: "Capture the Flag (CTF)",
          resources: [
            video(
              "LiveOverflow: What is CTF?",
              "8ev9ZX9J45A",
              "How security competitions work and why they teach so well.",
            ),
            video(
              "John Hammond: Beginner CTF, picoCTF 'Obedient Cat'",
              "P07NH5F-t3s",
              "Solving a first challenge from start to finish.",
            ),
            course(
              "picoCTF",
              "https://picoctf.org/",
              "Free beginner-friendly CTF challenges from Carnegie Mellon.",
            ),
          ],
        },
      ],
    },
    {
      slug: "defensive-security",
      title: "Defensive Security",
      description: "Monitoring, logs and responding to incidents.",
      topics: [
        {
          slug: "security-operations",
          title: "SOC, SIEM & Logs",
          resources: [
            video(
              "IBM Technology: Security Operations Center explained",
              "OHkWXFheSKM",
              "What a SOC does all day.",
            ),
            video(
              "Professor Messer: Log data",
              "EDru1LTYDJw",
              "Which logs matter and what they reveal.",
            ),
          ],
        },
        {
          slug: "incident-response",
          title: "Incident Response",
          resources: [
            video(
              "Professor Messer: Incident response",
              "X2UiMLxRdhE",
              "Preparation, detection, containment, recovery and lessons learned.",
            ),
          ],
        },
      ],
    },
  ],
};
