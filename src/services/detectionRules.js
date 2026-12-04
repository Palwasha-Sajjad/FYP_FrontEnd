// Registered RuleRunner catalog from backend commit 5b3d4de968f42d59c3309723accfa277a7418c35. Deployment status is not inferred.
export const ruleSource="5b3d4de968f42d59c3309723accfa277a7418c35";
export const detectionRules=[
  {
    "id": "RULE-WIN-001",
    "name": "Repeated Failed Logins",
    "severity": "Medium",
    "source": "Windows Security",
    "os": "Windows"
  },
  {
    "id": "RULE-WIN-002",
    "name": "Windows Security Audit Log Cleared",
    "severity": "High",
    "source": "Windows Security",
    "os": "Windows"
  },
  {
    "id": "RULE-WIN-003",
    "name": "Member Added to Local Administrators",
    "severity": "High",
    "source": "Windows Security",
    "os": "Windows"
  },
  {
    "id": "RULE-WIN-004",
    "name": "Windows User Account Created / Enabled",
    "severity": "Medium",
    "source": "Windows Security",
    "os": "Windows"
  },
  {
    "id": "RULE-WIN-005",
    "name": "Windows User Account Disabled / Deleted",
    "severity": "Medium",
    "source": "Windows Security",
    "os": "Windows"
  },
  {
    "id": "RULE-WIN-006",
    "name": "Windows User Account Locked Out",
    "severity": "Medium",
    "source": "Windows Security",
    "os": "Windows"
  },
  {
    "id": "RULE-WIN-007",
    "name": "Windows User Password Change Attempt",
    "severity": "Medium",
    "source": "Windows Security",
    "os": "Windows"
  },
  {
    "id": "RULE-WIN-008",
    "name": "Failed Logins Followed by Successful Login",
    "severity": "High",
    "source": "Windows Security",
    "os": "Windows"
  },
  {
    "id": "RULE-WIN-009",
    "name": "Suspicious Scheduled Task Command",
    "severity": "High",
    "source": "Windows Security",
    "os": "Windows"
  },
  {
    "id": "RULE-WIN-010",
    "name": "Suspicious Windows Process Creation",
    "severity": "High",
    "source": "Windows Security",
    "os": "Windows"
  },
  {
    "id": "RULE-WIN-011",
    "name": "Suspicious PowerShell Script Block",
    "severity": "High",
    "source": "PowerShell",
    "os": "Windows"
  },
  {
    "id": "RULE-WIN-012",
    "name": "Unusual Explicit Credential Use",
    "severity": "Medium",
    "source": "Windows Security",
    "os": "Windows"
  },
  {
    "id": "RULE-LIN-001",
    "name": "SSH Brute-Force Attempts",
    "severity": "Medium",
    "source": "SSH",
    "os": "Linux"
  },
  {
    "id": "RULE-LIN-002",
    "name": "SSH Failures Followed by Successful Login",
    "severity": "High",
    "source": "SSH",
    "os": "Linux"
  },
  {
    "id": "RULE-LIN-003",
    "name": "Sensitive Account Lifecycle Change",
    "severity": "Medium / High",
    "source": "Linux audit",
    "os": "Linux"
  },
  {
    "id": "RULE-LIN-004",
    "name": "Privileged Group Change",
    "severity": "High",
    "source": "Linux audit",
    "os": "Linux"
  },
  {
    "id": "RULE-LIN-005",
    "name": "Suspicious Sudo Activity",
    "severity": "Medium / High",
    "source": "sudo",
    "os": "Linux"
  }
];
