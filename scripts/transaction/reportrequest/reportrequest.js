import http from 'k6/http';
import { check, sleep } from 'k6';
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";

export const options = {
  vus: 100,      // Hanya 1 Virtual User
  duration: '60s', // Durasi pengujian 10 detik
  thresholds: {
    http_req_failed: ['rate<10'], 
    http_req_duration: ['p(90)<3000']
  },
};
export function setup() {
  console.log('Running setup: Attempting to obtain authentication token...');

  const loginUrl = 'https://q100-api-staging.biofarma.co.id/auam/v1/Auth/Login';
  const credentials = {
    userName: "w324",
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

  check(loginRes, { 'login status is 200': (r) => r.status === 200, });

  const body = loginRes.json();
  const token = body.data[0].accessToken;
    if (!token) {
        throw new Error('❌ Token tidak ditemukan! Periksa response login.');
    }
  
  // const idReportRes = http.get(`https://q100-api-staging.biofarma.co.id/em-physical/report-requests?page=1&limit=10&search=&status=&startDate=2025-01-01&endDate=2025-10-30`, {
  //   headers: { Authorization: `Bearer ${token}` },
  // });
  // check(idReportRes, { 'list id report berhasil (200)': (r) => r.status === 200 });
  // const bodyReport = idReportRes.json();
  // const reportData = bodyReport && Array.isArray(bodyReport.data) ? bodyReport.data : [];
  // const reportIds = reportData
  //     .map(item => item.id)       // Ambil properti 'id' dari setiap objek
  //     .filter(id => !!id);        // Filter untuk memastikan ID valid (bukan null/undefined/kosong)

  // console.log(`Berhasil mendapatkan ${reportIds.length} ID Report.`);
  return { token : token , commonHeaders: commonHeaders};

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
  const reportIds = data.reportIds;
    const ReportRequestAPI_1 = 'https://q100-api-staging.biofarma.co.id/em-physical/report-requests?page=1&limit=10&search=&status=&startDate=2025-01-01&endDate=2025-12-31';
    const ReportRequestAPI_1_res = http.get(ReportRequestAPI_1, {
      headers: apiHeaders, 
      tags: { name: 'ReportRequestAPI_1' } 
    });
  
    check(ReportRequestAPI_1_res, {
      'ReportRequestAPI_1: status is 200': (r) => r.status === 200,
    });
  
    if (ReportRequestAPI_1_res.status !== 200) {
        console.error(`[VU ${__VU}]: ReportRequestAPI_1_res failed with status ${ReportRequestAPI_1_res.status}.`);
    } 
             
    const ReportRequestAPI_2 = 'https://q100-api-staging.biofarma.co.id/qas/v1/Facility/List';
    const ReportRequestAPI_2_res = http.get(ReportRequestAPI_2, {
      headers: apiHeaders, 
      tags: { name: 'ReportRequestAPI_2' } 
    });
  
    check(ReportRequestAPI_2_res, {
      'ReportRequestAPI_2: status is 200': (r) => r.status === 200,
    });
  
    if (ReportRequestAPI_2_res.status !== 200) {
        console.error(`[VU ${__VU}]: ReportRequestAPI_2_res failed with status ${ReportRequestAPI_2_res.status}.`);
    } 

  sleep(1);
  const ReportRequestAPI_3 = 'https://q100-api-staging.biofarma.co.id/em-physical/report-requests/efd968a3-020f-4972-9ee4-e577c30bab11';
    const ReportRequestAPI_3_res = http.get(ReportRequestAPI_3, {
      headers: apiHeaders, 
      tags: { name: 'ReportRequestAPI_3' } 
    });
  
    check(ReportRequestAPI_3_res, {
      'ReportRequestAPI_3: status is 200': (r) => r.status === 200,
    });
  
    if (ReportRequestAPI_3_res.status !== 200) {
        console.error(`[VU ${__VU}]: ReportRequestAPI_3_res failed with status ${ReportRequestAPI_3_res.status}.`);
    }   

    const ReportRequestAPI_4 = 'https://q100-api-staging.biofarma.co.id/qas/v1/Room/ListByFacilityId?facility_id=159';
    const ReportRequestAPI_4_res = http.get(ReportRequestAPI_4, {
      headers: apiHeaders, 
      tags: { name: 'ReportRequestAPI_4' } 
    });
  
    check(ReportRequestAPI_4_res, {
      'ReportRequestAPI_4: status is 200': (r) => r.status === 200,
    });
  
    if (ReportRequestAPI_4_res.status !== 200) {
        console.error(`[VU ${__VU}]: ReportRequestAPI_4_res failed with status ${ReportRequestAPI_4_res.status}.`);
    }   

  // sleep(1);
  // const randomIndex = Math.floor(Math.random() * reportIds.length);
  // const reportId = reportIds[randomIndex];
  // console.log(`${reportId}`);
  // const DownloadPDF_API = 'https://q100-api-staging.biofarma.co.id/em-physical/monitors/download/pdf-report';
  // const pdfPayload = {
  //   "reportId": "803502f6-3105-4c0f-8b4b-0a91e6aea02b",
  //   "menu": "reportRequest"
  // };

  // const DownloadPDF_API_res = http.post(
  //     DownloadPDF_API, 
  //     JSON.stringify(pdfPayload), // Mengirim body JSON
  //     {
  //         headers: apiHeaders, 
  //         tags: { name: 'DownloadPDF_POST_API' }
  //     }
  // );

  // check(DownloadPDF_API_res, {
  //     'DownloadPDF_POST: status is 200': (r) => r.status === 200,
  //     // Check: memastikan Content-Type respons adalah PDF
  //     'DownloadPDF_POST: Content-Type is PDF': (r) => r.headers['Content-Type'] && r.headers['Content-Type'].includes('application/json'),
  //     // Check: memastikan respons memiliki ukuran yang wajar (lebih dari 100 byte)
  //     'DownloadPDF_POST: Body size > 100 bytes': (r) => r.body && r.body.length > 100,
  // });
  //   if (DownloadPDF_API_res.status !== 200) {
  //       console.error(`[VU ${__VU}]: DownloadPDF_API_res failed with status ${DownloadPDF_API_res.status}.`);
  //   }     
  sleep(1); 
}


export function handleSummary(data) {
  return {
    "report.html": htmlReport(data),
  };
}