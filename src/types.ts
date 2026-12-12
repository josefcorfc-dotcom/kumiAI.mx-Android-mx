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
  githubRepo?: string;
  gistHubUrl?: string;
  androidPackage?: string;
  gcsBuckets?: {
    gold: string;
    ghost: string;
    evidence: string;
    custodyHash: string;
  };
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
