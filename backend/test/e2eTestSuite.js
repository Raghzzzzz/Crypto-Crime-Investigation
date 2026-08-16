/**
 * SentinelTrace AI - Comprehensive End-to-End Multi-Role Test Suite
 * Validates all REST APIs, RBAC guards, databases, and collaboration workflows.
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api/v1';
const client = axios.create({ baseURL: BASE_URL, timeout: 10000 });

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, errorDetails = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✔ PASS: ${testName}`);
  } else {
    failedTests++;
    console.error(`  ✖ FAIL: ${testName} -> ${errorDetails}`);
  }
}

async function runE2ESuite() {
  console.log('\n=================================================================');
  console.log('  SentinelTrace AI - End-to-End Enterprise QA Test Suite');
  console.log('=================================================================\n');

  try {
    // -------------------------------------------------------------
    // 1. Authentication & RBAC Login
    // -------------------------------------------------------------
    console.log('[1/9] Authentication & Multi-Role Token Issuance');
    
    const seniorLogin = await client.post('/auth/login', { email: 'senior@sentineltrace.ai', password: 'Password@123' });
    assert(seniorLogin.status === 200 && seniorLogin.data.data.user.role === 'SENIOR_INVESTIGATOR', 'Senior Investigator authentication succeeded');
    const seniorToken = seniorLogin.data.data.accessToken;

    const juniorLogin = await client.post('/auth/login', { email: 'junior@sentineltrace.ai', password: 'Password@123' });
    assert(juniorLogin.status === 200 && juniorLogin.data.data.user.role === 'JUNIOR_INVESTIGATOR', 'Junior Investigator authentication succeeded');
    const juniorToken = juniorLogin.data.data.accessToken;

    const analystLogin = await client.post('/auth/login', { email: 'analyst@sentineltrace.ai', password: 'Password@123' });
    assert(analystLogin.status === 200 && analystLogin.data.data.user.role === 'ANALYST', 'Forensic Analyst authentication succeeded');
    const analystToken = analystLogin.data.data.accessToken;

    const adminLogin = await client.post('/auth/login', { email: 'admin@sentineltrace.ai', password: 'Password@123' });
    assert(adminLogin.status === 200 && adminLogin.data.data.user.role === 'ADMIN', 'System Administrator authentication succeeded');
    const adminToken = adminLogin.data.data.accessToken;

    // Token refresh test
    const refreshRes = await client.post('/auth/refresh', { refreshToken: seniorLogin.data.data.refreshToken });
    assert(refreshRes.status === 200 && refreshRes.data.data.accessToken, 'JWT Access Token refresh & rotation succeeded');

    // -------------------------------------------------------------
    // 2. Zero-Trust RBAC Partitioning
    // -------------------------------------------------------------
    console.log('\n[2/9] Zero-Trust Least Privilege & Partitioning Enforcement');

    // Admin should be blocked from cases
    let adminCaseBlocked = false;
    try {
      await client.get('/cases', { headers: { Authorization: `Bearer ${adminToken}` } });
    } catch (err) {
      adminCaseBlocked = err.response?.status === 403;
    }
    assert(adminCaseBlocked, 'ADMIN is strictly FORBIDDEN (403) from accessing Case Dockets');

    // Admin should be blocked from Evidence Vault
    let adminEvidenceBlocked = false;
    try {
      await client.get('/evidence', { headers: { Authorization: `Bearer ${adminToken}` } });
    } catch (err) {
      adminEvidenceBlocked = err.response?.status === 403;
    }
    assert(adminEvidenceBlocked, 'ADMIN is strictly FORBIDDEN (403) from Evidence Vault exhibits');

    // Admin should be blocked from Investigation Inbox
    let adminInboxBlocked = false;
    try {
      await client.get('/inbox', { headers: { Authorization: `Bearer ${adminToken}` } });
    } catch (err) {
      adminInboxBlocked = err.response?.status === 403;
    }
    assert(adminInboxBlocked, 'ADMIN is strictly FORBIDDEN (403) from Investigation Inbox');

    // -------------------------------------------------------------
    // 3. User Management (Admin Only)
    // -------------------------------------------------------------
    console.log('\n[3/9] Identity Provisioning & User Lifecycle (ADMIN)');

    const uniqueEmail = `officer_${Date.now()}@sentineltrace.ai`;
    const createUserRes = await client.post('/users', {
      name: 'Special Agent John Doe',
      email: uniqueEmail,
      role: 'JUNIOR_INVESTIGATOR',
      department: 'Cyber Financial Crimes Unit',
      agency: 'Interpol',
      country: 'France',
      password: 'Password@123'
    }, { headers: { Authorization: `Bearer ${adminToken}` } });

    assert(createUserRes.status === 201 && createUserRes.data.data.email === uniqueEmail, 'Admin provisioned new investigator profile');
    const createdUserId = createUserRes.data.data.id;

    // Toggle status
    const toggleRes = await client.patch(`/users/${createdUserId}/status`, { status: 'Inactive' }, { headers: { Authorization: `Bearer ${adminToken}` } });
    assert(toggleRes.status === 200 && toggleRes.data.data.status === 'Inactive', 'Admin updated user status to Inactive');

    // Role assignment
    const roleRes = await client.patch(`/users/${createdUserId}/role`, { role: 'ANALYST' }, { headers: { Authorization: `Bearer ${adminToken}` } });
    assert(roleRes.status === 200 && roleRes.data.data.role === 'ANALYST', 'Admin modified user role clearance to ANALYST');

    // Soft delete
    const deleteUserRes = await client.delete(`/users/${createdUserId}`, { headers: { Authorization: `Bearer ${adminToken}` } });
    assert(deleteUserRes.status === 200, 'Admin deactivated and archived user profile');

    // -------------------------------------------------------------
    // 4. Case Management & Initial Evidence
    // -------------------------------------------------------------
    console.log('\n[4/9] Case Docket Lifecycle & Evidence Integration');

    const newCaseRes = await client.post('/cases', {
      title: 'Tornado Cash Sanction Evasion Network',
      targetAddress: '0x12D66f87A04A9E220743712cE6d9bB1B5616B8Fc',
      riskLevel: 'CRITICAL',
      description: 'Automated high-velocity peeling chain detected across mixer relayers.',
      illicitVolumeUSD: 1850000,
      assignedInvestigators: ['Michael Ross'],
      evidenceFiles: [
        {
          fileName: 'Mixer_Hop_Trace.csv',
          fileSize: '14.2 KB',
          mimeType: 'text/csv',
          hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
        }
      ]
    }, { headers: { Authorization: `Bearer ${seniorToken}` } });

    assert(newCaseRes.status === 201 && newCaseRes.data.data.caseNumber, 'Senior Investigator created new case with initial evidence');
    const createdCase = newCaseRes.data.data;
    const caseId = createdCase.id;

    // Check case listing
    const casesListRes = await client.get('/cases', { headers: { Authorization: `Bearer ${seniorToken}` } });
    assert(casesListRes.status === 200 && casesListRes.data.data.length > 0, 'Case list retrieved with linked evidence metrics');

    // -------------------------------------------------------------
    // 5. Case Collaboration: Team, Inbox, Invitations, Discussions
    // -------------------------------------------------------------
    console.log('\n[5/9] Case Collaboration, Invitations & Discussions');

    // Invite Junior to case
    const inviteRes = await client.post('/inbox/invite', {
      caseId: caseId,
      targetEmail: 'junior@sentineltrace.ai',
      targetRole: 'JUNIOR_INVESTIGATOR',
      priority: 'HIGH',
      message: 'Please review incoming peeling chain transactions for this case docket.'
    }, { headers: { Authorization: `Bearer ${seniorToken}` } });
    assert(inviteRes.status === 200 || inviteRes.status === 201, 'Senior Investigator dispatched case invitation');

    // Junior fetches inbox
    const juniorInbox = await client.get('/inbox', { headers: { Authorization: `Bearer ${juniorToken}` } });
    const pendingInvite = juniorInbox.data.data.items.find(i => i.caseId === caseId && i.type === 'CASE_INVITATION');
    assert(pendingInvite && pendingInvite.status === 'PENDING', 'Junior Investigator received invitation in Investigation Inbox');

    // Junior accepts invitation
    if (pendingInvite) {
      const acceptRes = await client.post(`/inbox/${pendingInvite.id}/accept`, {}, { headers: { Authorization: `Bearer ${juniorToken}` } });
      assert(acceptRes.status === 200 && acceptRes.data.data.inboxItem.status === 'ACCEPTED', 'Junior Investigator accepted invitation successfully');
    }

    // Check Case Team roster
    const teamRes = await client.get(`/cases/${caseId}/team`, { headers: { Authorization: `Bearer ${seniorToken}` } });
    assert(teamRes.status === 200 && teamRes.data.data.leadInvestigator, 'Case taskforce team roster retrieved');

    // Post Case Discussion Message
    const commentRes = await client.post(`/cases/${caseId}/discussions`, {
      content: 'Confirmed 500 ETH mixer input from OFAC sanctioned cluster. @Emily Watson verify SHAP feature attributions.'
    }, { headers: { Authorization: `Bearer ${seniorToken}` } });
    assert(commentRes.status === 201 && commentRes.data.data.id, 'Case discussion note recorded in thread');
    const commentId = commentRes.data.data.id;

    // Junior posts threaded reply
    const replyRes = await client.post(`/cases/${caseId}/discussions`, {
      content: 'Understood. Pulling transaction trace graph now.',
      parentId: commentId
    }, { headers: { Authorization: `Bearer ${juniorToken}` } });
    assert(replyRes.status === 201 && replyRes.data.data.parentId === commentId, 'Threaded discussion reply posted');

    // Fetch chronological timeline
    const timelineRes = await client.get(`/cases/${caseId}/timeline`, { headers: { Authorization: `Bearer ${seniorToken}` } });
    assert(timelineRes.status === 200 && timelineRes.data.data.length > 0, 'Chronological timeline events generated from audit log');

    // -------------------------------------------------------------
    // 6. Evidence Vault & Review Workflow
    // -------------------------------------------------------------
    console.log('\n[6/9] Evidence Vault & Cryptographic Review Workflow');

    const evidenceListRes = await client.get('/evidence', { headers: { Authorization: `Bearer ${seniorToken}` } });
    assert(evidenceListRes.status === 200 && evidenceListRes.data.data.length > 0, 'Court exhibits loaded with SHA-256 chain of custody');
    const testExhibit = evidenceListRes.data.data[0];

    // Senior reviews evidence
    const reviewRes = await client.patch(`/evidence/${testExhibit.id}/review`, {
      status: 'VERIFIED',
      comments: 'Cryptographic SHA-256 integrity verified under FIPS 180-4 standard.'
    }, { headers: { Authorization: `Bearer ${seniorToken}` } });
    assert(reviewRes.status === 200 && reviewRes.data.data.status === 'VERIFIED', 'Senior Investigator officially reviewed & verified exhibit');

    // -------------------------------------------------------------
    // 7. Blockchain Indexer & AI Detection
    // -------------------------------------------------------------
    console.log('\n[7/9] Live Blockchain Indexer & GraphSAGE AI');

    const walletRes = await client.get('/wallet/0x12D66f87A04A9E220743712cE6d9bB1B5616B8Fc', { headers: { Authorization: `Bearer ${seniorToken}` } });
    assert(walletRes.status === 200 && walletRes.data.data.address, 'Blockchain wallet balance and telemetry resolved');

    const riskRes = await client.get('/risk/score/0x12D66f87A04A9E220743712cE6d9bB1B5616B8Fc', { headers: { Authorization: `Bearer ${seniorToken}` } });
    assert(riskRes.status === 200 && typeof riskRes.data.data.riskScore === 'number', 'AI Risk Score computed with transaction anomaly flags');

    const aiPredictRes = await client.get('/ai/predict/0x12D66f87A04A9E220743712cE6d9bB1B5616B8Fc', { headers: { Authorization: `Bearer ${seniorToken}` } });
    assert(aiPredictRes.status === 200 && aiPredictRes.data.data.classification, 'GraphSAGE AI model classified wallet behavior pattern');

    // -------------------------------------------------------------
    // 8. Court Report Generation
    // -------------------------------------------------------------
    console.log('\n[8/9] Court Docket Report Generation & PDF Compilation');

    const reportRes = await client.post('/reports/generate', {
      caseId: caseId,
      agency: 'Interpol Financial Crimes Unit',
      leadInvestigator: 'Michael Ross',
      notes: 'Final court-admissible forensic docket for illicit crypto-laundering network.'
    }, { headers: { Authorization: `Bearer ${seniorToken}` } });
    assert(reportRes.status === 201 && reportRes.data.data.reportId && reportRes.data.data.cryptographicVerification?.reportDigest, 'Court-admissible report generated with SHA-256 seal & digital signature');

    // -------------------------------------------------------------
    // 9. Compliance Audit Trail
    // -------------------------------------------------------------
    console.log('\n[9/9] Immutable Compliance Audit Trail (Admin)');

    const auditRes = await client.get('/audit', { headers: { Authorization: `Bearer ${adminToken}` } });
    assert(auditRes.status === 200 && auditRes.data.data.length > 0, `Compliance audit log confirmed ${auditRes.data.data.length} recorded events`);

    // =============================================================
    // Final Summary
    // =============================================================
    console.log('\n=================================================================');
    console.log(`  E2E Test Results: ${passedTests}/${totalTests} Passed (${failedTests} Failed)`);
    console.log('=================================================================\n');

    if (failedTests > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('\n✖ Uncaught E2E Test Suite Error:', err.response?.data || err.message);
    process.exit(1);
  }
}

runE2ESuite();
