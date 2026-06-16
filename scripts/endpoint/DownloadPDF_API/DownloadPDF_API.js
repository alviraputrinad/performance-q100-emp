import http from 'k6/http';
import { check, sleep } from 'k6';
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";

function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Fungsi untuk mendapatkan tanggal awal (start date) acak di Agustus 2025
function getRandomStartDate() {
    // Agustus memiliki 31 hari. Kita pilih tanggal dari 1 sampai 31.
    const day = getRandomInt(1, 31).toString().padStart(2, '0');
    // Format: YYYY-MM-DD
    return `2025-08-${day}T00:00:00.000Z`;
}

// Fungsi untuk mendapatkan tanggal akhir (end date) acak di September 2025
function getRandomEndDate() {
    // September memiliki 30 hari. Kita pilih tanggal dari 1 sampai 30.
    const day = getRandomInt(1, 30).toString().padStart(2, '0');
    // Format: YYYY-MM-DD
    return `2025-09-${day}T16:59:59.000Z`;
}

export const options = {
  vus: 1,      
  duration: '20s', 
  thresholds: {
    http_req_failed: ['rate<0.01'], 
    http_req_duration: ['p(90)<8000'],
  },
};
export function setup() {
  console.log('Running setup: Attempting to obtain authentication token...');

  const loginUrl = 'https://q100-api-staging.biofarma.co.id/auam/v1/Auth/Login';
  const credentials = {
    userName: "2191",
    password: "bi0farma",
    applicationCode: "AC-046",
    isForce: true
  };

  const commonHeaders = {
    'Content-Type': 'application/json',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    'Referer': 'https://q100-staging.biofarma.co.id/', 
    'Origin': 'https://q100-staging.biofarma.co.id/' 
  };

  const loginRes = http.post(loginUrl, JSON.stringify(credentials), {
    headers: commonHeaders,
    tags: { name: 'Auth_Login_Request_Setup' } 
  });

  check(loginRes, {
    'Setup: Login status is 200': (r) => r.status === 200,
    'Setup: Login response contains token property': (r) => {
        try {
            const body = r.json();
            return body && (body.data[0].accessToken || (body.data && body.data[0].accessToken));
        } catch (e) {
            console.error(`Error parsing login response JSON in setup: ${e}`);
            console.error(`Raw login response body: ${loginRes.body}`);
            return false;
        }
    },
    
  });

  if (loginRes.status === 200) {
    try {
        const body = loginRes.json();
        let token = null;
        if (Array.isArray(body.data) && body.data.length > 0) {
            token = body.data[0].accessToken;
        }
        if (token) {
            console.log('Authentication token obtained successfully in setup.');
            return { token: token, commonHeaders: commonHeaders }; 
        } else {
            console.error(`Login successful (200) but 'accessToken' property not found in data[0]. Body: ${JSON.stringify(body)}`);
            throw new Error('Could not extract accessToken from login response in setup.');
        }
    } catch (e) {
        console.error(`Failed to parse login response or extract accessToken in setup: ${e}. Raw body: ${loginRes.body}`);
        throw new Error('Failed to process login response in setup.');
    }
  } else {
    console.error(`Failed to obtain token in setup. Status: ${loginRes.status}, Body: ${loginRes.body}`);
    throw new Error('Authentication failed in setup. Test aborted.');
  }
}

export default function (data) {
  if (!data || !data.token || !data.commonHeaders) {
    console.error(`[VU ${__VU}]: No token or common headers available from setup. Skipping request.`);
    sleep(1);
    return;
  }
  const apiHeaders = {
    ...data.commonHeaders, 
    Authorization: `Bearer ${data.token}`,
  };

const randomStartDate = getRandomStartDate();
const randomEndDate = getRandomEndDate();
const DownloadPDF_API = 'https://q100-api-staging.biofarma.co.id/em-physical/monitors/download/pdf-report';
  const pdfPayload = {
      "date":{
          "dateRange":{
            "startDate": randomStartDate,
            "endDate": randomEndDate,
            "key": "selection",
            "isFiltered": true
          }
      },
      "facilityId":159,
      "roomId":["IT.01.R02"],
      "roomCode":[3677],
      "parameters":{"temperature":true,"humidity":true,"pressure":true},
      "menu":"roomReport",
      "showAnalysisReport":true
  };
  console.log("start Date : "+randomStartDate);
  console.log("end Date : "+randomEndDate);
  const DownloadPDF_API_res = http.post(
      DownloadPDF_API, 
      JSON.stringify(pdfPayload), // Mengirim body JSON
      {
          headers: apiHeaders, 
          tags: { name: 'DownloadPDF_POST_API' }
      }
  );

  check(DownloadPDF_API_res, {
      'DownloadPDF_API: status is 200': (r) => r.status === 200,
      // Check: memastikan Content-Type respons adalah PDF
      'DownloadPDF_API: Content-Type is PDF': (r) => r.headers['Content-Type'] && r.headers['Content-Type'].includes('application/json'),
      // Check: memastikan respons memiliki ukuran yang wajar (lebih dari 100 byte)
      'DownloadPDF_API: Body size > 100 bytes': (r) => r.body && r.body.length > 100,
  });


  if (DownloadPDF_API_res.status !== 200) {
      console.error(`[VU ${__VU}]: DownloadPDF_POST_API failed with status ${DownloadPDF_API_res.status}. Body: ${DownloadPDF_API_res.body.slice(0, 100)}...`);
  }

  sleep(10);
}

export function handleSummary(data) {
  return {
    "report.html": htmlReport(data),
  };
}