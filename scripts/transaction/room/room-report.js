import http from 'k6/http';
import { check, sleep } from 'k6';
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";

export const options = {
  vus: 100,      // Hanya 1 Virtual User
  duration: '60s', // Durasi pengujian 10 detik
  thresholds: {
    http_req_failed: ['rate<10'], 
    http_req_duration: ['p(90)<30000'],
    // 'http_req_duration{name:DownloadPDF_POST_API}': ['p(90)<30000', 'p(95)<20000'], 
    // 'http_req_failed{name:DownloadPDF_POST_API}': ['rate<10'],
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

                            
    const RoomReportAPI_1 = 'https://q100-api-staging.biofarma.co.id/qas/v1/Facility/List';
    const RoomReportAPI_1_res = http.get(RoomReportAPI_1, {
      headers: apiHeaders, 
      tags: { name: 'RoomReportAPI_1' } 
    });
  
    check(RoomReportAPI_1_res, {
      'RoomReportAPI_1: status is 200': (r) => r.status === 200,
    });
  
    if (RoomReportAPI_1_res.status !== 200) {
        console.error(`[VU ${__VU}]: RoomReportAPI_1 failed with status ${RoomReportAPI_1_res.status}. Body: ${RoomReportAPI_1_res.body}`);
    }

  const RoomReportAPI_2 = 'https://q100-api-staging.biofarma.co.id/em-physical/notes?page=1&limit=999&sort=createdAt&&filter[roomId][eq]=3676&filter[month][between]=10,10';
  const RoomReportAPI_2_res = http.get(RoomReportAPI_2, {
      headers: apiHeaders, 
      tags: { name: 'RoomReportAPI_2' } 
    });
  
    check(RoomReportAPI_2_res, {
      'RoomReportAPI_2: status is 200': (r) => r.status === 200,
    });
  
    if (RoomReportAPI_2_res.status !== 200) {
        console.error(`[VU ${__VU}]: RoomReportAPI_2 failed with status ${RoomReportAPI_2_res.status}. Body: ${RoomReportAPI_2_res.body}`);
    }
              
    const RoomReportAPI_3 = 'https://q100-api-staging.biofarma.co.id/em-physical/monitors?page=1&limit=0&filter[roomId][eq]=3676&filter[date][between]=2025-10-01,%202025-10-18&filter[type][eq]=temperature&sort=date';
    const RoomReportAPI_3_res = http.get(RoomReportAPI_3, {
      headers: apiHeaders, 
      tags: { name: 'RoomReportAPI_3' } 
    });
  
    check(RoomReportAPI_3_res, {
      'RoomReportAPI_3: status is 200': (r) => r.status === 200,
    });
  
    if (RoomReportAPI_3_res.status !== 200) {
        console.error(`[VU ${__VU}]: RoomReportAPI_3 failed with status ${RoomReportAPI_3_res.status}. Body: ${RoomReportAPI_3_res.body}`);
    }

    const RoomReportAPI_4 = 'https://q100-api-staging.biofarma.co.id/qas/v1/Room/ListByFacilityId?facility_id=159';
    const RoomReportAPI_4_res = http.get(RoomReportAPI_4, {
      headers: apiHeaders, 
      tags: { name: 'RoomReportAPI_4' } 
    });
  
    check(RoomReportAPI_4_res, {
      'RoomReportAPI_4: status is 200': (r) => r.status === 200,
    });
  
    if (RoomReportAPI_4_res.status !== 200) {
        console.error(`[VU ${__VU}]: RoomReportAPI_4 failed with status ${RoomReportAPI_4_res.status}. Body: ${RoomReportAPI_4_res.body}`);
    }
  const RoomReportAPI_5 = 'https://q100-api-staging.biofarma.co.id/em-physical/monitors?page=1&limit=100&filter[roomId][eq]=3676&filter[type][eq]=temperature&sort=date&month=2025-09';
    const RoomReportAPI_5_res = http.get(RoomReportAPI_5, {
      headers: apiHeaders, 
      tags: { name: 'RoomReportAPI_5' } 
    });
  
    check(RoomReportAPI_5_res, {
      'RoomReportAPI_5: status is 200': (r) => r.status === 200,
    });
  
    if (RoomReportAPI_5_res.status !== 200) {
        console.error(`[VU ${__VU}]: RoomReportAPI_5 failed with status ${RoomReportAPI_5_res.status}. Body: ${RoomReportAPI_5_res.body}`);
    }

  //   sleep(1); 
  // const DownloadPDF_API = 'https://q100-api-staging.biofarma.co.id/em-physical/monitors/download/pdf-report';
  // const pdfPayload = {
  //     "date":{
  //         "dateRange":{
  //           "startDate": "2025-09-01T00:00:00.000Z",
  //           "endDate": "2025-09-30T16:59:59.000Z",
  //           "key": "selection",
  //           "isFiltered": true
  //         }
  //     },
  //     "facilityId":159,
  //     "roomId":["IT.01.R02"],
  //     "roomCode":[3677],
  //     "parameters":{"temperature":true,"humidity":true,"pressure":true},
  //     "menu":"roomReport",
  //     "showAnalysisReport":true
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
  //     'DownloadPDF_API: status is 200': (r) => r.status === 200,
  //     // Check: memastikan Content-Type respons adalah PDF
  //     'DownloadPDF_API: Content-Type is PDF': (r) => r.headers['Content-Type'] && r.headers['Content-Type'].includes('application/json'),
  //     // Check: memastikan respons memiliki ukuran yang wajar (lebih dari 100 byte)
  //     'DownloadPDF_API: Body size > 100 bytes': (r) => r.body && r.body.length > 100,
  // });


  // if (DownloadPDF_API_res.status !== 200) {
  //     console.error(`[VU ${__VU}]: DownloadPDF_POST_API failed with status ${DownloadPDF_API_res.status}. Body: ${DownloadPDF_API_res.body.slice(0, 100)}...`);
  // }


  // sleep(10); 


  // const DownloadExcel_API = 'https://q100-api-staging.biofarma.co.id/em-physical/monitors/download/report?filter[facility][eq]=159&filter[roomId][eq]=3676&filter[date][between]=2025-09-01,2025-09-30&filter[monitorType][eq]=temperature,humidity,pressure&type=excel&menu=roomReport';
  // const DownloadExcel_API_res = http.get(DownloadExcel_API, {
  //   headers: apiHeaders, 
  //   tags: { name: 'DownloadExcel_API' } 
  // });

  // check(DownloadExcel_API_res, {
  //   'DownloadExcel_API: status is 200': (r) => r.status === 200,
  //   'DownloadExcel_API: Content-Type is Excel': (r) => r.headers['Content-Type'] && r.headers['Content-Type'].includes('sheet'),
  //   'DownloadExcel_API: Body size > 100 bytes': (r) => r.body && r.body.length > 100,

  // });

  // if (DownloadExcel_API_res.status !== 200) {
  //     console.error(`[VU ${__VU}]: DownloadExcel_API failed with status ${DownloadExcel_API_res.status}. Body: ${DownloadExcel_API_res.body}`);
  // }


  sleep(1); 
}

export function handleSummary(data) {
  return {
    "report.html": htmlReport(data),
  };
}