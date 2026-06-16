import http from 'k6/http';
import { check, sleep } from 'k6';
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";

export const options = {
  vus: 100,      // Hanya 1 Virtual User
  duration: '60s', // Durasi pengujian 120s detik
  // stages: [
  //   {duration: '30s', target: 50},
  //   {duration: '30s', target: 100},
  //   {duration: '30s', target: 0}
  // ],
  thresholds: {
    http_req_failed: ['rate<0.01'], 
    http_req_duration: ['p(90)<8000'],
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
                             
  const RoomCalendarAPI_1 = 'https://q100-api-staging.biofarma.co.id/em-physical/rooms/3428';
  const RoomCalendarAPI_1_res = http.get(RoomCalendarAPI_1, {
    headers: apiHeaders, 
    tags: { name: 'RoomCalendarAPI_1' } 
  });

  check(RoomCalendarAPI_1_res, {
    'RoomCalendarAPI_1: status is 200': (r) => r.status === 200,
  });

  if (RoomCalendarAPI_1_res.status !== 200) {
      console.error(`[VU ${__VU}]: RoomCalendarAPI_1 failed with status ${RoomCalendarAPI_1_res.status}. Body: ${RoomCalendarAPI_1_res.body}`);
  }
  sleep(1); 

  const RoomCalendarAPI_2 = 'https://q100-api-staging.biofarma.co.id/em-physical/monitors?page=1&limit=20&filter[roomId][eq]=3428&filter[date][eq]=2025-09-26';
  const RoomCalendarAPI_2_res = http.get(RoomCalendarAPI_2, {
    headers: apiHeaders, 
    tags: { name: 'RoomCalendarAPI_2' } 
  });

  check(RoomCalendarAPI_2_res, {
    'RoomCalendarAPI_2: status is 200': (r) => r.status === 200,
  });

  if (RoomCalendarAPI_2_res.status !== 200) {
      console.error(`[VU ${__VU}]: RoomCalendarAPI_2 failed with status ${RoomCalendarAPI_1_res.status}. Body: ${RoomCalendarAPI_1_res.body}`);
  }
  sleep(2); 
}


export function handleSummary(data) {
  return {
    "report.html": htmlReport(data),
  };
}