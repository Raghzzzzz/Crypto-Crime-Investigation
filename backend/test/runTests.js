import { calculateSha256, signPayload, verifySignature } from '../src/utils/cryptoUtils.js';
import jwtService from '../src/services/jwtService.js';
import { ROLES, PERMISSIONS, getRolePermissions } from '../src/config/rbacConfig.js';
import dbService from '../src/services/dbService.js';
import evidenceService from '../src/services/evidenceService.js';
import aiInferenceService from '../src/services/aiInferenceService.js';
import blockchainIndexerService from '../src/services/blockchainIndexerService.js';
import reportService from '../src/services/reportService.js';
import neo4jService from '../src/services/neo4jService.js';
import { checkDatabaseHealth } from '../src/config/prismaClient.js';
import { Writable } from 'stream';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  \x1b[32m✔ PASS:\x1b[0m ${message}`);
    passed++;
  } else {
    console.error(`  \x1b[31m✖ FAIL:\x1b[0m ${message}`);
    failed++;
  }
}

async function runTestSuite() {
  console.log('\n\x1b[1m=================================================================\x1b[0m');
  console.log('\x1b[1m  SentinelTrace AI - Enterprise Backend Automated Test Suite\x1b[0m');
  console.log('\x1b[1m=================================================================\x1b[0m\n');

  // --- 1. Cryptographic Utils & Digest Test ---
  console.log('\x1b[36m[1/8] Cryptography & Integrity Digests\x1b[0m');
  const sampleData = 'SentinelTrace-Forensic-Exhibit-001';
  const sha256 = calculateSha256(sampleData);
  assert(sha256.length === 64, 'SHA-256 digest is valid 64-character hexadecimal');

  const sig = signPayload(sampleData, 'secret_key_123');
  const isValidSig = verifySignature(sampleData, sig, 'secret_key_123');
  assert(isValidSig === true, 'HMAC-SHA256 digital signature computation & verification succeeds');

  // --- 2. Dual-Token JWT & Rotation Test ---
  console.log('\n\x1b[36m[2/8] Authentication & Refresh Token Rotation\x1b[0m');
  const mockUser = {
    id: 'USR-TEST-01',
    employeeId: 'INV-999',
    badgeNumber: 'INT-9999',
    name: 'Test Agent',
    email: 'test@sentineltrace.ai',
    role: ROLES.SENIOR_INVESTIGATOR,
    department: 'Cyber Forensics'
  };

  const accessToken = jwtService.generateAccessToken(mockUser);
  const refreshToken = jwtService.generateRefreshToken(mockUser);
  assert(typeof accessToken === 'string' && accessToken.length > 20, 'Access Token (15m) issued successfully');
  assert(typeof refreshToken === 'string' && refreshToken.length > 20, 'Refresh Token (7d) issued successfully');

  const rotated = jwtService.rotateRefreshToken(refreshToken);
  assert(rotated.accessToken !== accessToken, 'Refresh token rotation issued new Access Token');
  assert(rotated.refreshToken !== refreshToken, 'Refresh token rotation issued new Refresh Token');

  let rotationFailed = false;
  try {
    jwtService.rotateRefreshToken(refreshToken); // Old token must fail
  } catch {
    rotationFailed = true;
  }
  assert(rotationFailed === true, 'Old refresh token was invalidated (Single-Use Rotation Principle)');

  // --- 3. Zero Trust Least Privilege RBAC Tests ---
  console.log('\n\x1b[36m[3/8] Zero Trust Least Privilege RBAC Matrix\x1b[0m');

  const adminPermissions = getRolePermissions(ROLES.ADMIN);
  assert(adminPermissions.includes(PERMISSIONS.USER_MANAGEMENT), 'ADMIN has USER_MANAGEMENT clearance');
  assert(adminPermissions.includes(PERMISSIONS.AUDIT_LOGS), 'ADMIN has AUDIT_LOGS clearance');
  assert(!adminPermissions.includes(PERMISSIONS.WALLET_INVESTIGATION), 'ADMIN is strictly FORBIDDEN from WALLET_INVESTIGATION');
  assert(!adminPermissions.includes(PERMISSIONS.CASES_VIEW), 'ADMIN is strictly FORBIDDEN from CASES_VIEW');
  assert(!adminPermissions.includes(PERMISSIONS.EVIDENCE_VAULT), 'ADMIN is strictly FORBIDDEN from EVIDENCE_VAULT');
  assert(!adminPermissions.includes(PERMISSIONS.AI_DETECTION), 'ADMIN is strictly FORBIDDEN from AI_DETECTION');

  const seniorPermissions = getRolePermissions(ROLES.SENIOR_INVESTIGATOR);
  assert(seniorPermissions.includes(PERMISSIONS.CASES_CREATE), 'SENIOR_INVESTIGATOR can create case dockets');
  assert(seniorPermissions.includes(PERMISSIONS.EVIDENCE_UPLOAD), 'SENIOR_INVESTIGATOR can upload evidence');
  assert(seniorPermissions.includes(PERMISSIONS.REPORTS), 'SENIOR_INVESTIGATOR can compile court reports');

  // --- 4. Database Resilience & Prisma Telemetry ---
  console.log('\n\x1b[36m[4/8] Database Persistence & Prisma Health Telemetry\x1b[0m');
  const dbHealth = await checkDatabaseHealth();
  assert(typeof dbHealth.connected === 'boolean', 'Database health telemetry query executed gracefully');
  
  const seedUsers = await dbService.getAllUsers();
  assert(seedUsers.users.length >= 4, `Database retrieved ${seedUsers.users.length} active investigators`);

  // Test User Creation, Listing, and Deletion Lifecycle
  const testUserEmpId = await dbService.getNextEmployeeId('JUNIOR_INVESTIGATOR');
  const testUserBadge = await dbService.getNextBadgeNumber();
  const createdTestUser = await dbService.createUser({
    name: 'Agent James Vance',
    email: `james.vance.${Date.now()}@sentineltrace.ai`,
    role: 'JUNIOR_INVESTIGATOR',
    employeeId: testUserEmpId,
    badgeNumber: testUserBadge,
    department: 'Cyber Forensics Unit',
    agency: 'INTERPOL'
  });
  assert(createdTestUser && createdTestUser.id, 'User provisioned and persisted in database');

  const afterCreateList = await dbService.getAllUsers();
  const foundCreated = afterCreateList.users.some(u => u.id === createdTestUser.id);
  assert(foundCreated === true, 'Newly provisioned user immediately listed in user directory');

  const deleteSuccess = await dbService.softDeleteUser(createdTestUser.id);
  assert(deleteSuccess === true, 'User record deactivated and soft-deleted in database');

  const afterDeleteList = await dbService.getAllUsers();
  const foundDeleted = afterDeleteList.users.some(u => u.id === createdTestUser.id);
  assert(foundDeleted === false, 'Deactivated user immediately omitted from user directory');

  // --- 5. Neo4j Graph Pathfinding & Dijkstra Shortest Path ---
  console.log('\n\x1b[36m[5/8] Neo4j Graph Pathfinding & Cypher Engine\x1b[0m');
  const neo4jHealth = await neo4jService.verifyConnection();
  assert(typeof neo4jHealth.connected === 'boolean', 'Neo4j driver connection checked');

  const pathResult = await neo4jService.findShortestPath('0x71C7656EC7ab88b098defB751B7401B5f6d8976F', '0x9988776655443322110011223344556677889900');
  assert(pathResult.pathNodes.length === 4, 'Dijkstra shortest laundering path resolved 4 hops through mixer');
  assert(pathResult.totalLaunderedUSD.length > 0, 'Total laundered USD computed across hops');

  // --- 6. Blockchain Indexer & Transaction Decoding ---
  console.log('\n\x1b[36m[6/8] Multi-Chain Indexer & Ethers.js Decoder\x1b[0m');
  const chains = blockchainIndexerService.getSupportedChains();
  assert(Object.keys(chains).length === 9, '9 blockchain networks supported');

  const wallet = await blockchainIndexerService.getWalletProfile('0x71C7656EC7ab88b098defB751B7401B5f6d8976F');
  assert(wallet.riskScore >= 90, 'High-risk mixer depositor wallet flagged with riskScore >= 90');

  const decodedTx = await blockchainIndexerService.decodeTransaction('0x9a8f4c21e78b9012a3456789abcdef0123456789abcdef0123456789abcdef31c2');
  assert(decodedTx.flaggedPattern === 'PEEL_CHAIN_TO_DECENTRALIZED_MIXER', 'Tornado Cash mixer deposit transaction pattern identified');

  // --- 7. Evidence Vault & Cryptographic Integrity ---
  console.log('\n\x1b[36m[7/8] Evidence Vault & Automated SHA-256 Ingestion\x1b[0m');
  const evidence = await evidenceService.ingestEvidence({
    caseId: 'CASE-TEST-01',
    fileName: 'Tornado_Cash_Payload.bin',
    fileContent: '0x3a4f8912cdef9012a3456789abcdef0123456789abcdef',
    uploadedBy: 'Senior Investigator Ross'
  });
  assert(evidence.sha256Hash && evidence.sha256Hash.length === 64, 'Evidence exhibit ingested with SHA-256 digest');
  assert(evidence.chainOfCustody && evidence.chainOfCustody.length === 1, 'Chain of custody successfully initiated');

  const verification = await evidenceService.verifyIntegrity(evidence.id);
  assert(verification.isTamperFree === true, 'Exhibit cryptographic integrity verified as tamper-free');

  // --- 8. AI Inference & PDF Report Generation ---
  console.log('\n\x1b[36m[8/8] GraphSAGE AI & PDF Court Docket Generation\x1b[0m');
  const prediction = await aiInferenceService.predictWalletRisk('0x71C7656EC7ab88b098defB751B7401B5f6d8976F');
  assert(prediction.classification === 'TORNADO_CASH_WASHER', 'AI correctly classified wallet as TORNADO_CASH_WASHER');
  assert(prediction.shapAttributions.length > 0, 'SHAP feature attributions generated for XAI explanation');

  const report = await reportService.generateCourtReport({
    caseId: 'CASE-8491',
    targetAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    generatedBy: 'Senior Investigator Ross'
  });
  assert(report.cryptographicVerification.reportDigest.length === 64, 'Report produced with SHA-256 digest');

  // Test PDF stream rendering into mock buffer stream
  let pdfBytesCount = 0;
  const mockRes = new Writable({
    write(chunk, encoding, callback) {
      pdfBytesCount += chunk.length;
      callback();
    }
  });
  mockRes.setHeader = () => {};

  await reportService.generatePdfStream(report, mockRes);
  await new Promise(r => setTimeout(r, 100)); // Allow stream to flush
  assert(pdfBytesCount > 500, `Court-admissible PDF generated (${pdfBytesCount} bytes) with QR code`);

  // --- Summary ---
  console.log('\n\x1b[1m=================================================================\x1b[0m');
  console.log(`  \x1b[1mTest Results:\x1b[0m \x1b[32m${passed} Passed\x1b[0m, \x1b[31m${failed} Failed\x1b[0m`);
  console.log('\x1b[1m=================================================================\x1b[0m\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite();
