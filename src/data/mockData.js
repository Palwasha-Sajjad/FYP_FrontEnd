export const kpiCards = [
  { label: 'Total Logs', value: '284,120', delta: '+12.2%', tone: 'neutral' },
  { label: 'Total Alerts', value: '1,248', delta: '+5.9%', tone: 'warning' },
  { label: 'High Risk Alerts', value: '143', delta: '+2.1%', tone: 'danger' },
  { label: 'Blocked IPs', value: '97', delta: '+8.4%', tone: 'accent' },
  { label: 'Active Threats', value: '21', delta: '-1.2%', tone: 'danger' }
];

export const attackTrend = [32, 40, 35, 48, 61, 58, 66, 72, 84, 78, 92, 88];
export const severityDistribution = [
  { label: 'High', value: 34, color: '#ff5f56' },
  { label: 'Medium', value: 44, color: '#ffbd2e' },
  { label: 'Low', value: 22, color: '#27c93f' }
];
export const topAttackingIps = [
  { ip: '185.142.53.12', attempts: 214, level: 'Critical' },
  { ip: '103.45.67.89', attempts: 189, level: 'High' },
  { ip: '89.147.108.45', attempts: 163, level: 'High' },
  { ip: '77.88.99.12', attempts: 144, level: 'Medium' },
  { ip: '45.33.22.11', attempts: 126, level: 'Medium' }
];
export const eventTypes = [
  { type: 'Login Failure', count: 421 },
  { type: 'Malware', count: 188 },
  { type: 'Port Scan', count: 277 },
  { type: 'Suspicious PowerShell', count: 91 }
];
export const recentAlerts = [
  { time: '10:42:11', ip: '185.142.53.12', eventType: 'Brute force', risk: 96, status: 'Active' },
  { time: '10:39:29', ip: '103.45.67.89', eventType: 'Port scan', risk: 84, status: 'Active' },
  { time: '10:35:02', ip: '89.147.108.45', eventType: 'Malware beacon', risk: 91, status: 'Resolved' },
  { time: '10:31:44', ip: '45.33.22.11', eventType: 'Credential stuffing', risk: 73, status: 'Active' }
];
export const activityFeed = [
  'New login attempt detected from 185.142.53.12',
  'IP 103.45.67.89 flagged by AbuseIPDB (simulated)',
  'Host SOC-WS-12 isolated after malware score 0.91',
  'Analyst marked incident #INC-2048 as resolved'
];

export const alerts = Array.from({ length: 20 }).map((_, i) => ({
  id: `INC-${2001 + i}`,
  timestamp: `2026-04-10 ${String(8 + (i % 10)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}`,
  sourceIp: topAttackingIps[i % topAttackingIps.length].ip,
  threatType: ['Brute Force', 'Malware', 'Data Exfiltration', 'Privilege Escalation'][i % 4],
  riskScore: 58 + ((i * 3) % 42),
  severity: ['Low', 'Medium', 'High', 'Critical'][i % 4],
  status: ['Active', 'Investigating', 'Resolved'][i % 3]
}));

export const logs = Array.from({ length: 64 }).map((_, i) => ({
  timestamp: `2026-04-10 ${String(i % 24).padStart(2, '0')}:${String((i * 5) % 60).padStart(2, '0')}:20`,
  sourceIp: `10.0.${i % 8}.${(i * 3) % 255}`,
  destinationIp: `172.16.${i % 6}.${(i * 9) % 255}`,
  eventType: ['Login Failure', 'Port Scan', 'DNS Query', 'Malware Signature'][i % 4],
  status: ['Allowed', 'Blocked', 'Flagged'][i % 3],
  protocol: ['TCP', 'UDP', 'HTTP', 'HTTPS'][i % 4]
}));

export const threatIntelSources = [
  { ip: '185.142.53.12', source: 'AbuseIPDB', threatLevel: 'Critical', lastSeen: '2 min ago' },
  { ip: '103.45.67.89', source: 'VirusTotal', threatLevel: 'High', lastSeen: '9 min ago' },
  { ip: '89.147.108.45', source: 'AlienVault OTX', threatLevel: 'High', lastSeen: '16 min ago' },
  { ip: '45.33.22.11', source: 'AbuseIPDB', threatLevel: 'Medium', lastSeen: '32 min ago' }
];

export const blockedIps = [
  { ip: '185.142.53.12', blockTime: '2026-04-10 09:11', status: 'Blocked' },
  { ip: '103.45.67.89', blockTime: '2026-04-10 09:28', status: 'Blocked' },
  { ip: '89.147.108.45', blockTime: '2026-04-10 10:02', status: 'Temporary' }
];

export const actionLogs = [
  'IP 185.142.53.12 blocked by analyst admin.user',
  'User acme\\jdoe disabled (simulated)',
  'IP 103.45.67.89 moved to watchlist',
  'Endpoint SOC-WS-04 quarantine triggered'
];
