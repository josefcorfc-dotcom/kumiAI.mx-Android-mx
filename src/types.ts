export interface PilotDeviceInfo {
  brand: string;
  model: string;
  deviceCode: string;
  os: string;
  androidVersion: number;
  androidApi: number;
  softwareVersion: string;
  abiExpected: string;
  apkVariant: string;
  nativeEnabled: boolean;
  ndkVersion: string;
}

export interface NetworkCustodyInfo {
  ssid: string;
  primaryDns: string;
  secondaryDns: string;
  gcsBucket: string;
  license: string;
  postulate: string;
  billingAccount: string;
  billingAccountName?: string;
  billingTier?: string;
  organization?: string;
  orcid: string;
}

export interface VerificationItem {
  check: string;
  result: string;
  scope: string;
  status: 'ok' | 'pending' | 'info';
}

export interface EngineConfig {
  projectId: string;
  nodeId: string;
  operator: string;
  namespace: string;
  targetEndpoint: string;
  custodySeal: string;
  frequencyPulse: string;
  appId: string;
  version: string;
  pulseIdentifier: string;
  status: string;
  appCheckStatus: string;
  gistUrl: string;
  swiftCodeSnippet: string;
  location?: string;
  enginePackage?: string;
  iscEmail?: string;
  verificationTimestamp?: string;
  verificationReport?: VerificationItem[];
  githubRepo?: string;
  gistHubUrl?: string;
  androidPackage?: string;
  gcsBuckets?: {
    gold: string;
    ghost: string;
    evidence: string;
    custodyHash: string;
  };
  pilotDevice?: PilotDeviceInfo;
  networkCustody?: NetworkCustodyInfo;
}

export interface TrinitarianState {
  cryptai: {
    map: string;
    entropy: number;
    status: string;
    uniformity: string;
  };
  genai: {
    engine: string;
    patchesCount: number;
    mode: string;
    lastPatch: string;
  };
  testai: {
    sandbox: string;
    status: string;
    telemetry: string;
    cosineDistance: number;
  };
}

export interface AdkExecutionResult {
  success: boolean;
  command?: string;
  output?: string;
  agentName?: string;
  task?: string;
  logs?: string;
  timestamp: string;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  level: 'INFO' | 'SUCCESS' | 'WARN' | 'PULSE';
  message: string;
  details?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  isSimulated?: boolean;
  pulseId?: string;
}

export interface VoiceOption {
  id: string;
  name: string;
  gender: string;
  description: string;
}
